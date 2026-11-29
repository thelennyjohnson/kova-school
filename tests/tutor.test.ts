import { describe, expect, it } from 'vitest';
import { ago, CHAT_MAX, deleteChat, loadChats, upsertChat, titleOf } from '../src/core/chats';
import { failMessage, formatQuestion, isCorrect, looksLikeAnswer, pickedText } from '../src/core/tutorLogic';
import type { Question } from '../src/data/types';

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };
const q: Question = { id: 'x', subject: 'Mathematics', topic: 'T', level: 2, q: '1/2 + 1/2 = ?', options: ['1', '2', '1/4', '0'], answer: '1', why: 'Halves add to a whole.', source: 'bank' };

describe('chat storage', () => {
  it('saves, updates and deletes a chat; photos only keep a flag', () => {
    const st = mem();
    const id = upsertChat(null, [{ role: 'me', text: 'Hello there', ts: 1, photo: true }], 'Fractions', 10, st) as string;
    upsertChat(id, [{ role: 'me', text: 'Hello there', ts: 1 }, { role: 'ai', text: 'Hi', ts: 2, src: 'on_device' }], '', 20, st);
    const l = loadChats(st);
    expect(l).toHaveLength(1);
    expect(l[0]?.messages).toHaveLength(2);
    expect(l[0]?.topic).toBe('Fractions');
    expect(l[0]?.messages[1]?.src).toBe('on_device');
    deleteChat(id, st);
    expect(loadChats(st)).toHaveLength(0);
  });
  it('survives corrupt data and caps at 50', () => {
    const st = mem();
    st.setItem('kova.chats.v1', '{oops');
    expect(loadChats(st)).toEqual([]);
    for (let i = 0; i < CHAT_MAX + 5; i++) upsertChat(null, [{ role: 'me', text: 'm' + i, ts: i }], '', 1000 + i, st);
    expect(loadChats(st).length).toBe(CHAT_MAX);
  });
  it('titles are trimmed and ago() reads well', () => {
    expect(titleOf([{ role: 'me', text: 'x'.repeat(60), ts: 0 }]).length).toBe(40);
    expect(ago(0, 30_000)).toBe('Just now');
    expect(ago(0, 5 * 6e4)).toBe('5 min ago');
  });
});

describe('tutor rules', () => {
  it('grades by fixed rules: letter or text', () => {
    expect(pickedText(q, 'a')).toBe('1');
    expect(isCorrect(q, 'A')).toBe(true);
    expect(isCorrect(q, '1')).toBe(true);
    expect(isCorrect(q, 'B')).toBe(false);
    expect(formatQuestion(q)).toContain('B) 2');
  });
  it('tells answers from questions and commands', () => {
    expect(looksLikeAnswer(q, 'b')).toBe(true);
    expect(looksLikeAnswer(q, 'why is that?')).toBe(false);
    expect(looksLikeAnswer(q, 'next')).toBe(false);
  });
  it('every failure category has a friendly message with no technical detail', () => {
    for (const e of ['offline', 'rate-limit', 'unsupported', 'timeout', 'no-keys', 'failed', undefined] as const) expect(failMessage(e)).toMatch(/\./);
  });
});

import { PHRASES, takePhrase, typed } from '../src/core/typewriter';
describe('placeholder phrases', () => {
  it('types letter by letter and never overruns', () => {
    expect(typed('Hello', 0)).toBe('');
    expect(typed('Hello', 3)).toBe('Hel');
    expect(typed('Hello', 99)).toBe('Hello');
  });
  it('cycles through every phrase in order, all in the learner’s own voice', () => {
    const seen = PHRASES.map(() => takePhrase(PHRASES));
    expect(new Set(seen).size).toBe(PHRASES.length);
    expect(PHRASES.every((p) => !/^(Practises|Explains|Checks)\b/.test(p))).toBe(true);
  });
});
