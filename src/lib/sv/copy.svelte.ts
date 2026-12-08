import content from './content.json';

/** Interface languages: zh is Simplified Chinese, zh-Hant Traditional Chinese. */
export type Language = 'vi' | 'en' | 'zh' | 'zh-Hant';
export const languages: Language[] = ['zh', 'zh-Hant', 'en', 'vi'];
/** Each interface language is named in itself. */
export const languageNames: Record<Language, string> = { zh: '简体中文', 'zh-Hant': '繁體中文', en: 'english', vi: 'tiếng việt' };
export const isLanguage = (value: unknown): value is Language => languages.includes(value as Language);
type Key = keyof typeof content;

/** Interface language, shared by every page. Vietnamese is the default, as in the native apps. */
export const ui = $state<{ language: Language }>({ language: 'vi' });

/** The shared catalog from vietmoi Design/content.json. Traditional Chinese falls back to Simplified, then English. */
export function t(key: Key, values: Record<string, string> = {}) {
  const entry = content[key] as Partial<Record<Language, string>>;
  return (entry[ui.language] ?? (ui.language === 'zh-Hant' ? entry.zh : undefined) ?? entry.en ?? '').replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? `{${name}}`);
}
