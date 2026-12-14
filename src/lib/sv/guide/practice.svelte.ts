// The keyboard the guides are practiced on: one siêw việt keyboard in its own copy of the shared core,
// so an exercise never depends on, or changes, the reader's own keyboard list.
import type { TextBoxController } from '@legitminh/keyflow';
import { CoreStore } from '../core/core.svelte';
import type { TouchAction } from '../core/bridge';
import { CoreInputMethod, keyPosition } from '../input-method';
import { defaultSwitchKey } from '../switch-key';

const id = '5E1F7A11-0000-4000-8000-0000000000E1';
const storageKey = 'sieuviet.site:practice-own-keyboard';

class Practice {
  readonly core = new CoreStore();
  readonly method = new CoreInputMethod(() => {}, undefined, undefined, undefined, this.core);
  /** Type with the reader's own keyboard (Telex, VNI, paste) instead of the siêw việt keys. */
  own = $state(false);
  readonly touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

  constructor() {
    try { this.own = localStorage.getItem(storageKey) === '1'; } catch { /* keep the default */ }
  }
  setOwn(own: boolean) {
    this.own = own;
    try { localStorage.setItem(storageKey, own ? '1' : '0'); } catch { /* this visit only */ }
  }
  /** Loads the core on the first exercise and sets up its one keyboard. */
  async start() {
    if (!await this.core.load()) return;
    this.core.configure({
      profiles: [{ id, name: 'siêw việt', language: 'vi', inputType: 'ascii+', inputMode: 'sieuviet', outputType: 'sieuviet', arrangement: 'ortholinear',
        showVirtualKeyboard: true, suggestionsEnabled: false, adaptivePunctuation: true }],
      activeID: id, interfaceLanguage: 'vi', shiftTapSeconds: 0.2, shiftShuffleRange: 0, switchKey: defaultSwitchKey
    });
  }
  send(editor: TextBoxController | undefined, action: TouchAction, argument = 0, text = '') {
    editor?.edit((composition) => this.method.touch(composition, action, argument, text));
  }
}
export const practice = new Practice();

/** The physical keys held down, by position, to light their on-screen keys. Call from a component. */
export function heldKeys() {
  let held = $state(new Set<string>());
  const change = (down: boolean) => (event: KeyboardEvent) => {
    const next = new Set(held), position = keyPosition(event.code, event.key);
    if (down) next.add(position); else next.delete(position);
    held = next;
  };
  $effect(() => {
    const down = change(true), up = change(false), clear = () => { held = new Set(); };
    addEventListener('keydown', down, true);
    addEventListener('keyup', up, true);
    addEventListener('blur', clear);
    return () => { removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); removeEventListener('blur', clear); };
  });
  return { get keys() { return held; } };
}
