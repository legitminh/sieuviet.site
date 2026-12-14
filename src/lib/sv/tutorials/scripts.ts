// The words the typing demos type. Each choice lists the labels to look for, in
// order (siêw việt shows tone marks: ∅ for ngang, ´ ` ̉ ~ . for the others). The core
// decides which key carries the label; tests/tutorial-scripts.test.mjs checks every keyboard.
import type { DemoStep } from './demo-core';

const tone = {
  ngang: ['∅', 'ngang'], sắc: ['´', 'sắc'], huyền: ['`', 'huyền'], hỏi: ['̉', 'hỏi'], ngã: ['~', 'ngã'], nặng: ['.', 'nặng']
} as const;
const syllable = (initial: string[], vowel: string[], final: string[], mark: keyof typeof tone): DemoStep[] =>
  [{ pick: initial }, { pick: vowel }, { pick: final }, { pick: [...tone[mark]] }];
const none = ['∅'];

/** Telex/VNI demos press each written key, and Space between words. */
const keys = (text: string): DemoStep[] => [...text].map((key) => key === ' ' ? { space: true } : { pick: [key] });
const typed: Record<string, { greeting: string; quoc: string; tired: string }> = {
  telex: { greeting: 'xin chaof vieetj nam ', quoc: 'quoocs ', tired: 'meetj quas' },
  VNI: { greeting: 'xin chao2 vie65t nam ', quoc: 'quo61c ', tired: 'me65t qua1' }
};

/** "xin chào việt nam": four syllables through every phase (chào is ch · a · w, its /w/ offglide). */
export const greeting = (inputMode: string): DemoStep[] => typed[inputMode] ? keys(typed[inputMode].greeting) : roundGreeting;
/** "của" is c · uô · ∅ · hỏi, "xin chào" two syllables in one glide. */
export const cua: DemoStep[] = syllable(['c'], ['uô'], none, 'hỏi');
export const hello: DemoStep[] = [...syllable(['x'], ['i'], ['n'], 'ngang'), ...syllable(['ch'], ['a'], ['w'], 'huyền')];
/** Shuangpin zhong: zh is on v, then ong (with iong) on s. */
export const zhong: DemoStep[] = [{ pick: ['zh'] }, { pick: ['ong', 'ong iong', 'iong ong'] }];
const roundGreeting: DemoStep[] = [
  ...syllable(['x'], ['i'], ['n'], 'ngang'),
  ...syllable(['ch'], ['a'], ['w'], 'huyền'),
  ...syllable(['v'], ['iê'], ['t'], 'nặng'),
  ...syllable(['n'], ['a'], ['m'], 'ngang')
];
/** "quốc" is c · uô · c. Written in quốc ngữ, Space then chooses "quốc" (the tone keys would write cuốc);
 *  siêw việt writes the sounds: c · uô · c · sắc → cuốc. */
export const quoc = (inputMode: string, outputType = 'quốc ngữ'): DemoStep[] => typed[inputMode] ? keys(typed[inputMode].quoc) :
  [{ pick: ['c'] }, { pick: ['uô'] }, { pick: ['c'] }, outputType === 'quốc ngữ' ? { space: true } : { pick: [...tone.sắc] }];
/** "mệt quá!": a mark right after a syllable, for adaptive punctuation. quá is c · wa · ∅ · sắc. */
export const tired = (inputMode: string): DemoStep[] => typed[inputMode] ? [...keys(typed[inputMode].tired), { literal: '!' }] : [
  ...syllable(['m'], ['ê'], ['t'], 'nặng'),
  ...syllable(['c'], ['wa'], none, 'sắc'),
  { literal: '!' }
];
