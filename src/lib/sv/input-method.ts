// The testing ground's input method: every physical key and on-screen touch goes to
// the shared Swift core (the iOS MobileInputSession, compiled to WebAssembly), which
// returns the edits to make. Nothing here decides how anything is typed.
import type { KeyInput, TextComposition, TextInputMethod } from '@legitminh/keyflow';
import { TouchAction, KeyFlags, SwitchResult, type DocumentOperation, type DocumentSnapshot } from './core/bridge';
import { core as pageCore, type CoreStore } from './core/core.svelte';
import { doubleShiftSeconds } from './keyboard-picker';
import { defaultSwitchKey, isModifierCode, otherModifiersHeld, switchKeyCodes } from './switch-key';

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const context = 4096;

/** The US-layout position of a physical key, as the core's layout tables name it. */
export function keyPosition(code: string | undefined, key: string): string {
  if (!code) return key.length === 1 ? key.toLowerCase() : key;
  if (code.startsWith('Key')) return code.slice(3).toLowerCase();
  if (code.startsWith('Digit')) return code.slice(5);
  const named: Record<string, string> = { Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Quote: "'", BracketLeft: '[',
    BracketRight: ']', Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`', Space: 'Space', NumpadEnter: 'Enter' };
  return named[code] ?? code;
}

function cut(value: string, start: number, end: number) {
  // Never split a surrogate pair at the edge of the context window.
  if (start > 0 && /[\uDC00-\uDFFF]/.test(value[start] ?? '')) start++;
  if (end < value.length && /[\uD800-\uDBFF]/.test(value[end - 1] ?? '')) end--;
  return value.slice(start, end);
}
function snapshot(composition: TextComposition): DocumentSnapshot {
  const { value, selectionStart: start, selectionEnd: end, marked } = composition;
  return {
    identifier: 'try',
    before: cut(value, Math.max(0, start - context), start),
    after: cut(value, end, Math.min(value.length, end + context)),
    selected: value.slice(start, end),
    marked: marked ? [...graphemes.segment(value.slice(marked.start, marked.end))].length : 0
  };
}
function apply(composition: TextComposition, operations: DocumentOperation[]) {
  for (const operation of operations) {
    switch (operation.kind) {
      case 'mark': composition.setMarked(operation.text); break;
      case 'unmark': composition.finish(); break;
      case 'insert': composition.insert(operation.text); break;
      case 'deleteBackward': composition.deleteBackward(); break;
      case 'moveCaret': composition.moveCaret(operation.steps); break;
    }
  }
}

export class CoreInputMethod implements TextInputMethod {
  private consumed = new Set<string>();
  /** Physical keys down, by code, so key ups a browser never sends (keys released under ⌘ on a Mac) still reach the core. */
  private held = new Set<string>();
  /** The last switch: when it happened, and the keyboard it left. A quick second one returns there and lists every keyboard. */
  private lastSwitch: { at: number; from: string } | null = null;

  /** `onkeyboard` follows a switch: the core moved to another keyboard in the list.
   * `onpicker` follows a double switch (when `pickerEnabled`): return to `from` and list every keyboard.
   * `switchKey` is the configured switch key's spec (see switch-key.ts).
   * `core` is the core that types: the page's own, or a guide's (see guide/practice.svelte.ts). */
  constructor(private onkeyboard: (id: string) => void, private onpicker?: (from: string) => void,
    private pickerEnabled: () => boolean = () => false, private switchKey: () => string = () => defaultSwitchKey,
    private core: CoreStore = pageCore) {}

  private after() {
    this.core.refresh();
    const state = this.core.state;
    if (state) this.onkeyboard(state.keyboard);
    this.core.pump();
  }

  /** One key down or up for the switch key detector; returns the core's answer. */
  private observe(code: string, down: boolean, flags: { shiftKey?: boolean; ctrlKey?: boolean; altKey?: boolean; metaKey?: boolean },
    composition: TextComposition, seconds = performance.now() / 1000) {
    const instance = this.core.instance!;
    if (down) this.held.add(code); else this.held.delete(code);
    const before = this.core.state?.keyboard;
    instance.document(snapshot(composition));
    const { result, operations } = instance.observe(code, down, otherModifiersHeld(this.switchKey(), flags), seconds);
    apply(composition, operations);
    if (result === SwitchResult.switched) {
      const last = this.lastSwitch;
      const double = !!last && this.pickerEnabled() && !!this.onpicker && seconds - last.at >= 0 && seconds - last.at < doubleShiftSeconds;
      this.lastSwitch = double || !before ? null : { at: seconds, from: before };
      this.after();
      if (double) this.onpicker!(last!.from);
    } else if (down && !switchKeyCodes(this.switchKey()).includes(code)) {
      // Any other key between two switches makes them two separate switches.
      this.lastSwitch = null;
    }
    return result;
  }

  /** A key the page sees only through its native host (Fn on macOS). */
  native(code: string, down: boolean, composition: TextComposition) {
    if (!this.core.instance) return;
    this.observe(code, down, {}, composition);
  }

  key(type: 'keydown' | 'keyup', input: KeyInput, composition: TextComposition): boolean {
    const instance = this.core.instance;
    if (!instance) return false;
    const id = input.code || input.key;
    const position = keyPosition(input.code, input.key);
    const command = !!(input.ctrlKey || input.metaKey || input.altKey);
    const down = type === 'keydown';
    const code = input.code ?? '';
    if (input.source !== 'virtual' && code) {
      if (code === 'CapsLock') {
        // Browsers on macOS report Caps Lock down only when it turns on and up only when it turns off: each is a whole press.
        const pressed = this.observe(code, true, input, composition);
        const released = this.observe(code, false, input, composition);
        if (pressed !== SwitchResult.none || released !== SwitchResult.none) return true;
      } else {
        const result = this.observe(code, down, input, composition);
        // A modifier's release that switched passes through; a key down that switched, and its repeats and release, are swallowed.
        if (result === SwitchResult.swallow || (result === SwitchResult.switched && down)) {
          if (down) this.consumed.add(id); else this.consumed.delete(id);
          return true;
        }
        // macOS sends no key up for keys released while ⌘ is held: release them with ⌘.
        if (!down && (code === 'MetaLeft' || code === 'MetaRight')) {
          for (const other of [...this.held]) if (!isModifierCode(other) && other !== 'CapsLock') {
            this.observe(other, false, input, composition);
            this.consumed.delete(other);
          }
        }
      }
    }
    if (['Shift', 'Control', 'Meta', 'Alt', 'Fn', 'CapsLock', 'AltGraph', 'OS'].includes(input.key)) return false;
    if (!down) return this.consumed.delete(id);
    if (input.source === 'virtual') return false;
    const event = input as KeyInput & { getModifierState?: (key: string) => boolean };
    // Caps Lock inside the switch key only switches keyboards; it never turns on capitals here.
    const caps = !switchKeyCodes(this.switchKey()).includes('CapsLock') && !!event.getModifierState?.('CapsLock');
    const flags = (input.shiftKey ? KeyFlags.shift : 0) | (caps ? KeyFlags.capsLock : 0) |
      (command ? KeyFlags.command : 0) | (input.repeat ? KeyFlags.repeat : 0);
    instance.document(snapshot(composition));
    const { handled, operations } = instance.key(position, input.key.length === 1 || [...input.key].length === 1 ? input.key : '', flags);
    apply(composition, operations);
    this.after();
    if (handled) this.consumed.add(id);
    return handled;
  }

  /** An on-screen keyboard action (see TouchAction), applied to the textbox. */
  touch(composition: TextComposition, action: TouchAction, argument = 0, text = '') {
    const instance = this.core.instance;
    if (!instance) return;
    instance.document(snapshot(composition));
    apply(composition, instance.touch(action, argument, text));
    this.after();
  }

  /** Choose a shortcut word: cancel the composition, delete the trigger's committed part, type the replacement. */
  replace(composition: TextComposition, deleteBefore: number, text: string) {
    const instance = this.core.instance;
    if (!instance) return;
    instance.document(snapshot(composition));
    apply(composition, instance.touch(TouchAction.cancel));
    composition.cancel();
    for (let index = 0; index < deleteBefore; index++) composition.deleteBackward();
    composition.insert(text);
    instance.document(snapshot(composition));
    instance.touch(TouchAction.documentChanged);
    this.after();
  }

  /** The textbox ended the composition itself (caret moved, exit, blur): keep the text as shown. */
  reset() {
    const instance = this.core.instance;
    if (!instance) return;
    // The textbox already kept the marked text; the session only needs to forget it.
    instance.touch(TouchAction.finish);
    instance.touch(TouchAction.cancelHolds);
    this.held.clear();
    this.after();
  }
}
