/**
 * Background music for KOVA, generated live with the Web Audio API.
 * Each track first tries its supplied audio file in `public/music/` (house.mp3, classical.mp3, nature.mp3).
 * If the file is missing or cannot play (or the device is offline), the track is synthesised here instead, so there is always music and nothing to license:
 * House, Classical (Pachelbel's Canon, public domain) and Nature.
 * Rules: House plays by default (on the first tap or key press, because browsers block sound before one); Mute is remembered on this device, and so is any other choice;
 * sound pauses while the tab is hidden. Each track is a small "engine" that schedules notes on any AudioContext, so it can also be rendered offline in tests.
 */
export type TrackId = 'house' | 'classical' | 'nature' | 'mute';
export interface TrackInfo { id: TrackId; label: string; note: string; icon: string; /** Audio file under `public/`; the synthesised track is the fallback. */ file?: string }

export const TRACKS: TrackInfo[] = [
  { id: 'house', label: 'House', note: 'Steady beat for focus', icon: 'disc', file: 'music/house.mp3' },
  { id: 'classical', label: 'Classical', note: 'Calm piano and strings', icon: 'music', file: 'music/classical.mp3' },
  { id: 'nature', label: 'Nature', note: 'Wind, water and birds', icon: 'leaf', file: 'music/nature.mp3' },
  { id: 'mute', label: 'Mute', note: 'No music', icon: 'vol-x' },
];

/** The three songs, in the order Next goes through them (then back to the first). */
export const PLAYLIST = ['house', 'classical', 'nature'] as const;
export type Playable = (typeof PLAYLIST)[number];
export const nextOf = (id: TrackId): Playable => PLAYLIST[(PLAYLIST.indexOf(id as Playable) + 1) % PLAYLIST.length] ?? 'house';
/** 'one' = keep repeating this song (the default); 'all' = when it ends, play the next song, round and round. */
export type Repeat = 'one' | 'all';
export const parseRepeat = (x: unknown): Repeat => (x === 'all' ? 'all' : 'one');
/** Synthesised songs never end by themselves, so in 'all' mode they move on after this long. */
export const SYNTH_SECONDS = 180;

const KEY = 'kova.music.v1';
const REPEAT_KEY = 'kova.music.repeat.v1';
const LAST_KEY = 'kova.music.last.v1';
export const parseTrack = (x: unknown): TrackId => (x === 'house' || x === 'classical' || x === 'nature' ? x : 'mute');
export const midiToHz = (m: number): number => 440 * 2 ** ((m - 69) / 12);

/** First visit (nothing saved yet): House, so music starts with the app. An explicit Mute is remembered as 'mute'. */
export function savedTrack(): TrackId {
  try { const v = localStorage.getItem(KEY); return v === null ? 'house' : parseTrack(v); } catch { return 'house'; }
}
function saveTrack(t: TrackId): void {
  try { localStorage.setItem(KEY, t); } catch { /* private mode: the choice just is not remembered */ }
}
const parsePlayable = (x: unknown): Playable => (x === 'classical' || x === 'nature' ? x : 'house');
const read = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string): void => { try { localStorage.setItem(k, v); } catch { /* not remembered */ } };

/* ---------- sound building blocks (work on any BaseAudioContext) ---------- */
type Ctx = BaseAudioContext;
interface Engine {
  stepSec: number;
  /** Optional always-on layer (wind, reverb). Returns a cleanup function. */
  init?: (c: Ctx, out: AudioNode, t: number) => () => void;
  step: (c: Ctx, out: AudioNode, n: number, t: number) => void;
}

const noiseBufs = new WeakMap<Ctx, AudioBuffer>();
function noise(c: Ctx): AudioBuffer {
  let b = noiseBufs.get(c);
  if (!b) {
    b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = b.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = (s / 2 ** 31) - 1; }
    noiseBufs.set(c, b);
  }
  return b;
}
const wet = new WeakMap<Ctx, AudioNode>();

function env(c: Ctx, out: AudioNode, t: number, dur: number, gain: number, attack = 0.005): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out);
  return g;
}
function tone(c: Ctx, out: AudioNode, type: OscillatorType, hz: number, t: number, dur: number, gain: number, attack = 0.005, lp = 0): void {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(hz, t);
  const g = env(c, out, t, dur, gain, attack);
  if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); f.connect(g); } else o.connect(g);
  o.start(t);
  o.stop(t + dur + 0.05);
}
function burst(c: Ctx, out: AudioNode, t: number, dur: number, gain: number, type: BiquadFilterType, hz: number, q = 0.7): void {
  const s = c.createBufferSource();
  s.buffer = noise(c);
  const f = c.createBiquadFilter();
  f.type = type; f.frequency.value = hz; f.Q.value = q;
  s.connect(f);
  f.connect(env(c, out, t, dur, gain, 0.002));
  s.start(t, (t * 7.3) % 1.5);
  s.stop(t + dur + 0.05);
}
function kick(c: Ctx, out: AudioNode, t: number): void {
  const o = c.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
  o.connect(env(c, out, t, 0.32, 0.9, 0.002));
  o.start(t);
  o.stop(t + 0.4);
}
const hash = (n: number): number => { let x = (n + 1) * 2654435761 >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; return (x ^ (x >>> 13)) >>> 0; };

/* ---------- House: 124 bpm, four on the floor, offbeat bass, minor-seventh stabs ---------- */
const HOUSE_BASS = [33, 29, 36, 31];
const HOUSE_CHORDS = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 60, 64, 67], [55, 59, 62, 67]];
const house: Engine = {
  stepSec: 60 / 124 / 4,
  step(c, out, n, t) {
    const s = n % 16, bar = Math.floor(n / 16) % 4;
    if (s % 4 === 0) kick(c, out, t);
    if (s === 4 || s === 12) burst(c, out, t, 0.12, 0.22, 'bandpass', 1500, 0.9);
    if (s % 4 === 2) { burst(c, out, t, 0.1, 0.09, 'highpass', 7000); tone(c, out, 'sawtooth', midiToHz(HOUSE_BASS[bar] ?? 33), t, 0.2, 0.16, 0.005, 420); }
    else if (s % 2 === 1) burst(c, out, t, 0.035, 0.04, 'highpass', 9000);
    if (s === 6 || s === 14) for (const m of HOUSE_CHORDS[bar] ?? []) tone(c, out, 'triangle', midiToHz(m + 12), t, 0.3, 0.05, 0.01, 2600);
  },
};

/* ---------- Classical: Pachelbel's Canon in D, arpeggios over the famous bass line, with a slow melody ---------- */
const CANON_ROOTS = [62, 57, 59, 54, 55, 62, 55, 57];
const CANON_THIRD = [4, 4, 3, 3, 4, 4, 4, 4];
const CANON_MELODY = [78, 76, 74, 73, 71, 69, 71, 73];
const ARP = [0, 1, 2, 3, 2, 1, 2, 1];
const classical: Engine = {
  stepSec: 60 / 66 / 2,
  init(c, out) {
    // A small generated reverb so the notes bloom like a hall.
    const len = c.sampleRate * 2.2, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
    const conv = c.createConvolver(); conv.buffer = ir;
    const g = c.createGain(); g.gain.value = 0.55;
    conv.connect(g); g.connect(out);
    wet.set(c, conv);
    return () => { try { conv.disconnect(); g.disconnect(); } catch { /* already gone */ } wet.delete(c); };
  },
  step(c, out, n, t) {
    const bar = Math.floor(n / 8) % 8, s = n % 8, root = CANON_ROOTS[bar] ?? 62, third = CANON_THIRD[bar] ?? 4;
    const bus = wet.get(c) ?? out;
    const off = [0, third, 7, 12][ARP[s] ?? 0] ?? 0;
    const m = root + off + (ARP[s] === 3 ? 0 : 12);
    for (const dest of bus === out ? [out] : [out, bus]) {
      tone(c, dest, 'triangle', midiToHz(m), t, 1.5, dest === out ? 0.11 : 0.07, 0.008, 3200);
      tone(c, dest, 'sine', midiToHz(m + 12), t, 0.9, dest === out ? 0.025 : 0.02, 0.008);
    }
    if (s === 0) {
      tone(c, out, 'sine', midiToHz(root - 24), t, 3.4, 0.2, 0.04);
      tone(c, out, 'sawtooth', midiToHz(root - 12), t, 3.4, 0.03, 0.4, 700);
      tone(c, out, 'sawtooth', midiToHz(root - 12) * 1.004, t, 3.4, 0.03, 0.4, 700);
      tone(c, bus, 'triangle', midiToHz(CANON_MELODY[bar] ?? 78), t + 0.02, 2.4, 0.1, 0.03, 4000);
    }
  },
};

/* ---------- Nature: wind and a stream that breathe, with birds and drips at unpredictable moments ---------- */
const nature: Engine = {
  stepSec: 0.45,
  init(c, out, t) {
    const stops: Array<() => void> = [];
    const layer = (type: BiquadFilterType, hz: number, q: number, level: number, lfoHz: number, depth: number): void => {
      const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true;
      const f = c.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q;
      const g = c.createGain(); g.gain.value = level;
      const lfo = c.createOscillator(); lfo.frequency.value = lfoHz;
      const lg = c.createGain(); lg.gain.value = depth;
      lfo.connect(lg); lg.connect(g.gain);
      s.connect(f); f.connect(g); g.connect(out);
      s.start(t); lfo.start(t);
      stops.push(() => { try { s.stop(); lfo.stop(); g.disconnect(); } catch { /* already stopped */ } });
    };
    layer('lowpass', 520, 0.6, 0.32, 0.08, 0.2);
    layer('bandpass', 1900, 0.9, 0.07, 0.35, 0.05);
    layer('highpass', 4800, 0.5, 0.008, 0.13, 0.006);
    return () => stops.forEach((f) => f());
  },
  step(c, out, n, t) {
    const h = hash(n);
    if (h % 6 === 0) {
      const notes = 2 + (h >>> 8) % 3, base = 2400 + (h >>> 12) % 1800;
      for (let i = 0; i < notes; i++) {
        const o = c.createOscillator(); o.type = 'sine';
        const at = t + i * 0.11 + ((h >>> 4) % 5) * 0.03;
        o.frequency.setValueAtTime(base * (1 + i * 0.07), at);
        o.frequency.exponentialRampToValueAtTime(base * (1.35 - i * 0.05), at + 0.08);
        o.connect(env(c, out, at, 0.1, 0.07, 0.01));
        o.start(at); o.stop(at + 0.15);
      }
    }
    if (h % 9 === 4) tone(c, out, 'sine', 700 + (h >>> 6) % 500, t, 0.18, 0.05, 0.004);
  },
};

export const ENGINES: Record<Exclude<TrackId, 'mute'>, Engine> = { house, classical, nature };

/** Schedule `seconds` of a track on any context (used by the live player's lookahead and by offline rendering). Returns a cleanup function. */
export function scheduleTrack(id: Exclude<TrackId, 'mute'>, c: Ctx, out: AudioNode, seconds: number, from = 0): () => void {
  const e = ENGINES[id];
  const stop = e.init ? e.init(c, out, from) : () => undefined;
  for (let n = 0, t = from; t < from + seconds; n++, t += e.stepSec) e.step(c, out, n, t);
  return stop;
}

/* ---------- live player ---------- */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer: number | undefined;
let cleanup: (() => void) | null = null;
let current: TrackId = 'mute';
let wanted: TrackId = 'mute'; // chosen but maybe not started yet (the browser wants a click first)
let audio: HTMLAudioElement | null = null; // set while a real audio file is playing
let advance: number | undefined; // 'all' mode: moves a synthesised song on
let repeat: Repeat = 'one';
let last: Playable = 'house'; // the song to resume when music is switched back on
let parkMusicSuspended = false;
let parkMusicWasPlaying = false;
const missing = new Set<TrackId>(); // files that failed to load this session: use the synthesised song
const listeners = new Set<() => void>();
const ping = (): void => listeners.forEach((f) => f());

export const onMusic = (f: () => void): (() => void) => { listeners.add(f); return () => listeners.delete(f); };
/** The learner's choice (what the menu shows). */
export const chosenTrack = (): TrackId => wanted;

function stopPlayback(): void {
  if (timer !== undefined) { clearInterval(timer); timer = undefined; }
  if (advance !== undefined) { clearTimeout(advance); advance = undefined; }
  const a = audio;
  audio = null; // first, so the element's own error event is ignored
  if (a) { a.pause(); a.removeAttribute('src'); a.load(); }
  const m = master, c = ctx, cl = cleanup;
  master = null; cleanup = null;
  if (m && c) {
    m.gain.cancelScheduledValues(c.currentTime);
    m.gain.setValueAtTime(m.gain.value, c.currentTime);
    m.gain.linearRampToValueAtTime(0, c.currentTime + 0.35);
    setTimeout(() => { try { cl?.(); m.disconnect(); } catch { /* gone */ } }, 450);
  }
  current = 'mute';
}

const fileUrl = (id: Playable): string => `${import.meta.env.BASE_URL ?? '/'}${TRACKS.find((t) => t.id === id)?.file ?? ''}`;

/** Play the song's audio file. If it is missing or will not play, the synthesised version takes over. */
function startPlayback(id: Playable): void {
  if (missing.has(id) || typeof Audio === 'undefined') { startSynth(id); return; }
  const a = new Audio(fileUrl(id));
  a.loop = repeat === 'one';
  a.volume = 0.6;
  audio = a;
  current = id;
  a.addEventListener('ended', () => { if (audio === a && repeat === 'all') nextTrack(); });
  a.addEventListener('error', () => { if (audio !== a) return; audio = null; missing.add(id); startSynth(id); });
  a.play().catch(() => { /* an unplayable file fires the error event above; a blocked start is retried on the next click */ });
}

/** In 'all' mode a synthesised song plays for a while, then the next one starts. */
function armAdvance(): void {
  if (advance !== undefined) { clearTimeout(advance); advance = undefined; }
  if (repeat === 'all' && master) advance = window.setTimeout(() => nextTrack(), SYNTH_SECONDS * 1000);
}

function startSynth(id: Playable): void {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx ??= new AC();
  void ctx.resume();
  const c = ctx;
  const comp = c.createDynamicsCompressor();
  const m = c.createGain();
  m.gain.setValueAtTime(0, c.currentTime);
  m.gain.linearRampToValueAtTime(0.6, c.currentTime + 1.2);
  m.connect(comp); comp.connect(c.destination);
  master = m;
  const e = ENGINES[id];
  cleanup = e.init ? e.init(c, m, c.currentTime) : null;
  let next = c.currentTime + 0.08, n = 0;
  const tick = (): void => { while (next < c.currentTime + 0.6) { e.step(c, m, n, next); next += e.stepSec; n++; } };
  tick();
  timer = window.setInterval(tick, 120);
  current = id;
  armAdvance();
}

/** Pick a track (a click or key press, so sound is allowed). Remembered on this device. */
export function setTrack(id: TrackId): void {
  wanted = id;
  saveTrack(id);
  if (id !== 'mute') { last = id; write(LAST_KEY, id); }
  stopPlayback();
  if (id !== 'mute') startPlayback(id);
  ping();
}

/** Stop the sound without remembering it as the learner's choice (used by Log out; the next visit starts with House again). */
export function pauseMusicForPark(): void {
  if (parkMusicSuspended) return;
  parkMusicSuspended = true;
  parkMusicWasPlaying = current !== 'mute';
  if (parkMusicWasPlaying) { stopPlayback(); ping(); }
}

/** Resume only if KOVA music was actually playing before the park opened, without changing the saved preference. */
export function resumeMusicAfterPark(): void {
  if (!parkMusicSuspended) return;
  const shouldResume = parkMusicWasPlaying && wanted !== 'mute';
  parkMusicSuspended = false;
  parkMusicWasPlaying = false;
  if (shouldResume) { startPlayback(wanted as Playable); ping(); }
}

export function silence(): void { wanted = 'mute'; stopPlayback(); ping(); }

/** The next song (House, Classical, Nature, then House again). If music is off, it starts the one after the last song played. */
export function nextTrack(): void { setTrack(nextOf(wanted === 'mute' ? last : wanted)); }
/** Tap on the song itself: pause it, or play the last song again. */
export function toggleMusic(): void { setTrack(wanted === 'mute' ? last : 'mute'); }
export const getRepeat = (): Repeat => repeat;
/** Repeat this song (default) or play all three in turn. Remembered on this device. */
export function toggleRepeat(): Repeat {
  repeat = repeat === 'one' ? 'all' : 'one';
  write(REPEAT_KEY, repeat);
  if (audio) audio.loop = repeat === 'one';
  armAdvance();
  ping();
  return repeat;
}

let armed = false;
/** Call once at start: if the learner chose a track last time, start it on their first click or key press (browsers block sound before that). */
export function armMusic(): void {
  wanted = savedTrack();
  repeat = parseRepeat(read(REPEAT_KEY));
  last = parsePlayable(read(LAST_KEY));
  if (typeof document === 'undefined') return;
  document.addEventListener('visibilitychange', () => {
    if (audio) { if (document.hidden) audio.pause(); else void audio.play().catch(() => undefined); }
    if (!ctx) return;
    if (document.hidden) void ctx.suspend(); else if (current !== 'mute' && !audio) void ctx.resume();
  });
  if (wanted === 'mute' || armed) { ping(); return; }
  armed = true;
  const go = (): void => {
    document.removeEventListener('pointerdown', go, true);
    document.removeEventListener('keydown', go, true);
    if (wanted !== 'mute' && current === 'mute') { startPlayback(wanted); ping(); }
  };
  document.addEventListener('pointerdown', go, true);
  document.addEventListener('keydown', go, true);
  ping();
}
export const isPlaying = (): boolean => current !== 'mute';
