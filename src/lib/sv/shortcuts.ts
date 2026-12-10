// Shortcut words: a trigger typed on one keyboard offers its replacement first in the suggestion bar.
// Mirrors TextShortcuts in vietmoi Sources/Core/TextShortcuts.swift, which the native keyboards run.
import type { KeyboardLanguage, KeyboardProfile } from './keyboards.svelte';

export interface Shortcut {
  id: string;
  /** The keyboard (KeyboardProfile.id) whose typing shows it. */
  keyboardID: string;
  /** The keyboard's language when it was made: another device's keyboards of this language show it. */
  language: KeyboardLanguage;
  trigger: string;
  /** Any text, typed with any keyboard. */
  replacement: string;
}

export const triggerLimit = 32;
export const replacementLimit = 2000;
const space = /[\s 　]/u;
const graphemes = (text: string): string[] => {
  const Segmenter = (Intl as unknown as { Segmenter?: new (locale?: string, options?: { granularity: string }) => { segment(text: string): Iterable<{ segment: string }> } }).Segmenter;
  return Segmenter ? [...new Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((part) => part.segment) : [...text];
};
const fold = (text: string) => text.replace(/[A-Z]/g, (letter) => letter.toLowerCase());

export function validTrigger(text: string) {
  return text.length > 0 && graphemes(text).length <= triggerLimit && !space.test(text);
}
export function validShortcut(shortcut: Shortcut) {
  return validTrigger(shortcut.trigger) && shortcut.replacement.length > 0 && graphemes(shortcut.replacement).length <= replacementLimit;
}

/** The shortcuts a keyboard shows: its own, and those made on a keyboard of its language that this list lacks. */
export function applicable(shortcuts: Shortcut[], keyboard: KeyboardProfile, profiles: KeyboardProfile[]): Shortcut[] {
  const known = new Set(profiles.map((profile) => profile.id.toUpperCase()));
  return shortcuts.filter((shortcut) => validShortcut(shortcut) && (shortcut.keyboardID.toUpperCase() === keyboard.id.toUpperCase()
    || (shortcut.language === keyboard.language && !known.has(shortcut.keyboardID.toUpperCase()))));
}

export interface ShortcutMatch {
  shortcut: Shortcut;
  /** Committed characters (graphemes) before the caret to delete; the composition is cancelled. */
  deleteBefore: number;
  /** The replacement, with the space that followed the trigger. */
  insert: string;
}

/** The shortcut whose trigger is the last word of `before` + `preview`; one space after it still matches. */
export function match(before: string, preview: string, shortcuts: Shortcut[]): ShortcutMatch | null {
  if (!shortcuts.length) return null;
  const text = graphemes(before + preview);
  let end = text.length;
  let trailing = false;
  if (!preview && text[end - 1] === ' ') { end--; trailing = true; }
  let start = end;
  while (start > 0 && !space.test(text[start - 1])) start--;
  if (start === end) return null;
  const token = text.slice(start, end).join('');
  const shortcut = shortcuts.find((item) => item.trigger === token) ?? shortcuts.find((item) => fold(item.trigger) === fold(token));
  if (!shortcut) return null;
  const committed = text.length - start - graphemes(preview).length;
  if (committed < 0) return null;
  return { shortcut, deleteBefore: committed, insert: shortcut.replacement + (trailing ? ' ' : '') };
}

/** Repair a list from storage or a host. */
export function normalizeShortcuts(value: unknown): Shortcut[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => item && typeof item === 'object').map((item) => ({
    id: String(item.id ?? ''), keyboardID: String(item.keyboardID ?? ''),
    language: (item.language === 'en' || item.language === 'zh' ? item.language : 'vi') as KeyboardLanguage,
    trigger: String(item.trigger ?? ''), replacement: String(item.replacement ?? '')
  })).filter((item) => item.id && item.keyboardID && validShortcut(item));
}

/** The signed-in session, kept in the keyboard state (natively: private storage, never the keyboard's). */
export interface Account {
  userID: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  /** Seconds since 1970 when the access token expires. */
  expiresAt: number;
}
export function normalizeAccount(value: unknown): Account | null {
  const item = value as Partial<Account> | null;
  if (!item || typeof item !== 'object' || !item.refreshToken || !item.userID) return null;
  return { userID: String(item.userID), email: String(item.email ?? ''), accessToken: String(item.accessToken ?? ''),
    refreshToken: String(item.refreshToken), expiresAt: Number(item.expiresAt) || 0 };
}
