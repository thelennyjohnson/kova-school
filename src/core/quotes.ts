/**
 * Footer quotes for the question screens: one in the morning, a different one in the evening.
 * Wording and attribution follow the commonly cited source. Lines marked "attributed" are traditionally
 * credited to the person but the original source is not firmly documented: re-check before launch.
 * Short on purpose: at most about 3 lines on a 360px phone (quote, then "- Name").
 */
export interface Quote { text: string; by: string; attributed?: boolean }

export const MORNING: readonly Quote[] = [
  { text: 'Education is the most powerful weapon which you can use to change the world.', by: 'Nelson Mandela' },
  { text: 'A journey of a thousand miles begins with a single step.', by: 'Lao Tzu' },
  { text: 'The more that you read, the more things you will know.', by: 'Dr. Seuss' },
  { text: 'One child, one teacher, one book, one pen can change the world.', by: 'Malala Yousafzai' },
  { text: 'Where there is no vision, the people perish.', by: 'Proverbs 29:18' },
  { text: 'The expert in anything was once a beginner.', by: 'Helen Hayes', attributed: true },
  { text: 'However long the night, the dawn will break.', by: 'African proverb' },
  { text: 'Do the best you can until you know better. Then when you know better, do better.', by: 'Maya Angelou', attributed: true },
];

export const EVENING: readonly Quote[] = [
  { text: 'Genius is one per cent inspiration, ninety-nine per cent perspiration.', by: 'Thomas Edison' },
  { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', by: 'Will Durant' },
  { text: 'The beautiful thing about learning is that nobody can take it away from you.', by: 'B.B. King', attributed: true },
  { text: 'The roots of education are bitter, but the fruit is sweet.', by: 'Aristotle', attributed: true },
  { text: 'Nobody can go back and start a new beginning, but anyone can start today and make a new ending.', by: 'Maria Robinson' },
  { text: 'It does not matter how slowly you go as long as you do not stop.', by: 'Confucius', attributed: true },
  { text: 'Knowledge is like a garden: if it is not cultivated, it cannot be harvested.', by: 'African proverb' },
  { text: 'If there is no struggle, there is no progress.', by: 'Frederick Douglass' },
];

export type Period = 'morning' | 'evening';

/** Morning from 04:00 to 14:59 local time, evening from 15:00 to 03:59. */
export const periodOf = (d: Date): Period => (d.getHours() >= 4 && d.getHours() < 15 ? 'morning' : 'evening');

/** Whole local calendar days since 1970 (so the quote changes at local midnight, not UTC). */
const dayNumber = (d: Date): number => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

export function quoteFor(d: Date): Quote {
  const n = dayNumber(d);
  return periodOf(d) === 'morning'
    ? MORNING[n % MORNING.length] as Quote
    : EVENING[(n + 3) % EVENING.length] as Quote;
}

export const KIND_LINE = 'Take as much time as you need. ❤️';
