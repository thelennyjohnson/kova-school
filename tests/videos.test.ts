import { describe, expect, it } from 'vitest';
import { CONCEPTS, concept } from '../src/data/concepts';
import { embedUrl, isVideoId, searchUrl, TOPIC, videoFor, VIDEO_IDS } from '../src/data/videos';

describe('TLMaths video resource', () => {
  it('every topic belongs to a real Maths or Physics concept', () => {
    for (const id of Object.keys(TOPIC)) expect(concept(id), id).toBeDefined();
    for (const id of Object.keys(VIDEO_IDS)) expect(TOPIC[id], id).toBeDefined();
  });
  it('covers the A-Level-level Maths modules and gives primary arithmetic no TLMaths card', () => {
    for (const id of ['a-quad', 'a-diff', 'a-int', 'g-trig', 'a-log', 's-prob']) expect(videoFor(id)?.searchUrl).toContain('/@TLMaths/search?query=');
    for (const id of ['m-number', 'm-addsub', 'e-nouns']) expect(videoFor(id)).toBeNull();
    expect(Object.keys(TOPIC).length).toBeGreaterThan(15);
    expect(CONCEPTS.length).toBeGreaterThan(Object.keys(TOPIC).length);
  });
  it('urls are encoded and ids validated; only valid ids are ever embedded', () => {
    expect(searchUrl("forces and Newton's laws")).toBe("https://www.youtube.com/@TLMaths/search?query=forces%20and%20Newton's%20laws");
    expect(isVideoId('dQw4w9WgXcQ')).toBe(true);
    expect(isVideoId('short')).toBe(false);
    expect(isVideoId('has space!!')).toBe(false);
    expect(embedUrl('dQw4w9WgXcQ')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0');
    for (const list of Object.values(VIDEO_IDS)) for (const v of list) expect(isVideoId(v.id)).toBe(true);
  });
});
