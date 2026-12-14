// The shared Swift core (vietmoi Sources/Core and the iOS MobileInputSession),
// compiled to WebAssembly by vietmoi scripts/build-wasm.py. This module only moves
// bytes: every typing decision is made inside the Wasm module.

export type DocumentOperation =
  | { kind: 'mark'; text: string }
  | { kind: 'unmark' }
  | { kind: 'insert'; text: string }
  | { kind: 'deleteBackward' }
  | { kind: 'moveCaret'; steps: number };

export interface CoreKey {
  position: string; code: number;
  /** What the key types now; null when it cannot be typed. */
  title: string | null;
  /** A key that cannot be typed now but keeps its label, drawn faded (Shuangpin finals that cannot follow the initial). */
  faded?: string;
}
export interface CoreState {
  /** The keyboard the session types with (the switch key or the globe moves it). */
  keyboard: string;
  language: 'vi' | 'en' | 'zh';
  input: string;
  /** How the keys are arranged: aligned columns (the default) or staggered (Apple's Telex layout on touch). */
  arrangement: 'ortholinear' | 'staggered';
  /** What Space chooses now: "quốc" after c + uô + c with quốc ngữ output; "" when nothing. */
  spaceChoice: string;
  ascii: boolean;
  pending: boolean;
  preview: string;
  phase: number;
  suggestionsEnabled: boolean;
  suggestions: string[];
  /** 1–9 pick the shown suggestions now (a computer keyboard on English or Vietnamese ASCII+). */
  numberPicks?: boolean;
  /** A "-" is held: the next key types itself ("-2" → 2, "--" → -). */
  escaping?: boolean;
  uppercase: boolean;
  capsLock: boolean;
  /** 0 letters, 1 the 123 layer, 2 the staggered layout's #+= layer. */
  page: number;
  /** The letter layer's comma and period for this keyboard (，。 for Chinese). */
  marks: [string, string];
  /** What the touch keyboard's comma and bracket keys type now (Shift: . { }). */
  touchText: { comma: string; bracketLeft: string; bracketRight: string };
  /** The 123 layer: three rows of ten, then the keys after the 123 key. */
  symbolRows: string[];
  symbolBottom: string[];
  /** The staggered touch layout (StaggeredTouchLayout): letter row insets and key widths in letter-key units,
   *  and Apple's 123 and #+= layers (each third row sits between the layer key and ⌫). */
  staggered: {
    rowInsets: number[];
    units: Record<'shift' | 'backspace' | 'numbers' | 'symbols' | 'letters' | 'globe' | 'space' | 'enter', number>;
    sideGap: number;
    numberRows: string[];
    symbolRows: string[];
  };
  /** The short name of the keyboard the globe moves to (ABC, VIỆT, 中). */
  nextKeyboard: string;
  /** The touch keyboard's letter rows (VNI adds the digit row). */
  rows: CoreKey[][];
  /** The computer guide: character keys only, ; after l (VNI adds the digit row). */
  guide: CoreKey[][];
  /** Each guide row's offset in key units: all 0 when ortholinear (q, a and z share a column), like a physical keyboard when staggered. */
  guideOffsets: number[];
  chineseDictionary: boolean;
  englishWords: boolean;
}
export interface DocumentSnapshot { before: string; after: string; selected: string; marked: number; identifier: string }
export interface CoreProfile {
  id: string; name: string; language: string; inputType: string; outputType: string; suggestionsEnabled: boolean; inputMode?: string;
  adaptivePunctuation?: boolean;
  arrangement?: string;
}

export const TouchAction = {
  key: 0, backspace: 1, space: 2, newline: 3, literal: 4, suggestion: 5, shiftDown: 6, shiftUp: 7, shiftCancel: 8,
  pageDown: 9, pageUp: 10, cursorStart: 11, cursorMove: 12, cursorLines: 13, cursorEnd: 14, finish: 15, cancel: 16,
  documentChanged: 17, cancelHolds: 18, nextKeyboard: 19, shiftedKey: 20, arrow: 21, arrowLines: 22
} as const;
/** The touch keys whose text depends on Shift (see TouchKeyboardLayout.text). */
export type ShiftedKey = 'comma' | 'bracketLeft' | 'bracketRight';
/** What the switch key detector says about a physical key event. */
export const SwitchResult = { none: 0, switched: 1, swallow: 2 } as const;
export type TouchAction = typeof TouchAction[keyof typeof TouchAction];
export const KeyFlags = { shift: 1, capsLock: 2, command: 4, repeat: 8 } as const;

interface Exports {
  memory: WebAssembly.Memory;
  _initialize(): void;
  sv_input(capacity: number): number;
  sv_output(): number;
  sv_configure(length: number): void;
  sv_document(length: number): void;
  sv_key(length: number, flags: number): number;
  sv_observe(length: number, down: number, otherModifiers: number, seconds: number): number;
  sv_switch_key_spec(length: number): number;
  sv_touch(action: number, argument: number, seconds: number, length: number): number;
  sv_state(): number;
  sv_changed(): number;
  sv_idle(): number;
  sv_load(kind: number, length: number): void;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** The five WASI calls the Embedded Swift runtime imports: output for traps, and randomness. */
function wasi(memory: () => WebAssembly.Memory) {
  const EBADF = 8;
  let line = '';
  return {
    fd_write(fd: number, iovs: number, count: number, written: number) {
      const view = new DataView(memory().buffer);
      let total = 0;
      for (let i = 0; i < count; i++) {
        const pointer = view.getUint32(iovs + i * 8, true), length = view.getUint32(iovs + i * 8 + 4, true);
        line += decoder.decode(new Uint8Array(memory().buffer, pointer, length));
        total += length;
      }
      const lines = line.split('\n');
      line = lines.pop() ?? '';
      for (const text of lines) (fd === 2 ? console.error : console.log)('[sieuviet core]', text);
      view.setUint32(written, total, true);
      return 0;
    },
    random_get(pointer: number, length: number) {
      crypto.getRandomValues(new Uint8Array(memory().buffer, pointer, length));
      return 0;
    },
    fd_close: () => EBADF,
    fd_fdstat_get: () => EBADF,
    fd_seek: () => EBADF
  };
}

export class SieuvietCore {
  private readonly wasm: Exports;
  private constructor(wasm: Exports) { this.wasm = wasm; }

  static async instantiate(source: Response | Promise<Response> | BufferSource): Promise<SieuvietCore> {
    let exports: Exports | undefined;
    const imports = { wasi_snapshot_preview1: wasi(() => exports!.memory) };
    const resolved = source instanceof Promise ? await source : source;
    const { instance } = resolved instanceof Response
      ? await (typeof WebAssembly.instantiateStreaming === 'function' && resolved.headers.get('content-type')?.includes('wasm')
        ? WebAssembly.instantiateStreaming(resolved, imports)
        : WebAssembly.instantiate(await resolved.arrayBuffer(), imports))
      : await WebAssembly.instantiate(resolved as BufferSource, imports);
    exports = instance.exports as unknown as Exports;
    exports._initialize();
    return new SieuvietCore(exports);
  }

  private write(text: string): number {
    // UTF-8 is at most 3 bytes per UTF-16 unit.
    const pointer = this.wasm.sv_input(text.length * 3 + 1);
    return encoder.encodeInto(text, new Uint8Array(this.wasm.memory.buffer, pointer, text.length * 3 + 1)).written;
  }
  private read(length: number): string {
    return decoder.decode(new Uint8Array(this.wasm.memory.buffer, this.wasm.sv_output(), length));
  }
  private operations(length: number): DocumentOperation[] {
    if (!length) return [];
    const result: DocumentOperation[] = [];
    for (const record of this.read(length).split('\0')) {
      if (!record) continue;
      const body = record.slice(1);
      switch (record[0]) {
        case 'M': result.push({ kind: 'mark', text: body }); break;
        case 'U': result.push({ kind: 'unmark' }); break;
        case 'I': result.push({ kind: 'insert', text: body }); break;
        case 'D': result.push({ kind: 'deleteBackward' }); break;
        case 'C': result.push({ kind: 'moveCaret', steps: Number(body) }); break;
      }
    }
    return result;
  }

  /** The keyboard list, the selected keyboard, the switch key's tap limit, the switch range and the switch key. */
  configure(profiles: CoreProfile[], activeID: string, interfaceLanguage: string, shiftTapSeconds: number,
            shiftShuffleRange = 0, switchKey = 'ShiftLeft') {
    const clean = (value: string) => value.replace(/[\t\n\0]/g, ' ');
    const lines = [[activeID, interfaceLanguage, String(shiftTapSeconds), String(shiftShuffleRange), clean(switchKey)].join('\t'),
      ...profiles.map((profile) => [profile.id, profile.language, profile.inputType, profile.outputType, profile.inputMode ?? 'sieuviet',
        profile.suggestionsEnabled ? '1' : '0', clean(profile.name), profile.adaptivePunctuation === false ? '0' : '1',
        profile.arrangement === 'staggered' ? 'staggered' : 'ortholinear'].join('\t'))];
    this.wasm.sv_configure(this.write(lines.join('\n')));
  }
  /** The textbox around the caret, before each event. */
  document(snapshot: DocumentSnapshot) {
    const clean = (value: string) => value.replaceAll('\0', '');
    this.wasm.sv_document(this.write([snapshot.identifier, clean(snapshot.before), clean(snapshot.after), clean(snapshot.selected),
      String(snapshot.marked)].join('\0')));
  }
  /** A physical key down. Returns whether the core handled it, and the document edits to apply. */
  key(position: string, text: string, flags: number): { handled: boolean; operations: DocumentOperation[] } {
    const result = this.wasm.sv_key(this.write(`${position}\0${text}`), flags);
    return { handled: (result & 1) === 1, operations: this.operations(result >> 1) };
  }
  /** Every physical key down and up (a KeyboardEvent `code`, or "Fn" from a native host), for the switch key.
   *  `otherModifiers`: a modifier outside the switch key is held. */
  observe(code: string, down: boolean, otherModifiers: boolean, seconds: number) {
    const result = this.wasm.sv_observe(this.write(code), +down, +otherModifiers, seconds);
    return { result: (result & 3) as typeof SwitchResult[keyof typeof SwitchResult], operations: this.operations(result >> 2) };
  }
  /** The canonical spec of a switch key, or '' when the core does not accept it. */
  switchKeySpec(spec: string) { return this.read(this.wasm.sv_switch_key_spec(this.write(spec))); }
  touch(action: TouchAction, argument = 0, text = '', seconds = performance.now() / 1000): DocumentOperation[] {
    return this.operations(this.wasm.sv_touch(action, argument, seconds, text ? this.write(text) : 0));
  }
  state(): CoreState { return JSON.parse(this.read(this.wasm.sv_state())); }
  get changed() { return this.wasm.sv_changed() === 1; }
  /** Runs one queued completion job; returns whether more remain. */
  idle() { return this.wasm.sv_idle() === 1; }
  /** Hand a downloaded dictionary to the core: Chinese pinyin table or English word list. */
  /** Dictionaries: 0 Simplified Chinese, 1 English words, 2 Traditional Chinese. */
  load(kind: 'zh' | 'zh-Hant' | 'en', text: string) { this.wasm.sv_load(kind === 'zh' ? 0 : kind === 'zh-Hant' ? 2 : 1, this.write(text)); }
}
