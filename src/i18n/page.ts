import { normalizeLocale } from '../core/languages';
import { S } from '../core/state';

/** Shared interface copy. Screen templates may keep their stable English source strings while this
 * pass presents Hausa when the learner selected it. Content with teaching meaning is translated in
 * its own data source, not by this UI dictionary. */
const HA: Record<string, string> = {
  'Menu': 'Jerin zaɓuɓɓuka', 'Tracks': 'Hanyoyin koyo', 'Report': 'Rahoto', 'Home': 'Gida', 'Back': 'Komawa',
  'Continue': 'Ci gaba', 'Next': 'Na gaba', 'Previous': 'Na baya', 'Close': 'Rufe', 'Change': 'Canza',
  'Start': 'Fara', 'Finish': 'Kammala', 'Play': 'Kunna', 'Play again': 'Sake kunnawa', 'Try again': 'Sake gwadawa',
  'View': 'Duba', 'Resume': 'Ci gaba da koyo', 'Save': 'Ajiye', 'Cancel': 'Soke', 'Skip': 'Tsallake',
  'Check': 'Duba amsa', 'Correct!': 'Daidai!', 'Not quite.': 'Ba daidai ba ne.', 'Answer:': 'Amsa:',
  'I don’t know yet': 'Ban sani ba tukuna', 'See my results': 'Duba sakamakona', 'Getting your next question…': 'Ana kawo tambayarka ta gaba…',
  'Choose your language': 'Zaɓi harshenka', 'Language': 'Harshe', 'Coming soon': 'Zai zo nan ba da daɗewa ba',
  'Personal learning': 'Koyo na kai', 'School learning': 'Koyon makaranta', 'Exam preparation': 'Shirin jarabawa',
  'Choose your subjects': 'Zaɓi darussanka', 'Let KOVA choose for me': 'Bari KOVA ta zaɓa mini',
  'Continue to placement': 'Ci gaba zuwa gwajin farawa', 'What brings you to KOVA?': 'Me ya kawo ka KOVA?',
  'My tracks': 'Hanyoyina', 'Courses and progress': 'Darussa da ci gaba', 'Practise and get explanations': 'Yi atisaye kuma sami bayani',
  'Report card': 'Takardar rahoto', 'Scores and gaps': 'Maki da wuraren da ake buƙatar ƙari',
  'Privacy & safety': 'Sirri da aminci', 'How we protect you': 'Yadda muke kare ka',
  'For schools': 'Ga makarantu', 'Partner with KOVA': 'Yi haɗin gwiwa da KOVA',
  'Today’s task': 'Aikin yau', 'Millionaire': 'Mai miliyan', 'Prize ladder': 'Matakan kyauta', 'Lifelines': 'Taimako',
  'Ask KOVA AI': 'Tambayi KOVA AI', 'Safe prize now:': 'Kyautar da aka tabbatar yanzu:',
  'Finding a video…': 'Ana neman bidiyo…', 'Loading video…': 'Ana loda bidiyo…', 'Watch another video': 'Kalli wani bidiyo',
  'Open on YouTube': 'Buɗe a YouTube', 'Search YouTube for this topic': 'Nema wannan batu a YouTube',
  'No video loaded yet': 'Ba a loda bidiyo ba tukuna', 'No video could be loaded right now.': 'Ba a iya loda bidiyo yanzu ba.',
  'Get ready': 'Shirya', 'The key idea': 'Babban ra’ayi', 'A worked example': 'Misalin warwarewa',
  'Practice': 'Atisaye', 'Review': 'Bita', 'Module check': 'Gwajin sashe',
  'Certificate ready': 'Takardar shaidarka ta shirya', 'View certificate': 'Duba takardar shaida',
  'Guest learner': 'Baƙon ɗalibi', 'All modules complete': 'An kammala duk sassa',
  'Final answer': 'Amsa ta ƙarshe', 'Well done': 'Ka yi kyau', 'Almost there': 'Ka kusa', 'Nice work!': 'Madalla!',
};

const replace = (value: string): string => {
  const exact = HA[value.trim()];
  if (exact) return value.replace(value.trim(), exact);
  return value
    .replace(/^Lesson (\d+) of (\d+)$/, 'Darasi na $1 cikin $2')
    .replace(/^Question (\d+) of (\d+)$/, 'Tambaya ta $1 cikin $2')
    .replace(/^Level (\d+)$/, 'Mataki na $1')
    .replace(/^(\d+) points$/, 'maki $1')
    .replace(/^(\d+) min$/, 'minti $1');
};

/** Localize text and accessible labels that were rendered by a screen. Idempotent by design. */
export function localizeRenderedUi(root: ParentNode = document): void {
  if (normalizeLocale(S.lang || 'en') !== 'ha') return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    const parent = node.parentElement;
    if (!parent || ['SCRIPT', 'STYLE'].includes(parent.tagName)) continue;
    const next = replace(node.nodeValue ?? '');
    if (next !== node.nodeValue) node.nodeValue = next;
  }
  if (!(root instanceof Element) && !(root instanceof Document)) return;
  root.querySelectorAll<HTMLElement>('[aria-label],[placeholder],[title]').forEach((el) => {
    for (const name of ['aria-label', 'placeholder', 'title']) {
      const value = el.getAttribute(name);
      if (value) el.setAttribute(name, replace(value));
    }
  });
}
