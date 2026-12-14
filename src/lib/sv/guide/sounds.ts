// A word as the four choices of siêw việt input, read from its quốc ngữ spelling.
import { readQuocNgu, toSieuviet } from '../../orthography/orthography';

const tones = ['ngang', 'sắc', 'huyền', 'hỏi', 'ngã', 'nặng'];

/** của → c, uô, ∅, hỏi. The tone is named in quốc ngữ. */
export function sounds(word: string): string[] | null {
  const syllable = readQuocNgu(word);
  return syllable && [syllable.initial || '∅', (syllable.onglide ? 'w' : '') + syllable.vowel, syllable.final || '∅', tones[syllable.tone]];
}
const words = (text: string) => text.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? [];
/** How many words of `target` (quốc ngữ) the end of `typed` (siêw việt) has right, or 0 when its last word fits nowhere. */
export function progress(typed: string, target: string) {
  const want = words(toSieuviet(target)), have = words(typed);
  for (let count = Math.min(want.length, have.length); count > 0; count--)
    if (want.slice(0, count).every((word, index) => word === have[have.length - count + index])) return { done: count, total: want.length };
  return { done: 0, total: want.length };
}
/** How many words of a quốc ngữ text siêw việt spells differently. */
export function changedWords(text: string) {
  const all = words(text);
  return { total: all.length, changed: all.filter((word) => toSieuviet(word) !== word).length };
}
