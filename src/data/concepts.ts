import type { Subject } from './types';
import { localizeConcept } from '../i18n/content';

/**
 * Prerequisite concept maps. One concept = one learning MODULE (at most 10 lessons, about a week).
 * `prereq` lists the concepts a learner must understand FIRST (it may point at another subject:
 * Physics needs some Mathematics). `tier` is the KOVA level (1 foundations ... 4 advanced).
 *
 * Provenance (see docs/KNOWLEDGE_MAP_SOURCES.md): these maps are AUTHORED for KOVA. The order of
 * ideas follows the published prerequisite structure of the Math Coherence Map (Student Achievement
 * Partners, CC0, distributed by the Learning Commons Knowledge Graph, CC BY 4.0) and the topics of
 * the Nigerian senior-secondary schemes of work. They are NOT imported from that dataset, and the
 * edges have not yet been cross-checked against it.
 */
export type TrackSubject = 'Mathematics' | 'Physics' | 'English';
export type Tier = 1 | 2 | 3 | 4;

export interface Concept {
  id: string;
  subject: TrackSubject;
  name: string;
  tier: Tier;
  prereq: string[];
  /** Number of lessons in the module (the last one is always the module check). Never more than 10. */
  lessons: number;
  /** One-sentence key idea (offline lesson text). */
  idea: string;
  /** One worked example (offline lesson text). */
  example: string;
}

type Row = [id: string, name: string, tier: Tier, prereq: string, lessons: number, idea: string, example: string];

const mk = (subject: TrackSubject, rows: Row[]): Concept[] =>
  rows.map(([id, name, tier, prereq, lessons, idea, example]) => ({ id, subject, name, tier, prereq: prereq ? prereq.split(' ') : [], lessons, idea, example }));

const MATHS = mk('Mathematics', [
  ['m-number', 'Place value and rounding', 1, '', 7, 'The position of a digit tells you its value: in 4,305 the 3 stands for 300.', 'Round 7,892 to the nearest 100: the tens digit 9 is 5 or more, so round up to 7,900.'],
  ['m-addsub', 'Adding and subtracting', 1, 'm-number', 7, 'Line up place values, then add or subtract column by column, carrying or borrowing when needed.', '345 + 278: units 5+8=13 (write 3, carry 1), tens 4+7+1=12 (write 2, carry 1), hundreds 3+2+1=6, so 623.'],
  ['m-multdiv', 'Multiplying and dividing', 1, 'm-addsub', 8, 'Multiplication is repeated addition and division is sharing equally; they undo each other.', '12 × 7 = 84, so 84 ÷ 7 = 12 and 84 ÷ 12 = 7.'],
  ['m-factors', 'Factors, multiples and primes', 1, 'm-multdiv', 7, 'Factors divide a number exactly; multiples are its times table; a prime has only two factors.', 'Factors of 12: 1, 2, 3, 4, 6, 12. The first multiples of 4 are 4, 8, 12, 16.'],
  ['m-order', 'Order of operations', 2, 'm-multdiv', 6, 'Brackets first, then powers, then multiplication and division, then addition and subtraction (BODMAS).', '2 + 3 × 4 = 2 + 12 = 14, not 20.'],
  ['m-integers', 'Negative numbers', 2, 'm-addsub', 7, 'Numbers below zero sit to the left on the number line; subtracting a negative adds.', '5 − (−3) = 5 + 3 = 8.'],
  ['m-fractions', 'Understanding fractions', 2, 'm-factors', 8, 'A fraction is equal parts of a whole; equivalent fractions name the same amount.', '2/3 = 4/6 because top and bottom were both multiplied by 2.'],
  ['m-decimals', 'Decimals', 2, 'm-fractions m-number', 7, 'Decimals extend place value to the right of the point: tenths, hundredths, thousandths.', '0.4 is bigger than 0.31 because 4 tenths is more than 3 tenths.'],
  ['m-fracops', 'Fraction operations', 2, 'm-fractions', 9, 'Add or subtract fractions after giving them the same denominator; multiply tops and bottoms.', '1/2 + 1/3 = 3/6 + 2/6 = 5/6.'],
  ['m-indices', 'Powers and roots', 2, 'm-order', 7, 'A power is repeated multiplication; a root undoes a power.', '2^4 = 2×2×2×2 = 16, and the square root of 49 is 7.'],
  ['m-percent', 'Percentages', 2, 'm-fracops m-decimals', 8, 'A percentage is a fraction out of 100.', '10% of 170 = 170 ÷ 10 = 17.'],
  ['m-ratio', 'Ratio and proportion', 2, 'm-fracops', 8, 'A ratio compares amounts; share by adding the parts first.', 'Share 40 in the ratio 3:5: 40 ÷ 8 = 5 per part, so 15 and 25.'],
  ['g-angles', 'Angles and lines', 2, 'm-addsub', 7, 'Angles on a straight line add to 180°, around a point to 360°, in a triangle to 180°.', 'A triangle with angles 50° and 60° has a third angle of 180 − 110 = 70°.'],
  ['g-area', 'Perimeter and area', 2, 'm-multdiv', 7, 'Perimeter is the distance around a shape; area is the surface inside it.', 'A 6 m by 4 m rectangle has perimeter 20 m and area 24 m².'],
  ['s-data', 'Averages and data', 2, 'm-fracops', 7, 'The mean shares the total equally; the median is the middle value; the mode is the most common.', 'Mean of 4, 6, 8, 10 = 28 ÷ 4 = 7.'],
  ['a-expr', 'Algebraic expressions', 3, 'm-integers m-order', 8, 'Letters stand for unknown numbers; collect like terms and substitute values.', 'If x = 3 then 2x + 5 = 11. And 3a + 2a = 5a.'],
  ['a-lineq', 'Linear equations', 3, 'a-expr', 9, 'Do the same to both sides to get the unknown alone.', '3x + 4 = 19 → 3x = 15 → x = 5.'],
  ['a-expand', 'Expanding and factorising', 3, 'a-expr m-factors', 9, 'Expanding multiplies out brackets; factorising puts them back.', '3(x + 4) = 3x + 12, and x² + 5x + 6 = (x + 2)(x + 3).'],
  ['a-ineq', 'Inequalities', 3, 'a-lineq', 7, 'Solve like an equation, but flip the sign when you multiply or divide by a negative.', '2x + 1 > 7 → x > 3.'],
  ['a-simul', 'Simultaneous equations', 3, 'a-lineq', 9, 'Two unknowns need two equations; eliminate one unknown by adding or subtracting.', 'x + y = 10 and x − y = 2 add to 2x = 12, so x = 6, y = 4.'],
  ['a-quad', 'Quadratic equations', 3, 'a-expand m-indices', 10, 'Factorise (or use the formula) and set each bracket to zero.', 'x² − 5x + 6 = 0 → (x − 2)(x − 3) = 0 → x = 2 or 3.'],
  ['a-seq', 'Sequences', 3, 'a-expr', 7, 'A sequence follows a rule; the nth term formula gives any term.', '3, 7, 11, 15 has nth term 4n − 1.'],
  ['g-pyth', "Pythagoras' theorem", 3, 'm-indices g-angles g-area', 8, 'In a right-angled triangle, a² + b² = c² where c is the longest side.', 'Sides 3 and 4: c² = 9 + 16 = 25, so c = 5.'],
  ['g-circle', 'Circles: circumference and area', 3, 'g-area m-decimals', 7, 'Circumference = 2πr and area = πr².', 'Radius 7 with π = 22/7: circumference = 44, area = 154.'],
  ['g-vol', 'Volume and surface area', 3, 'g-area m-indices', 8, 'Volume is the space inside a solid; surface area is the area of all its faces.', 'A 3 × 4 × 5 cuboid has volume 60.'],
  ['s-prob', 'Probability', 3, 'm-fracops m-percent', 8, 'Probability = favourable outcomes ÷ all outcomes, from 0 (impossible) to 1 (certain).', 'A bag has 3 red and 7 blue balls: P(red) = 3/10.'],
  ['g-trig', 'Trigonometric ratios', 4, 'g-pyth m-ratio', 9, 'In a right-angled triangle: sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent.', 'In a 3-4-5 triangle, sin of the angle opposite 3 is 3/5.'],
  ['a-graphs', 'Straight-line graphs', 4, 'a-lineq a-expr', 8, 'y = mx + c: m is the gradient and c is where the line crosses the y-axis.', 'Through (0, 1) and (2, 5): gradient = 4 ÷ 2 = 2, so y = 2x + 1.'],
  ['a-log', 'Logarithms and index laws', 4, 'm-indices a-expand', 8, 'A logarithm is the power: log₁₀ 1000 = 3 because 10³ = 1000.', 'a^m × a^n = a^(m+n), so 2³ × 2⁴ = 2⁷ = 128.'],
  ['g-circthm', 'Circle theorems', 4, 'g-circle g-angles', 8, 'The angle at the centre is twice the angle at the edge on the same arc.', 'An angle of 40° at the edge means 80° at the centre.'],
  ['a-diff', 'Differentiation (calculus 1)', 4, 'a-graphs a-expand', 10, 'The derivative gives the gradient of a curve: the derivative of axⁿ is a·n·xⁿ⁻¹.', 'd/dx (3x²) = 6x.'],
  ['a-int', 'Integration (calculus 2)', 4, 'a-diff', 10, 'Integration undoes differentiation: ∫ axⁿ dx = a·xⁿ⁺¹ ÷ (n+1) + c.', '∫ 6x dx = 3x² + c.'],
]);

const PHYSICS = mk('Physics', [
  ['p-units', 'Quantities and units', 1, '', 6, 'Every measurement is a number and a unit; SI units are metre, kilogram and second.', '2.5 km = 2,500 m because 1 km = 1,000 m.'],
  ['p-motion', 'Speed, velocity and acceleration', 2, 'p-units m-ratio', 8, 'Speed = distance ÷ time; acceleration is the change of velocity per second.', '120 m in 10 s is a speed of 12 m/s.'],
  ['p-uam', 'Equations of motion', 3, 'p-motion a-lineq', 9, 'For constant acceleration: v = u + at and s = ut + ½at².', 'From rest (u = 0) with a = 2 m/s² for 5 s: v = 10 m/s.'],
  ['p-forces', "Forces and Newton's laws", 2, 'p-motion m-multdiv', 9, 'Resultant force = mass × acceleration (F = ma).', 'A 5 kg mass accelerating at 3 m/s² needs a force of 15 N.'],
  ['p-pressure', 'Pressure and density', 2, 'p-forces g-area', 7, 'Pressure = force ÷ area; density = mass ÷ volume.', '100 N on 0.5 m² gives a pressure of 200 N/m² (200 Pa).'],
  ['p-work', 'Work, energy and power', 2, 'p-forces', 8, 'Work = force × distance; power = work ÷ time; energy changes form but is never lost.', 'A 20 N force over 5 m does 100 J of work.'],
  ['p-heat', 'Heat and temperature', 2, 'p-units', 7, 'Heat is energy; temperature measures how hot something is. Q = mcΔT.', '2 kg of water (c = 4,200 J/kg°C) warmed by 10 °C needs 84,000 J.'],
  ['p-gas', 'Gas laws', 3, 'p-heat p-pressure m-ratio', 7, 'At constant temperature P × V stays the same (Boyle). Use kelvin for temperature.', '2 atm at 6 L squeezed to 3 L becomes 4 atm.'],
  ['p-elec1', 'Static electricity and charge', 2, 'p-units', 6, 'Like charges repel and unlike charges attract; charge is measured in coulombs.', 'A rubbed rod attracts small pieces of paper.'],
  ['p-circuits', "Current, voltage and Ohm's law", 3, 'p-elec1 a-lineq', 9, 'V = IR: voltage equals current times resistance.', '12 V across 4 Ω gives a current of 3 A.'],
  ['p-epower', 'Electrical energy and power', 3, 'p-circuits p-work', 7, 'Power P = IV; energy = power × time.', 'A 2,000 W heater used for 3 hours uses 6 kWh.'],
  ['p-waves', 'Waves and sound', 3, 'p-motion', 8, 'Wave speed v = frequency × wavelength.', 'A wave with f = 50 Hz and λ = 4 m travels at 200 m/s.'],
  ['p-light', 'Light: reflection and refraction', 3, 'p-waves g-angles', 8, 'The angle of incidence equals the angle of reflection; light bends towards the normal entering a denser material.', 'A ray hitting a mirror at 30° to the normal reflects at 30°.'],
  ['p-magnet', 'Magnetism and induction', 3, 'p-elec1', 7, 'Like poles repel; moving a magnet near a coil induces a current.', 'A bar magnet pushed into a coil makes a meter needle kick.'],
  ['p-vectors', 'Vectors and equilibrium', 4, 'p-forces g-trig', 9, 'Vectors have size and direction; forces in equilibrium have a zero resultant.', 'Forces of 3 N and 4 N at right angles have a resultant of 5 N.'],
  ['p-atomic', 'Atoms and radioactivity', 4, 'p-elec1', 7, 'Atoms have a nucleus of protons and neutrons; unstable nuclei emit radiation and decay.', 'After one half-life, half of a radioactive sample remains.'],
]);

const ENGLISH = mk('English', [
  ['e-nouns', 'Nouns and pronouns', 1, '', 6, 'A noun names a person, place or thing; a pronoun takes its place.', '"Ada loves her books": Ada and books are nouns, her is a pronoun.'],
  ['e-verbs', 'Verbs and tenses', 1, 'e-nouns', 8, 'A verb shows action or state, and its tense shows when.', 'She walks (present), walked (past), will walk (future).'],
  ['e-vocab', 'Vocabulary: synonyms and antonyms', 1, '', 6, 'Synonyms mean nearly the same; antonyms mean the opposite.', 'Big and large are synonyms; big and small are antonyms.'],
  ['e-spell', 'Spelling and word forms', 1, 'e-nouns', 6, 'Many plurals add s or es; some change (child, children). Learn common patterns.', 'One box, two boxes. One church, two churches.'],
  ['e-adj', 'Adjectives and adverbs', 2, 'e-nouns e-verbs', 7, 'Adjectives describe nouns; adverbs describe verbs, adjectives or other adverbs.', '"A quick runner runs quickly": quick is an adjective, quickly an adverb.'],
  ['e-prep', 'Prepositions and conjunctions', 2, 'e-nouns e-verbs', 7, 'Prepositions show position or time; conjunctions join words and clauses.', 'She sat on the chair because she was tired.'],
  ['e-agree', 'Subject-verb agreement', 2, 'e-nouns e-verbs', 7, 'A singular subject takes a singular verb; a plural subject takes a plural verb.', 'The boy runs. The boys run.'],
  ['e-sentence', 'Sentences and clauses', 2, 'e-verbs e-prep', 8, 'A sentence has a subject and a verb; a clause is a group of words with its own subject and verb.', '"When it rained, we stayed inside" has a dependent and a main clause.'],
  ['e-punct', 'Punctuation', 2, 'e-sentence', 7, 'Full stops end sentences, commas separate parts, apostrophes show belonging or missing letters.', "Ada's book (belonging); don't = do not."],
  ['e-compr', 'Reading comprehension', 3, 'e-vocab e-sentence', 9, 'Find the main idea, then use details and context to answer questions.', 'Read the question first, then look for the words that answer it.'],
  ['e-summary', 'Summary writing', 3, 'e-compr', 8, 'A summary keeps only the main points in your own words.', 'Cut examples and repeated ideas; keep the key facts.'],
  ['e-figs', 'Figures of speech and idioms', 3, 'e-vocab e-adj', 7, 'Figures of speech use words in a special way: simile, metaphor, personification.', '"Her smile was the sun" is a metaphor.'],
  ['e-essay', 'Essay and letter writing', 3, 'e-sentence e-punct e-agree', 9, 'Plan an introduction, body paragraphs and a conclusion; match the format to the type of writing.', 'A formal letter has an address, date, salutation, body and a closing.'],
  ['e-oral', 'Sounds, stress and oral English', 4, 'e-spell e-vocab', 7, 'Words are made of sounds; stress and rhyme depend on sound, not spelling.', 'Cat and hat rhyme; "record" is stressed differently as a noun and a verb.'],
]);

export const CONCEPTS: readonly Concept[] = [...MATHS, ...PHYSICS, ...ENGLISH];
const BY_ID = new Map(CONCEPTS.map((c) => [c.id, c]));

export const concept = (id: string): Concept | undefined => {
  const found = BY_ID.get(id);
  return found ? localizeConcept(found) : undefined;
};
export const conceptsOf = (s: Subject): Concept[] => CONCEPTS.filter((c) => c.subject === s).map(localizeConcept);
export const TRACK_IDS: readonly TrackSubject[] = ['Mathematics', 'Physics', 'English'];
export const isTrackSubject = (s: Subject): s is TrackSubject => s === 'Mathematics' || s === 'Physics' || s === 'English';

/** Direct prerequisites inside the same subject. */
export const ownPrereq = (c: Concept): string[] => c.prereq.filter((p) => BY_ID.get(p)?.subject === c.subject);
/** Prerequisites that live in another subject (e.g. Physics needs Mathematics). */
export const crossPrereq = (c: Concept): string[] => c.prereq.filter((p) => BY_ID.get(p)?.subject !== c.subject);

/** All concepts that must be understood before `id` (same subject only), nearest first, no duplicates. */
export function ancestors(id: string, sameSubjectOnly = true): string[] {
  const root = BY_ID.get(id);
  if (!root) return [];
  const out: string[] = [], seen = new Set<string>([id]);
  const queue = [...root.prereq];
  while (queue.length) {
    const p = queue.shift() as string, c = BY_ID.get(p);
    if (!c || seen.has(p) || (sameSubjectOnly && c.subject !== root.subject)) continue;
    seen.add(p); out.push(p); queue.push(...c.prereq);
  }
  return out;
}

/** All concepts in the same subject that depend (directly or not) on `id`. */
export function descendants(id: string): string[] {
  const root = BY_ID.get(id);
  if (!root) return [];
  return conceptsOf(root.subject).filter((c) => ancestors(c.id).includes(id)).map((c) => c.id);
}

/** Subjects in dependency order: every prerequisite comes before the concept that needs it. */
export function topoOrder(ids: readonly string[]): string[] {
  const want = new Set(ids), out: string[] = [], done = new Set<string>();
  const visit = (id: string): void => {
    if (done.has(id)) return;
    done.add(id);
    const c = BY_ID.get(id);
    for (const p of c?.prereq ?? []) if (want.has(p)) visit(p);
    if (want.has(id)) out.push(id);
  };
  [...ids].sort((a, b) => (BY_ID.get(a)?.tier ?? 0) - (BY_ID.get(b)?.tier ?? 0) || ids.indexOf(a) - ids.indexOf(b)).forEach(visit);
  return out;
}
