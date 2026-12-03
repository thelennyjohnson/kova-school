import type { Locale } from '../core/languages';
import { isVideoId, type VideoId } from './videos';

/**
 * Hand-picked videos per language and module, best first (index 0 = primary, then up to two backups).
 * Hausa is the first language. To add one: add its code with module ids as keys. Modules with no entry fall
 * back to the YouTube API search (see videoSearch.ts). Titles were taken from the video pages; the spoken
 * language and embeddability were NOT confirmed, so skim each one and delete bad ids.
 */
export interface CatalogVideo extends VideoId { channel: string }
const v = (id: string, channel: string, title: string): CatalogVideo => ({ id, channel, title });
const HM = 'Hausa Maths TV', HC = 'HausaCode Academy', M4 = 'Maths 4 You TV', MD = 'Maths da Hausa', EC = 'Engneusa Class';

export const CATALOG: Readonly<Partial<Record<Locale, Readonly<Record<string, readonly CatalogVideo[]>>>>> = {
  ha: {
    'm-factors': [v('OeA0LgzTeq0', HM, 'MATHS-HAUSA FACTORS'), v('MmZOdN6jQQ8', HC, 'Common Factors & Multiples Made Easy'), v('rrawaq_xVQo', HC, 'LCM Made Easy (2 Simple Methods)')],
    'm-decimals': [v('MgxeZZMVJiI', HM, 'Word problems on decimal fractions in Hausa (part 2)'), v('lk6vOw5MRy8', HC, 'Easy Decimal Multiplication Trick'), v('yxHnvY3y_uU', HC, 'Tara numbers ba tare da calculator ba (Millions & Decimals)')],
    'a-expand': [v('0qMjxjki7QU', HM, 'Expansion and factorisation simplified in Hausa'), v('LFYzqGDqWoM', HM, 'Factorisation of algebraic expression in Hausa #01'), v('jTCtNNE7J1w', HM, 'Expansion of brackets #1')],
    'a-quad': [v('iQX34ygKbAU', HM, 'Introduction to quadratic equation in Hausa'), v('72S8x2Mgywc', HM, 'Factorisation of quadratic expression in Hausa'), v('rlHqcdDBRyM', MD, 'Quadratic equation by using formula')],
    'm-fractions': [v('PMC1MAWUT-Q', HM, 'Types of fractions'), v('BWFiDQckGr0', HC, 'Multiply & Divide Fractions'), v('TZB8gDE9FPk', HM, 'Addition of simple mixed fractions')],
    'm-indices': [v('6EtRT4Y67uM', HM, 'Laws of indices: power law in Hausa'), v('8CH2KwhIb-0', HM, 'Laws of indices: product law'), v('PlIEfNVIgoE', HM, 'Laws of indices: quotient law in Hausa')],
    'm-percent': [v('i0Fyb58is08', HC, 'Percentage a Hausa'), v('bP2xC8ExcDY', HC, 'Percentage ↔ Fraction')],
    'm-ratio': [v('nXwS3QCe694', HC, 'Ratio & Proportion a sauƙaƙe cikin Hausa'), v('xlFcmW2S4b0', HC, 'Inverse Proportion')],
    's-data': [v('BYOaBscuyUA', M4, 'Mean of ungrouped data da Hausa'), v('7b8DLwR2uFw', M4, 'Statistics episode one'), v('xo_wlmXf0TQ', EC, 'Mean and variance')],
    'a-expr': [v('Z5QEYTV9E-g', HM, 'Algebra: definition #1'), v('LFYzqGDqWoM', HM, 'Factorisation of algebraic expression in Hausa #01'), v('trNyozJD5jc', HM, 'Algebraic multiplication in Hausa #4')],
    'a-lineq': [v('S-pi9Q-xyM4', HC, 'Solve Linear Equation'), v('IKhO4VpFPEY', HC, 'Linear Equation IV'), v('yrefTAQCLtI', HC, 'Master Linear Equations')],
    'a-simul': [v('gzYTTlEoZIQ', HM, 'Simultaneous linear equations in Hausa 1'), v('ObpawrNsW0Y', M4, 'Simultaneous equation (Cramer method)'), v('lYs6PDuzGV0', M4, 'Simultaneous equation 2 (Cramer method)')],
    'a-seq': [v('03_gEW7422c', M4, 'Arithmetic Progression AP episode 1')],
    'g-pyth': [v('SI4KexK63YM', M4, 'Bayanin basic Pythagoras rules da Hausa')],
    'g-trig': [v('n1iazFuAZow', M4, 'Basic trigonometry da Hausa part 1'), v('MsTIOfPvL0U', M4, 'Trigonometric da Hausa'), v('D7n9VYyB8qQ', M4, 'Trigonometry (da Hausa)')],
    'a-graphs': [v('EEp0WqS5p_M', HC, 'Linear Graphs Explained'), v('N9-Zg33MiDc', M4, 'Equation of a straight line da Hausa'), v('Gb_lPL51dxM', M4, 'Coordinate geometry, equation of straight line')],
    'a-log': [v('dQ0njQ8SaXU', M4, 'Basic Logarithms episode 1'), v('q7Hc9cMSNlw', M4, 'Natural logarithm example 2 da Hausa'), v('1WX1RbghhwU', M4, 'Natural logarithm')],
    'g-circthm': [v('QOw5o82K3gw', M4, 'Circle theorem 1 da Hausa'), v('2FN7aeubwGs', M4, 'Circle theorem 3: angles in the same segment'), v('T5xfp65FR64', M4, 'Circle theorem 4: angle in a semicircle')],
    'a-diff': [v('ns78cZwLsoc', EC, 'MTH102 Calculus: limits, derivatives, integrals da Hausa'), v('maylR42eO18', M4, 'Basic calculus bayanin da Hausa'), v('5WLuGVwU-D0', M4, 'Basic calculus: product rule')],
    'a-int': [v('ns78cZwLsoc', EC, 'MTH102 Calculus: limits, derivatives, integrals da Hausa'), v('G0uFpXAmVzE', M4, 'Integration by parts'), v('QBY-HGt7m4M', M4, 'Integration of partial fractions')],
    'm-number': [v('1Xm8sE58yoA', 'Ajin Koyon Lissafi', 'GABATARWA AKAN PLACE VALUE'), v('KKi8N9YejjM', '', 'Place value and rounding (Hausa)')],
    'm-order': [v('jfSbeKZ6SBY', '', 'Order of operations (Hausa)')],
    'm-fracops': [v('xQLDe7HM4Ig', '', 'Fraction operations (Hausa)')],
    'g-angles': [v('ZAxLA0AAUv4', '', 'Angles and lines (Hausa)'), v('d4TQhia0dno', '', 'Angles and lines (Hausa)'), v('oj791FaoGfA', '', 'Angles and lines (Hausa)')],
    'g-circle': [v('QOw5o82K3gw', '', 'Circles: circumference and area (Hausa)')],
    'g-area': [v('w126DVvaKfo', '', 'Perimeter and area (Hausa)'), v('NcRwNSHItCA', '', 'Perimeter and area (Hausa)'), v('2NJNmObdU5M', '', 'Perimeter and area (Hausa)')],
    'g-vol': [v('hZxVP3u_Ijc', '', 'Volume and surface area (Hausa)')],
    'a-ineq': [v('NQL4V_ftU7o', '', 'Inequalities (Hausa)'), v('mLPjlY2Uonw', '', 'Inequalities (Hausa)')],
    's-prob': [v('drR8rbIzvkQ', '', 'Probability (Hausa)'), v('t4YJs2CaF6Q', '', 'Probability (Hausa)')],
    'm-addsub': [v('sOZRPXZnEMU', '', 'Adding and subtracting (Hausa)'), v('sa7oXoDRHjw', '', 'Adding and subtracting (Hausa)')],
    'm-multdiv': [v('2XJ-TikXRcU', '', 'Multiplying and dividing (Hausa)'), v('r1g1Oalrd3k', '', 'Multiplying and dividing (Hausa)'), v('KPM9Im1VaT0', '', 'Multiplying and dividing (Hausa)')],
    'm-integers': [v('lxkc7IlmN2I', '', 'Negative numbers (Hausa)'), v('BqfqUoCWLxU', '', 'Negative numbers (Hausa)'), v('4esd5U0DJVY', '', 'Negative numbers (Hausa)')],
    // Physics and English modules have no curated entries and use the API search.
  },
};

/** Hand-picked videos for a language and module (only valid ids). Empty when the module has none. */
export const catalogFor = (locale: string, conceptId: string | undefined): CatalogVideo[] =>
  conceptId ? (CATALOG[locale as Locale]?.[conceptId] ?? []).filter((x) => isVideoId(x.id)) : [];
