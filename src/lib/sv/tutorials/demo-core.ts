// Scripted typing for tutorial demos. Each demo runs its own private instance of the
// shared Swift core, configured with one keyboard, so the keys, labels and output it
// shows are exactly what that keyboard does. Nothing here decides how anything is typed:
// a step names the label to look for, and the core says which key carries it.
import { SieuvietCore, TouchAction, type CoreKey, type CoreState, type DocumentOperation } from '../core/bridge';

export interface DemoKeyboard {
  /** A Chinese keyboard; Vietnamese otherwise. */
  chinese?: boolean;
  inputType: string;
  inputMode: string;
  outputType: string;
  adaptivePunctuation?: boolean;
  arrangement?: string;
}
/** One step: press the key labelled with one of `pick`, or the space bar, or a literal mark. */
export type DemoStep = { pick: string[] } | { space: true } | { literal: string };

const demoID = '5E1F7A11-0000-4000-8000-00000000DE30';
let bytes: Promise<ArrayBuffer> | null = null;

/** The core's bytes, fetched once and shared by every demo on the page. */
export function coreBytes(url: string) {
  bytes ??= fetch(url).then((response) => {
    if (!response.ok) throw new Error(`${response.status}`);
    return response.arrayBuffer();
  });
  return bytes;
}

export class DemoSession {
  text = '';
  marked = '';
  private core: SieuvietCore;
  private constructor(core: SieuvietCore) { this.core = core; }

  static async create(source: BufferSource | ArrayBuffer, keyboard: DemoKeyboard) {
    const session = new DemoSession(await SieuvietCore.instantiate(source));
    session.configure(keyboard);
    return session;
  }
  configure(keyboard: DemoKeyboard) {
    this.core.configure([{ id: demoID, name: 'demo', language: keyboard.chinese ? 'zh' : 'vi', inputType: keyboard.inputType, outputType: keyboard.outputType,
      inputMode: keyboard.inputMode, suggestionsEnabled: false, adaptivePunctuation: keyboard.adaptivePunctuation !== false,
      arrangement: keyboard.arrangement }], demoID, 'en', 0.2);
    this.reset();
  }
  reset() {
    this.core.touch(TouchAction.finish);
    this.text = '';
    this.marked = '';
  }
  state(): CoreState { return this.core.state(); }

  /** The key a step would press now, or null when no key carries its label. */
  target(step: DemoStep): CoreKey | 'space' | null {
    if ('space' in step) return 'space';
    if ('literal' in step) return null;
    const keys = this.state().rows.flat().filter((key) => key.code !== 56);
    for (const title of step.pick) {
      const key = keys.find((entry) => entry.title === title);
      if (key) return key;
    }
    return null;
  }
  /** Press the step's key. Returns false when this keyboard has no such key. */
  press(step: DemoStep) {
    this.core.document({ identifier: 'demo', before: this.text + this.marked, after: '', selected: '',
      marked: [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(this.marked)].length });
    let operations: DocumentOperation[];
    if ('space' in step) operations = this.core.touch(TouchAction.space);
    else if ('literal' in step) operations = this.core.touch(TouchAction.literal, 0, step.literal);
    else {
      const key = this.target(step);
      if (!key || key === 'space') return false;
      operations = this.core.touch(TouchAction.key, 0, key.position);
    }
    for (const operation of operations) {
      switch (operation.kind) {
        case 'mark': this.marked = operation.text; break;
        case 'unmark': this.text += this.marked; this.marked = ''; break;
        case 'insert': this.text = this.text + operation.text; break;
        case 'deleteBackward': this.text = [...this.text].slice(0, -1).join(''); break;
        case 'moveCaret': break;
      }
    }
    return true;
  }
}
