import { describe, expect, it } from 'vitest';
import { askImage, setBackend } from '../src/ai/hybrid';
import { matchQuizOption, normalizeSpoken, parseVoiceCommand } from '../src/core/voiceLogic';

describe('voice command & answer parsing', () => {
  it('normalizes spoken numbers and matches quiz options', () => {
    expect(normalizeSpoken('ten')).toBe('10');
    expect(normalizeSpoken('twenty four')).toBe('24');
    const opts = ['8', '10', '12', '14'];
    expect(matchQuizOption('ten', opts)).toBe(1);
    expect(matchQuizOption('10', opts)).toBe(1);
    expect(matchQuizOption('option b', opts)).toBe(1);
    expect(matchQuizOption('c', opts)).toBe(2);
    expect(matchQuizOption('banana', opts)).toBe(-1);
  });

  it('handles quiz lifecycle commands (answer, hint, next, explain)', () => {
    const base = { quizOpen: true, checked: false, hasOptions: true, options: ['10', '12', '14', '16'], route: 'menu' as const };
    expect(parseVoiceCommand('ten', base)).toEqual({ type: 'option', index: 0 });
    expect(parseVoiceCommand('hint', base)).toEqual({ type: 'hint' });
    expect(parseVoiceCommand('next', base)).toBeNull();
    expect(parseVoiceCommand('continue', { ...base, checked: true })).toEqual({ type: 'next' });
    expect(parseVoiceCommand('explain', { ...base, checked: true })).toEqual({ type: 'explain' });
  });

  it('supports free-input answers, voice navigation, and tutor dictation', () => {
    expect(parseVoiceCommand('forty two', { quizOpen: true, checked: false, hasOptions: false, options: [], route: 'menu' })).toEqual({ type: 'answer', text: '42' });
    expect(parseVoiceCommand('go to tracks', { quizOpen: false, checked: false, hasOptions: false, options: [], route: 'menu' })).toEqual({ type: 'nav', route: 'tracks' });
    expect(parseVoiceCommand('open tutor', { quizOpen: false, checked: false, hasOptions: false, options: [], route: 'menu' })).toEqual({ type: 'nav', route: 'tutor' });
    expect(parseVoiceCommand('stop listening', { quizOpen: false, checked: false, hasOptions: false, options: [], route: 'tutor' })).toEqual({ type: 'off' });
    expect(parseVoiceCommand('How do I factorise quadratics?', { quizOpen: false, checked: false, hasOptions: false, options: [], route: 'tutor' })).toEqual({ type: 'chat', text: 'How do I factorise quadratics?' });
  });
});

describe('multimodal tutor photo helper', () => {
  it('routes image requests through backend.generateImage and returns its source', async () => {
    setBackend({
      async generate() { return { text: 'ok', source: 'on_device' }; },
      async generateImage(_p, data, mime) {
        return { text: `Saw ${mime} (${data.length} bytes). Check step 2.`, source: 'in_cloud' };
      },
    });
    const r = await askImage('Check working', 'abc123', 'image/jpeg', 'tutor');
    expect(r.source).toBe('in_cloud');
    expect(r.text).toContain('Check step 2');
    setBackend(null);
  });
});
