/**
 * KOVA's ONLY entry point to Gemini: Firebase AI Logic hybrid inference.
 *   getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE })
 * runs on-device (Gemini Nano via Chrome's Prompt API) when available and falls back to the cloud.
 * `source` is ONLY what the SDK reports in `result.response.inferenceSource`; it is null on any
 * error or when no keys are set. Everything here is single-turn text.
 * Maths/answer correctness is never decided here (see `schemas.ts`: answers are recomputed by code).
 */
import type { Concept } from '../data/concepts';
import type { Draft } from '../data/lessons';
import type { Level, Question, Subject } from '../data/types';
import { aiAvailable, appCheckDebugToken, firebaseConfig, recaptchaSiteKey } from './firebase';
import { audiencePrompt, conceptQuestionsPrompt, explainPrompt, hintPrompt, lessonDraftPrompt, questionsPrompt, tutorPrompt, type Ctx } from './prompts';
import { draftSchema, parseConceptQuestions, parseDraft, parseQuestions, questionSchema } from './schemas';

export type Json = Record<string, unknown>;
export type Source = 'on_device' | 'in_cloud';
export type Fail = 'no-keys' | 'offline' | 'rate-limit' | 'unsupported' | 'timeout' | 'failed';
export interface AIResult { text: string | null; source: Source | null; error?: Fail; /** Error message for diagnostics only; never shown to learners. */ detail?: string }

/** Seam for tests: replaces the SDK call. */
export interface Backend { generate(prompt: string, json?: Json): Promise<{ text: string; source: Source | null }> }
let override: Backend | null = null;
export const setBackend = (b: Backend | null): void => { override = b; };

export const aiEnabled = (): boolean => override !== null || aiAvailable;

const TIMEOUT_MS = 25_000;
const withTimeout = <T>(p: Promise<T>, ms: number): Promise<T> =>
  new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then((v) => { clearTimeout(t); res(v); }, (e) => { clearTimeout(t); rej(e); }); });

export function classify(e: unknown): Fail {
  const m = String((e as { message?: string })?.message ?? e).toLowerCase();
  const code = String((e as { code?: string })?.code ?? '').toLowerCase();
  if (m === 'timeout') return 'timeout';
  if (/429|quota|rate|resource.?exhausted|too many/.test(m + code)) return 'rate-limit';
  if (/api-not-enabled|unsupported|not available in this environment/.test(m + code)) return 'unsupported';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
  if (/fetch|network|failed to fetch|offline/.test(m)) return 'offline';
  return 'failed';
}

/* ---------- real SDK backend (lazy) ---------- */

type Ai = typeof import('firebase/ai');
type Model = ReturnType<Ai['getGenerativeModel']>;
let sdk: Promise<{ ai: Ai; instance: ReturnType<Ai['getAI']> }> | null = null;
const models = new Map<string, Model>();

function loadSdk(): Promise<{ ai: Ai; instance: ReturnType<Ai['getAI']> }> {
  sdk ??= (async () => {
    const [{ initializeApp, getApps }, ai, ac] = await Promise.all([import('firebase/app'), import('firebase/ai'), import('firebase/app-check')]);
    const app = getApps()[0] ?? initializeApp(firebaseConfig);
    // App Check: debug token (dev / hackathon demo) must be set before initializeAppCheck.
    if (appCheckDebugToken) {
      (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: string }).FIREBASE_APPCHECK_DEBUG_TOKEN = appCheckDebugToken;
      ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(recaptchaSiteKey || 'debug'), isTokenAutoRefreshEnabled: true });
    } else if (recaptchaSiteKey) {
      ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(recaptchaSiteKey), isTokenAutoRefreshEnabled: true });
    }
    return { ai, instance: ai.getAI(app, { backend: new ai.GoogleAIBackend() }) };
  })();
  sdk.catch(() => { sdk = null; });
  return sdk;
}

/**
 * One model per output kind: plain text, or JSON constrained by `json` on both paths.
 * `cloudOnly` is the safety net used when the on-device attempt throws (the SDK only falls back to
 * the cloud when the device model is unavailable, not when it is "available" but fails).
 */
async function modelFor(json?: Json, cloudOnly = false): Promise<Model> {
  const key = (cloudOnly ? 'cloud:' : '') + (json ? JSON.stringify(json) : 'text');
  const hit = models.get(key);
  if (hit) return hit;
  const { ai, instance } = await loadSdk();
  const inCloud = json ? { model: 'gemini-2.5-flash-lite', generationConfig: { responseMimeType: 'application/json', responseJsonSchema: json } } : undefined;
  const m = cloudOnly
    ? ai.getGenerativeModel(instance, { mode: ai.InferenceMode.ONLY_IN_CLOUD, inCloudParams: inCloud ?? { model: 'gemini-2.5-flash-lite' } })
    : ai.getGenerativeModel(instance, {
      mode: ai.InferenceMode.PREFER_ON_DEVICE,
      ...(json ? { onDeviceParams: { promptOptions: { responseConstraint: json } }, inCloudParams: inCloud } : {}),
    });
  models.set(key, m);
  return m;
}

const sdkBackend: Backend = {
  async generate(prompt, json) {
    try {
      const m = await modelFor(json);
      const result = await m.generateContent(prompt);
      // The label is exactly what the SDK says; never guessed.
      return { text: result.response.text(), source: result.response.inferenceSource ?? null };
    } catch (first) {
      if (classify(first) === 'rate-limit') throw first;
      const m = await modelFor(json, true); // on-device failed: ask the cloud directly
      const result = await m.generateContent(prompt);
      return { text: result.response.text(), source: result.response.inferenceSource ?? 'in_cloud' };
    }
  },
};

/* ---------- on-device model download (needs a user gesture) ---------- */

export type DeviceStatus = 'idle' | 'downloading' | 'ready' | 'unavailable';
let device: DeviceStatus = 'idle';
let progress = 0;
export const deviceStatus = (): { status: DeviceStatus; progress: number } => ({ status: device, progress });

/**
 * Call from a click/keydown handler (Chrome requires a user gesture to start the Gemini Nano
 * download). Safe to call repeatedly and safe without keys or without the Prompt API.
 */
export async function warmUp(onProgress?: (p: number) => void): Promise<DeviceStatus> {
  if (override || !aiAvailable || device === 'downloading' || device === 'ready') return device;
  if (!('LanguageModel' in globalThis)) { device = 'unavailable'; return device; }
  device = 'downloading';
  try {
    const m = await modelFor();
    await m.initializeDeviceModel((p) => { progress = p; onProgress?.(p); });
    device = 'ready';
  } catch { device = 'unavailable'; }
  return device;
}

/* ---------- core call ---------- */

export async function ask(prompt: string, json?: Json): Promise<AIResult> {
  const backend = override ?? (aiAvailable ? sdkBackend : null);
  if (!backend) return { text: null, source: null, error: 'no-keys' };
  try {
    const r = await withTimeout(backend.generate(prompt, json), TIMEOUT_MS);
    if (!r.text.trim()) return { text: null, source: null, error: 'failed' };
    return { text: r.text, source: r.source };
  } catch (e) {
    return { text: null, source: null, error: classify(e), detail: String((e as { message?: string })?.message ?? e).slice(0, 200) };
  }
}

/* ---------- tasks ---------- */

export interface GenResult { questions: Question[]; source: Source | null; error?: Fail; rejected: string[] }

/** Generate up to `n` validated questions. Anything invalid is dropped; the caller falls back to the bank. */
export async function generateQuestions(subject: Subject, level: Level, n: number): Promise<GenResult> {
  const r = await ask(questionsPrompt(subject, level, n), questionSchema(subject, n));
  if (r.text === null) return { questions: [], source: null, error: r.error ?? 'failed', rejected: [] };
  const { questions, rejected } = parseQuestions(r.text, subject, level, n);
  const stamped = r.source ? questions.map((q) => ({ ...q, inference: r.source as Source })) : questions;
  return { questions: stamped, source: r.source, rejected };
}

export const explain = (q: Question, pick: string): Promise<AIResult> => ask(explainPrompt(q, pick));
export const hint = (q: Question): Promise<AIResult> => ask(hintPrompt(q));
export const askAudience = (q: Question, options: readonly string[]): Promise<AIResult> => ask(audiencePrompt(q, options));
export const tutorReply = (subject: string | null, message: string): Promise<AIResult> => ask(tutorPrompt(subject, message));

/** Questions for one concept at difficulty 1-3, tuned to what the placement has learned so far. */
export async function generateConceptQuestions(c: Concept, diff: 1 | 2 | 3, n: number, ctx: Ctx): Promise<GenResult> {
  const r = await ask(conceptQuestionsPrompt(c, diff, n, ctx), questionSchema(c.subject, n));
  if (r.text === null) return { questions: [], source: null, error: r.error ?? 'failed', rejected: [] };
  const { questions, rejected } = parseConceptQuestions(r.text, c, diff, n);
  const stamped = r.source ? questions.map((q) => ({ ...q, inference: r.source as Source })) : questions;
  return { questions: stamped, source: r.source, rejected };
}

export interface DraftResult { draft: Draft | null; source: Source | null; error?: Fail }
/** AI lesson wording for a concept; `draft` is null when the model's text fails the code checks. */
export async function generateLessonDraft(c: Concept, ctx: Ctx): Promise<DraftResult> {
  const r = await ask(lessonDraftPrompt(c, ctx), draftSchema());
  if (r.text === null) return { draft: null, source: null, error: r.error ?? 'failed' };
  return { draft: parseDraft(r.text), source: r.source };
}
