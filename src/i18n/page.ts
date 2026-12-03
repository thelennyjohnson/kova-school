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
  'Close language chooser': 'Rufe zaɓin harshe', 'translation in preparation': 'Ana shirya fassara',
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
  'Did this video help?': 'Bidiyon ya taimaka maka?', 'Already know this?': 'Ka riga ka san wannan?',
  'Back to home': 'Komawa gida', 'Back to the course': 'Komawa zuwa kwas', 'Continue track': 'Ci gaba da hanyar koyo',
  'Create new track': 'Ƙirƙiri sabuwar hanyar koyo', 'Every module understood': 'An fahimci kowane sashe',
  'Keep my progress': 'Ajiye ci gabana', 'Locked': 'A kulle', 'My learning tracks': 'Hanyoyin koyona',
  'Nothing else after this one.': 'Babu wani bayan wannan.', 'Pick a lesson to start': 'Zaɓi darasi domin farawa',
  'Remove progress and retake': 'Share ci gaba kuma a sake gwaji', 'Retake placement': 'Sake gwajin farawa',
  'Take placement': 'Yi gwajin farawa', 'Take the check now': 'Yi gwajin sashe yanzu',
  'Take the module check now. Pass it and KOVA skips ahead.': 'Yi gwajin sashe yanzu. Idan ka ci, KOVA za ta tsallaka gaba.',
  'This week': 'Wannan mako', 'Today': 'Yau', 'Up next': 'Na gaba', 'Why this plan': 'Dalilin wannan shiri',
  'Your progress': 'Ci gabanka', 'Certificate': 'Takardar shaida', 'Explain more': 'Ƙarin bayani',
  'Ask KOVA to explain': 'Tambayi KOVA ta yi bayani', 'Hint:': 'Manuniya:', 'Offline': 'Ba intanet',
  'Check my working': 'Duba warwarewata', 'Your working': 'Warwarewarka', 'Archived chats': 'Tattaunawar da aka ajiye',
  'Clear all chats': 'Share duk tattaunawa', 'Continue this chat': 'Ci gaba da wannan tattaunawa',
  'Delete': 'Goge', 'Delete all': 'Goge duka', 'What would you like to study today?': 'Me kake so ka karanta yau?',
  'Pick a starting point or ask your own question.': 'Zaɓi inda za ka fara ko ka yi tambayarka.',
  'AI can make mistakes. Check with your teacher.': 'AI na iya yin kuskure. Tambayi malaminka.',
  'No saved chats yet. Start one and it will appear here.': 'Ba a ajiye tattaunawa ba tukuna. Fara ɗaya za ta bayyana a nan.',
  'Back to menu': 'Komawa jerin zaɓuɓɓuka', 'Getting your questions…': 'Ana kawo tambayoyinka…', 'How it works': 'Yadda yake aiki',
  'KOVA AI can be wrong. You decide.': 'KOVA AI na iya yin kuskure. Kai ne ke yanke shawara.', 'KOVA AI is thinking…': 'KOVA AI na tunani…',
  'Questions come from KOVA AI when it is available, and from the offline bank otherwise.': 'Tambayoyi suna zuwa daga KOVA AI idan akwai shi, in ba haka ba daga bankin tambayoyi na offline.',
  'The answer is': 'Amsar ita ce',
  'A quick quiz game. Win points with 50:50, Ask KOVA AI and Skip.': 'Wasan tambayoyi mai sauri. Ci maki da 50:50, Tambayi KOVA AI da Tsallake.',
  'Add a test date': 'Ƙara ranar jarabawa', 'Change date': 'Canza rana', 'Get a KOVA completion certificate': 'Sami takardar kammalawa ta KOVA',
  'Latest award': 'Sabuwar lambar yabo', 'No tests added yet.': 'Ba a ƙara jarabawa ba tukuna.', 'Not an accredited qualification': 'Ba takardar cancanta da aka amince da ita ba',
  'THIS WEEK': 'WANNAN MAKO', 'Test date': 'Ranar jarabawa', 'Tree planting': 'Shuka itatuwa', 'Upcoming tests': 'Jarabawoyi masu zuwa',
  'Your KOVA completion certificate': 'Takardar kammalawarka ta KOVA',
  'KOVA opens without internet after one visit. Your lessons, practice questions and progress stay on this device.': 'KOVA tana buɗewa ba tare da intanet ba bayan ziyara ɗaya. Darussanka, tambayoyin atisaye da ci gabanka suna nan a wannan na’urar.',
  'KOVA Certificate of Completion': 'Takardar Shaidar Kammalawa ta KOVA', 'This certifies that': 'Wannan yana tabbatar da cewa',
  'A KOVA completion certificate, not an accredited qualification.': 'Takardar kammalawa ta KOVA, ba takardar cancanta da aka amince da ita ba.',
  'KOVA finds your gaps so your plan fits you. Until then you start at the beginning.': 'KOVA tana gano giɓinka domin shirinka ya dace da kai. Har zuwa lokacin nan, za ka fara daga farko.',
  'Accuracy:': 'Daidaito:', 'Answer more questions to improve accuracy': 'Amsa ƙarin tambayoyi domin ƙara daidaito',
  'Enter KOVA': 'Shiga KOVA', 'Gaps:': 'Giɓi:', 'How long can you study each day?': 'Har tsawon wane lokaci za ka iya karatu a kowace rana?',
  'KOVA does not reproduce official exam papers.': 'KOVA ba ta kwafar takardun jarabawa na hukuma.',
  'KOVA sets each module to about a week at this pace. You can change it any time.': 'KOVA ta saita kowane sashe zuwa kusan mako ɗaya a wannan sauri. Za ka iya canzawa a kowane lokaci.',
  'Keep going': 'Ci gaba', 'Let’s start from the beginning': 'Mu fara daga farko', 'Next:': 'Na gaba:', 'Skip anyway': 'Tsallake duk da haka',
  'Skip the rest': 'Tsallake sauran', 'Skip the rest?': 'Tsallake sauran?', 'Study time per day:': 'Lokacin karatu a kowace rana:',
  'Target date (optional)': 'Ranar da ake nufi (ba dole ba)', 'This week:': 'Wannan mako:', 'Where it gets hard:': 'Inda abin ke da wuya:',
  'You already know everything in this track. Pick another subject, or review any module.': 'Ka riga ka san duk abin da ke cikin wannan hanyar. Zaɓi wani darasi, ko ka yi bitar kowane sashe.',
  'You can still change your answer before continuing.': 'Har yanzu za ka iya canza amsarka kafin ka ci gaba.', 'You know:': 'Ka sani:', 'Your plan': 'Shirinka', 'none found.': 'ba a sami ko ɗaya ba.',
  'Just a moment while it opens.': 'Ɗan jira yayin da yake buɗewa.', 'Loading your forest…': 'Ana loda dajinka…',
  'Dark mode': 'Yanayin duhu', 'Experience': 'Gogewa', 'Guest account, saved on this device': 'Asusun baƙo, an ajiye a wannan na’urar', 'Planting streak': 'Jerin shukawa',
  'Thinking of a hint…': 'Ana tunanin manuniya…', 'Name and picture stay on this device.': 'Suna da hoto suna nan a wannan na’urar.',
  'Overall KOVA score': 'Jimillar maki na KOVA', 'Start a track to see it here.': 'Fara hanyar koyo domin ganin ta a nan.', 'Your profile': 'Bayananka',
  'Continue as guest': 'Ci gaba a matsayin baƙo', 'Start as guest': 'Fara a matsayin baƙo', 'For Schools': 'Ga Makarantu',
  'Free learning that adapts to you.': 'Koyo kyauta da ke daidaita kansa da kai.', 'Bring KOVA to your school': 'Kawo KOVA makarantarka',
  'Privacy': 'Sirri', 'Parent / Guardian': 'Iyaye / Masu kula',
  'Getting a deeper explanation…': 'Ana kawo bayani mai zurfi…', 'No video could be loaded right now. You can search for one yourself.': 'Ba a iya loda bidiyo yanzu ba. Za ka iya nema da kanka.',
  'Written by AI. The correct answer above is checked by KOVA.': 'AI ne ya rubuta wannan. KOVA ta duba amsar da ke sama.',
  'Delete all saved chats? This can’t be undone.': 'Goge duk tattaunawar da aka ajiye? Ba za a iya mayarwa ba.', 'Delete this chat? This can’t be undone.': 'Goge wannan tattaunawa? Ba za a iya mayarwa ba.',
  'Paste or type each step on its own line': 'Manna ko rubuta kowane mataki a layi na kansa',
  'KOVA AI status': 'Matsayin KOVA AI', 'By feature': 'Bisa fasali', 'How KOVA chooses': 'Yadda KOVA ke zaɓa', 'Right now': 'Yanzu', 'This session': 'Wannan zama',
  'Maths answers are always checked by KOVA, not by the AI.': 'KOVA ce ke duba amsoshin lissafi, ba AI ba.',
  'No AI features used yet. Ask the tutor or start a practice.': 'Ba a yi amfani da fasalin AI ba tukuna. Tambayi malami ko fara atisaye',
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
