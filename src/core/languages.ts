export type Locale = 'en' | 'ha' | 'ig' | 'yo' | 'ar' | 'es' | 'zh-Hans' | 'fr' | 'hi' | 'ko' | 'ja' | 'pt';

export interface LanguageOption {
  code: Locale;
  name: string;
  nativeName: string;
  flag: string;
  direction: 'ltr' | 'rtl';
  /** Human-readable phrase appended to YouTube search terms. */
  searchName: string;
  /** A locale is enabled only when its stored UI/content translation pack exists. */
  readiness: 'ready' | 'translation-pending' | 'coming-soon';
}

/** English is the only completed translation pack at present. Keep the four priority translations visible but disabled until their packs exist. */
export const LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', direction: 'ltr', searchName: 'English', readiness: 'ready' },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa', flag: '🇳🇬', direction: 'ltr', searchName: 'Hausa', readiness: 'translation-pending' },
  { code: 'ig', name: 'Igbo', nativeName: 'Igbo', flag: '🇳🇬', direction: 'ltr', searchName: 'Igbo', readiness: 'translation-pending' },
  { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá', flag: '🇳🇬', direction: 'ltr', searchName: 'Yoruba', readiness: 'translation-pending' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', direction: 'rtl', searchName: 'Arabic', readiness: 'translation-pending' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', direction: 'ltr', searchName: 'Spanish', readiness: 'coming-soon' },
  { code: 'zh-Hans', name: 'Chinese (Simplified)', nativeName: '简体中文', flag: '🇨🇳', direction: 'ltr', searchName: 'Chinese', readiness: 'coming-soon' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', direction: 'ltr', searchName: 'French', readiness: 'coming-soon' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', direction: 'ltr', searchName: 'Hindi', readiness: 'coming-soon' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', direction: 'ltr', searchName: 'Korean', readiness: 'coming-soon' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', direction: 'ltr', searchName: 'Japanese', readiness: 'coming-soon' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇧🇷', direction: 'ltr', searchName: 'Portuguese', readiness: 'coming-soon' },
] as const;

export const READY_LOCALES: ReadonlySet<Locale> = new Set(LANGUAGES.filter((x) => x.readiness === 'ready').map((x) => x.code));
export const languageFor = (locale: string | null | undefined): LanguageOption =>
  LANGUAGES.find((x) => x.code === locale) ?? LANGUAGES[0]!;
export const normalizeLocale = (locale: string | null | undefined): Locale => languageFor(locale).code;
export const isLocaleReady = (locale: string | null | undefined): boolean => READY_LOCALES.has(normalizeLocale(locale));
export const youtubeLanguageCode = (locale: string | null | undefined): string => {
  const code = normalizeLocale(locale);
  return code === 'zh-Hans' ? 'zh-Hans' : code;
};
