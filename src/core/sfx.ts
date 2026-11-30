export type SfxId = 'answer-correct' | 'answer-wrong' | 'module-passed' | 'module-failed';

const FILES: Record<SfxId, string> = {
  'answer-correct': 'answer-correct.mp3',
  'answer-wrong': 'answer-wrong.mp3',
  'module-passed': 'module-passed.mp3',
  'module-failed': 'module-failed.mp3',
};

/** Play one short feedback sound. Sound is optional and never blocks the learning flow. */
export function playSfx(id: SfxId): void {
  if (typeof Audio === 'undefined') return;
  const audio = new Audio(`${import.meta.env.BASE_URL ?? '/'}sfx/${FILES[id]}`);
  audio.volume = 0.62;
  audio.preload = 'auto';
  void audio.play().catch(() => undefined);
}
