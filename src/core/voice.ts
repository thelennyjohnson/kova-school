import { speakAudio } from '../ai/hybrid';
import type { Question } from '../data/types';
import { $, $$, toast } from './dom';
import { defineAction, go } from './router';
import { S } from './state';
import { parseVoiceCommand } from './voiceLogic';

/**
 * Voice mode (off by default): toggles via the top-left mic button (#vmic / #qmic).
 * Speaks with a calm, mature British female voice (Gemini TTS with local speechSynthesis fallback)
 * and listens via Web SpeechRecognition for quiz answers ("10", "option B", "next") and navigation.
 */
interface RecEvent { results: ArrayLike<ArrayLike<{ transcript: string }>> }
interface Rec {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type RecCtor = new () => Rec;

let voiceOn = false;
let speaking = false;
let speakSeq = 0;
let activeAudio: HTMLAudioElement | null = null;
let activeUrl: string | null = null;
let rec: Rec | null = null;
let quizReader: (() => Question | null) | null = null;
let quizLeave: ((then: () => void) => void) | null = null;

export const isVoiceOn = (): boolean => voiceOn;
export function registerVoiceQuiz(getQ: () => Question | null, leaveThen: (then: () => void) => void): void {
  quizReader = getQ;
  quizLeave = leaveThen;
}

const recCtor = (): RecCtor | null => {
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

function syncButtons(): void {
  for (const id of ['vmic', 'qmic']) {
    const b = document.getElementById(id);
    if (!b) continue;
    b.setAttribute('aria-pressed', String(voiceOn));
    b.setAttribute('aria-label', voiceOn ? 'Voice mode on (tap to turn off)' : 'Voice mode off (tap to turn on)');
    b.classList.toggle('speaking', voiceOn && speaking);
  }
}

/** Prepend a 44-byte RIFF/WAV header when Gemini returns raw 24 kHz mono 16-bit PCM. */
function pcmToWavUrl(base64: string): string {
  const bin = atob(base64), pcm = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) pcm[i] = bin.charCodeAt(i);
  const buf = new ArrayBuffer(44 + pcm.length), v = new DataView(buf);
  const str = (off: number, s: string): void => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + pcm.length, true); str(8, 'WAVE');
  str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 24000, true); v.setUint32(28, 48000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, pcm.length, true);
  new Uint8Array(buf, 44).set(pcm);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

function stopAudio(): void {
  if (activeAudio) { activeAudio.pause(); activeAudio.src = ''; activeAudio = null; }
  if (activeUrl) { URL.revokeObjectURL(activeUrl); activeUrl = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  speaking = false;
  syncButtons();
}

function stopMic(): void {
  if (!rec) return;
  rec.onend = null;
  try { rec.stop(); } catch { /* ignore */ }
  rec = null;
}

function startMic(): void {
  if (!voiceOn || speaking || rec) return;
  const Ctor = recCtor();
  if (!Ctor) return;
  try {
    const r = new Ctor();
    r.lang = 'en-GB';
    r.continuous = true;
    r.interimResults = false;
    r.onresult = (ev) => {
      const last = ev.results[ev.results.length - 1]?.[0]?.transcript ?? '';
      if (last.trim()) handleSpoken(last.trim());
    };
    r.onerror = () => { /* ignore transient recognition errors */ };
    r.onend = () => { rec = null; if (voiceOn && !speaking) window.setTimeout(startMic, 250); };
    rec = r;
    r.start();
  } catch {
    rec = null;
  }
}

function pickLocalVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => /en-GB/i.test(v.lang) && /(libby|sonia|hazel|serena|kate|female|natural)/i.test(v.name))
    ?? voices.find((v) => /en-GB/i.test(v.lang))
    ?? voices.find((v) => /^en/i.test(v.lang))
    ?? null;
}

function speakLocal(text: string, seq: number): void {
  if (!('speechSynthesis' in window) || !voiceOn || seq !== speakSeq) { speaking = false; syncButtons(); startMic(); return; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  u.rate = 0.84;
  u.pitch = 0.86;
  const v = pickLocalVoice();
  if (v) u.voice = v;
  u.onend = u.onerror = () => {
    if (seq !== speakSeq) return;
    speaking = false; syncButtons(); startMic();
  };
  window.speechSynthesis.speak(u);
}

/** Speak text in KOVA's calm, mature British female voice when Voice Mode is ON. */
export async function speakText(raw: string): Promise<void> {
  const text = raw.replace(/\s+/g, ' ').trim();
  if (!voiceOn || !text) return;
  const seq = ++speakSeq;
  stopAudio();
  stopMic();
  speaking = true;
  syncButtons();

  const clip = await speakAudio(text);
  if (!voiceOn || seq !== speakSeq) return;
  if (clip) {
    try {
      const isPcm = /pcm|l16/i.test(clip.mimeType);
      const url = isPcm ? pcmToWavUrl(clip.data) : `data:${clip.mimeType};base64,${clip.data}`;
      if (isPcm) activeUrl = url;
      const a = new Audio(url);
      activeAudio = a;
      a.onended = a.onerror = () => {
        if (seq !== speakSeq) return;
        stopAudio();
        startMic();
      };
      await a.play();
      return;
    } catch {
      stopAudio();
    }
  }
  speaking = true;
  syncButtons();
  speakLocal(text, seq);
}

export function formatQuizSpeech(q: Question): string {
  if (!q.options?.length) return q.q;
  const L = ['A', 'B', 'C', 'D'];
  return `${q.q}. ${q.options.map((o, i) => `${L[i] ?? ''}: ${o}`).join('. ')}.`;
}

function handleSpoken(transcript: string): void {
  const qOpen = $('#qz')?.classList.contains('open') ?? false;
  const qc = $<HTMLButtonElement>('#qc');
  const checked = Boolean(qc?.dataset.n);
  const q = qOpen ? (quizReader?.() ?? null) : null;
  const intent = parseVoiceCommand(transcript, {
    quizOpen: qOpen,
    checked,
    hasOptions: Boolean(q?.options?.length),
    options: q?.options ?? [],
    route: S.r,
  });
  if (!intent) return;

  if (intent.type === 'off') { setVoice(false); return; }
  if (intent.type === 'nav') {
    if (qOpen && quizLeave) quizLeave(() => go(intent.route));
    else go(intent.route);
    return;
  }
  if (intent.type === 'repeat' && q) { void speakText(formatQuizSpeech(q)); return; }
  if (intent.type === 'hint') {
    const hb = $<HTMLButtonElement>('#qhint');
    if (hb && !hb.hidden) hb.click();
    else toast('Hint is not ready yet');
    return;
  }
  if (intent.type === 'option') {
    const opt = $$('.opt')[intent.index] as HTMLElement | undefined;
    if (opt && qc && !qc.dataset.n) { opt.click(); qc.click(); }
    return;
  }
  if (intent.type === 'answer') {
    const ans = $<HTMLInputElement>('#ans');
    if (ans && qc && !qc.dataset.n) {
      ans.value = intent.text;
      ans.dispatchEvent(new Event('input', { bubbles: true }));
      qc.click();
    }
    return;
  }
  if (intent.type === 'next') {
    const en = $<HTMLButtonElement>('#en');
    if (en) { en.click(); return; }
    if (qc && qc.dataset.n) qc.click();
    return;
  }
  if (intent.type === 'explain') {
    const ex = document.querySelector<HTMLElement>('[data-a="explain"]');
    if (ex) ex.click();
    return;
  }
  if (intent.type === 'chat' && S.r === 'tutor') {
    const box = $<HTMLInputElement>('#cmsg');
    if (box) { box.value = intent.text; document.querySelector<HTMLElement>('[data-a="chat-send"]')?.click(); }
  }
}

function setVoice(on: boolean): void {
  voiceOn = on;
  syncButtons();
  if (!on) {
    speakSeq++;
    stopAudio();
    stopMic();
    toast('Voice mode off');
    return;
  }
  const hasMic = Boolean(recCtor());
  toast(hasMic ? 'Voice mode on' : 'Voice read-aloud on (mic not supported in this browser)');
  const qOpen = $('#qz')?.classList.contains('open') ?? false;
  const q = qOpen ? (quizReader?.() ?? null) : null;
  if (q) void speakText(formatQuizSpeech(q));
  else if (S.r === 'tutor') void speakText('I am listening. Ask me anything about your lesson.');
  else {
    const h = document.querySelector<HTMLElement>('#app h1, #app h2')?.textContent?.trim();
    void speakText(h ? `${h}. Say menu, tracks, tutor, or report.` : 'Voice mode is ready.');
  }
  startMic();
}

export function mountVoice(): void {
  defineAction('voice-toggle', () => setVoice(!voiceOn));
  syncButtons();
}
