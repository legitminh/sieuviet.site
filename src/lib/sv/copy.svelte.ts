import content from './content.json';
import traditional from './guide/zh-hant.json';
import { toSieuviet, unmarked } from '../orthography/orthography';

/** Interface languages: vi is Vietnamese in quốc ngữ, vi-sieuviet the same text in siêw việt,
 *  zh Simplified Chinese and zh-Hant Traditional Chinese. */
export type Language = 'vi' | 'vi-sieuviet' | 'en' | 'zh' | 'zh-Hant';
export const languages: Language[] = ['vi-sieuviet', 'vi', 'en', 'zh', 'zh-Hant'];
/** Each interface language is named in itself. */
export const languageNames: Record<Language, string> = { zh: '简体中文', 'zh-Hant': '繁體中文', en: 'english', vi: 'quốc ngữ', 'vi-sieuviet': 'siêw việt' };
/** The page's lang attribute; siêw việt is a private-use variant of Vietnamese. */
export const languageTags: Record<Language, string> = { zh: 'zh-Hans', 'zh-Hant': 'zh-Hant', en: 'en', vi: 'vi', 'vi-sieuviet': 'vi-x-sieuviet' };
export const isLanguage = (value: unknown): value is Language => languages.includes(value as Language);
type Key = keyof typeof content;

/** Interface language, shared by every page. Vietnamese is the default, as in the native apps. */
export const ui = $state<{ language: Language }>({ language: 'vi' });

/**
 * One piece of text in the written languages. siêw việt is never written here: it is converted from
 * `vi` by rule. In `vi`, ⟦…⟧ keeps a quoted quốc ngữ spelling as it is; in any language, ⟪…⟫ shows
 * the quốc ngữ inside it in siêw việt.
 */
export interface Text { vi: string; en: string; zh?: string; 'zh-Hant'?: string }
const converted = new Map<string, string>();
/** The siêw việt text of a quốc ngữ source string. */
export function sieuviet(source: string) {
  let text = converted.get(source);
  if (text === undefined) converted.set(source, text = toSieuviet(source));
  return text;
}
const examples = (source: string) => source.replace(/⟪([^⟫]*)⟫/g, (_, word: string) => `⟦${toSieuviet(word)}⟧`);
/** The guides' Traditional Chinese, by their Simplified text (scripts/traditional.py). */
const hant = traditional as Record<string, string>;
/** The text in the interface language. Traditional Chinese falls back to Simplified, then English. */
export function say(entry: Text, values: Record<string, string> = {}): string {
  const text = ui.language === 'vi-sieuviet' ? sieuviet(examples(entry.vi))
    : unmarked(examples(ui.language === 'zh-Hant' ? entry['zh-Hant'] ?? (entry.zh && (hant[entry.zh] ?? entry.zh)) ?? entry.en : entry[ui.language] ?? entry.en));
  return text.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? `{${name}}`);
}
/** A Vietnamese name, such as an output's, in the interface's Vietnamese spelling. */
export const vietnamese = (source: string) => ui.language === 'vi-sieuviet' ? sieuviet(source) : source;

/** A page's own copy, one object of strings (or lists) a language, in the interface language. */
export function localized<T>(copy: { vi: T } & Record<Exclude<Language, 'vi-sieuviet' | 'vi'>, unknown>): T {
  const convert = (value: unknown): unknown => typeof value === 'string' ? sieuviet(value)
    : Array.isArray(value) ? value.map(convert)
    : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, convert(item)])) : value;
  return (ui.language === 'vi-sieuviet' ? convert(copy.vi) : copy[ui.language]) as T;
}

/** The shared catalog from vietmoi Design/content.json. */
export function t(key: Key, values: Record<string, string> = {}) {
  return say(content[key] as Text, values);
}
