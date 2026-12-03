import { normalizeLocale } from '../core/languages';
import { S } from '../core/state';

type Key =
  | 'check' | 'continue' | 'finish' | 'question' | 'workFirst' | 'finalAnswer'
  | 'niceWork' | 'notQuite' | 'answer' | 'wellDone' | 'almostThere' | 'tryAgain'
  | 'close' | 'language' | 'chooseLanguage' | 'translationPreparing' | 'comingSoon'
  | 'findingVideo' | 'openYouTube' | 'noVideo' | 'watchAnother';

const HA: Record<Key, string> = {
  check: 'Duba amsa', continue: 'Ci gaba', finish: 'Kammala', question: 'tambaya', workFirst: 'fara warwarewa', finalAnswer: 'Amsa ta ƙarshe',
  niceWork: 'Madalla!', notQuite: 'Ba daidai ba ne', answer: 'Amsa', wellDone: 'Ka yi kyau', almostThere: 'Ka kusa', tryAgain: 'Sake gwadawa',
  close: 'Rufe', language: 'Harshe', chooseLanguage: 'Zaɓi harshenka', translationPreparing: 'Ana shirya fassarar', comingSoon: 'Zai zo nan ba da daɗewa ba',
  findingVideo: 'Ana neman bidiyo…', openYouTube: 'Buɗe a YouTube', noVideo: 'Ba a sami bidiyo yanzu ba', watchAnother: 'Kalli wani bidiyo',
};

/** Short UI labels that are already translated. Unlisted copy remains English while it is reviewed. */
export function t(key: Key): string {
  return normalizeLocale(S.lang || 'en') === 'ha' ? HA[key] : {
    check: 'Check', continue: 'Continue', finish: 'Finish', question: 'question', workFirst: 'work it out first', finalAnswer: 'Final answer',
    niceWork: 'Nice work!', notQuite: 'Not quite', answer: 'Answer', wellDone: 'Well done', almostThere: 'Almost there', tryAgain: 'Try again',
    close: 'Close', language: 'Language', chooseLanguage: 'Choose your language', translationPreparing: 'translation in preparation', comingSoon: 'coming soon',
    findingVideo: 'Finding a video…', openYouTube: 'Open on YouTube', noVideo: 'No video could be loaded right now.', watchAnother: 'Watch another video',
  }[key];
}
