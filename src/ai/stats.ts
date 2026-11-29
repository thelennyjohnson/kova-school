/**
 * AI usage statistics for the footer "AI status" panel.
 * Pure bookkeeping: nothing here calls a model. `hybrid.ts` reports every attempt; the source is
 * exactly what the SDK said (`inferenceSource`), `null` means the AI could not answer and KOVA used
 * its offline bank / stored lesson text instead.
 */
export type Source = 'on_device' | 'in_cloud';
export type Task = 'tutor' | 'explain' | 'questions' | 'lesson' | 'game' | 'other';
export const TASKS: readonly Task[] = ['tutor', 'explain', 'questions', 'lesson', 'game', 'other'];
export const TASK_LABEL: Record<Task, string> = {
  tutor: 'Tutor replies', explain: 'Explanations and hints', questions: 'Practice questions', lesson: 'Lesson wording', game: 'Millionaire helper', other: 'Other',
};

export interface Counts { on_device: number; in_cloud: number; fallback: number }
export interface Timing { n: number; ms: number }
export interface Totals { by: Record<Task, Counts>; time: Record<Source, Timing>; since: number }
export interface Last { task: Task; source: Source | null; ms: number; at: number }

export type DeviceStatus = 'idle' | 'downloading' | 'ready' | 'unavailable';
export interface Device { status: DeviceStatus; progress: number; /** The browser exposes the Prompt API (Chrome desktop). */ supported: boolean }

export type Store = Pick<Storage, 'getItem' | 'setItem'>;
const KEY = 'kova.ai.stats.v1';

const zero = (): Counts => ({ on_device: 0, in_cloud: 0, fallback: 0 });
export const emptyTotals = (now = Date.now()): Totals => ({
  by: { tutor: zero(), explain: zero(), questions: zero(), lesson: zero(), game: zero(), other: zero() },
  time: { on_device: { n: 0, ms: 0 }, in_cloud: { n: 0, ms: 0 } },
  since: now,
});

const num = (x: unknown): number => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);

/** Read saved totals; anything corrupt becomes zeros (never throws). */
export function parseTotals(raw: string | null, now = Date.now()): Totals {
  const t = emptyTotals(now);
  if (!raw) return t;
  try {
    const j = JSON.parse(raw) as Partial<Totals>;
    for (const k of TASKS) {
      const c = j.by?.[k];
      if (c) t.by[k] = { on_device: num(c.on_device), in_cloud: num(c.in_cloud), fallback: num(c.fallback) };
    }
    for (const s of ['on_device', 'in_cloud'] as const) {
      const m = j.time?.[s];
      if (m) t.time[s] = { n: num(m.n), ms: num(m.ms) };
    }
    t.since = num(j.since) || now;
  } catch { /* corrupt: start again */ }
  return t;
}

export const sum = (t: Totals): Counts => {
  const o = zero();
  for (const k of TASKS) { o.on_device += t.by[k].on_device; o.in_cloud += t.by[k].in_cloud; o.fallback += t.by[k].fallback; }
  return o;
};
export const answered = (c: Counts): number => c.on_device + c.in_cloud;
/** Share (0-100) of AI answers written on the device; 0 when there are none yet. */
export const deviceShare = (c: Counts): number => (answered(c) ? Math.round((c.on_device / answered(c)) * 100) : 0);
export const avgMs = (t: Totals, s: Source): number => (t.time[s].n ? Math.round(t.time[s].ms / t.time[s].n) : 0);

/* ---------- live state ---------- */

let store: Store | null = null;
try { store = typeof localStorage !== 'undefined' ? localStorage : null; } catch { store = null; }

let total = parseTotals(store?.getItem(KEY) ?? null);
let session = emptyTotals();
let last: Last | null = null;
let device: Device = { status: 'idle', progress: 0, supported: typeof globalThis !== 'undefined' && 'LanguageModel' in globalThis };
const listeners = new Set<() => void>();
const emit = (): void => { for (const f of listeners) f(); };

export const onStats = (f: () => void): (() => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const getSession = (): Totals => session;
export const getTotal = (): Totals => total;
export const getLast = (): Last | null => last;
export const getDevice = (): Device => device;

const persist = (): void => { try { store?.setItem(KEY, JSON.stringify(total)); } catch { /* private mode / full: counts stay in memory */ } };

function bump(t: Totals, task: Task, source: Source | null, ms: number): void {
  const c = t.by[task];
  if (source) { c[source]++; t.time[source].n++; t.time[source].ms += Math.max(0, Math.round(ms)); } else c.fallback++;
}

/** Called by `hybrid.ts` after every AI attempt. `source` null = the AI failed and KOVA fell back. */
export function record(task: Task, source: Source | null, ms: number): void {
  bump(total, task, source, ms);
  bump(session, task, source, ms);
  last = { task, source, ms: Math.max(0, Math.round(ms)), at: Date.now() };
  persist();
  emit();
}

export function setDevice(status: DeviceStatus, progress = device.progress): void {
  device = { ...device, status, progress: Math.max(0, Math.min(1, progress)) };
  emit();
}

/** Ask the browser (no download, no user gesture needed) whether Gemini Nano is already usable. */
export async function probeDevice(): Promise<void> {
  const LM = (globalThis as unknown as { LanguageModel?: { availability: (o?: unknown) => Promise<string> } }).LanguageModel;
  if (!LM) { device = { ...device, supported: false, status: 'unavailable' }; emit(); return; }
  device = { ...device, supported: true };
  const opts = { expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] };
  let a = '';
  try { a = await LM.availability(opts); } catch { try { a = await LM.availability(); } catch { a = ''; } }
  // Never move backwards from a state the SDK already reported (e.g. downloading -> idle).
  if (device.status === 'downloading' || device.status === 'ready') { emit(); return; }
  if (a === 'available') device = { ...device, status: 'ready', progress: 1 };
  else if (a === 'downloading') device = { ...device, status: 'downloading' };
  else if (a === 'unavailable') device = { ...device, status: 'unavailable' };
  emit();
}

export function resetTotals(): void {
  total = emptyTotals();
  session = emptyTotals();
  last = null;
  persist();
  emit();
}

/** Test seam: swap storage and reload totals. */
export function _testReset(s: Store | null, supported = false): void {
  store = s;
  total = parseTotals(s?.getItem(KEY) ?? null);
  session = emptyTotals();
  last = null;
  device = { status: 'idle', progress: 0, supported };
  listeners.clear();
}
