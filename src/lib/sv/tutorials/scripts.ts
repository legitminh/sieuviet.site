// The words the typing demos type. Each choice lists the labels to look for, in
// order: ASCII+ shows tone marks, the 4×8 grid spells tones out, and quốc ngữ input
// shows standard spellings ("yê" where siêo việt input shows "iê"). The core decides
// which key carries the label; tests/tutorial-scripts.test.mjs checks every keyboard.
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

/** "xin chào việt nam": four syllables through every phase. */
export const greeting = (inputMode: string): DemoStep[] => typed[inputMode] ? keys(typed[inputMode].greeting) : roundGreeting;
const roundGreeting: DemoStep[] = [
  ...syllable(['x'], ['i'], ['n'], 'ngang'),
  ...syllable(['ch'], ['a'], ['o'], 'huyền'),
  ...syllable(['v'], ['iê', 'yê'], ['t'], 'nặng'),
  ...syllable(['n'], ['a'], ['m'], 'ngang')
];
/** "quốc": siêo việt input starts it with k, quốc ngữ input with q. */
export const quoc = (inputMode: string): DemoStep[] => typed[inputMode] ? keys(typed[inputMode].quoc) :
  syllable(inputMode === 'quốc ngữ' ? ['q', 'k'] : ['k', 'q'], ['uô'], ['c'], 'sắc');
/** "mệt quá!": a mark right after a syllable, for adaptive punctuation. */
export const tired = (inputMode: string): DemoStep[] => typed[inputMode] ? [...keys(typed[inputMode].tired), { literal: '!' }] : [
  ...syllable(['m'], ['ê'], ['t'], 'nặng'),
  ...syllable(inputMode === 'quốc ngữ' ? ['q', 'k'] : ['k', 'q'], ['wa', 'ua', 'oa'], none, 'sắc'),
  { literal: '!' }
];
