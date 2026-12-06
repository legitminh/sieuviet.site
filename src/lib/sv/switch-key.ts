// The computer switch key: the key, or key combination, that moves to the next keyboard.
// Stored as W3C KeyboardEvent.code names joined by "+" ("ShiftLeft", "ControlLeft+AltLeft+Space"),
// in the same canonical order as vietmoi's SwitchKey (Sources/Core/SwitchKey.swift), whose
// usageByCode this table mirrors. The core does the detection; this file only names and orders keys.

export const defaultSwitchKey = 'ShiftLeft';
/** Fn has no HID page-7 usage; Apple's vendor usage folded into one number, as in the core. */
const fnUsage = 0xff03;

export const usageByCode: Record<string, number> = (() => {
  const table: Record<string, number> = {
    Enter: 0x28, Escape: 0x29, Backspace: 0x2a, Tab: 0x2b, Space: 0x2c, Minus: 0x2d,
    Equal: 0x2e, BracketLeft: 0x2f, BracketRight: 0x30, Backslash: 0x31, Semicolon: 0x33,
    Quote: 0x34, Backquote: 0x35, Comma: 0x36, Period: 0x37, Slash: 0x38, CapsLock: 0x39,
    PrintScreen: 0x46, ScrollLock: 0x47, Pause: 0x48, Insert: 0x49, Home: 0x4a, PageUp: 0x4b,
    Delete: 0x4c, End: 0x4d, PageDown: 0x4e, ArrowRight: 0x4f, ArrowLeft: 0x50,
    ArrowDown: 0x51, ArrowUp: 0x52, IntlBackslash: 0x64, ContextMenu: 0x65,
    Lang1: 0x90, Lang2: 0x91,
    ControlLeft: 0xe0, ShiftLeft: 0xe1, AltLeft: 0xe2, MetaLeft: 0xe3,
    ControlRight: 0xe4, ShiftRight: 0xe5, AltRight: 0xe6, MetaRight: 0xe7, Fn: fnUsage
  };
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach((letter, index) => { table[`Key${letter}`] = 0x04 + index; });
  for (let digit = 1; digit <= 9; digit++) table[`Digit${digit}`] = 0x1e + digit - 1;
  table.Digit0 = 0x27;
  for (let n = 1; n <= 12; n++) table[`F${n}`] = 0x3a + n - 1;
  for (let n = 13; n <= 24; n++) table[`F${n}`] = 0x68 + n - 13;
  return table;
})();

/** Spec order: Control, Alt, Shift, Meta (left before right), Fn, then other keys by HID usage. */
const modifierOrder = ['ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'ShiftLeft', 'ShiftRight', 'MetaLeft', 'MetaRight', 'Fn'];
export const isModifierCode = (code: string) => modifierOrder.includes(code);

/** The canonical spec of a set of codes, or null when any code is unknown or the set is empty or over 6 keys. */
export function switchKeySpec(codes: Iterable<string>): string | null {
  const set = new Set(codes);
  if (!set.size || set.size > 6 || [...set].some((code) => !(code in usageByCode))) return null;
  const modifiers = modifierOrder.filter((code) => set.has(code));
  const others = [...set].filter((code) => !isModifierCode(code)).sort((a, b) => usageByCode[a] - usageByCode[b]);
  return [...modifiers, ...others].join('+');
}
/** A stored spec, canonical, or null when the core would not accept it. */
export const parseSwitchKey = (spec: unknown) => typeof spec === 'string' ? switchKeySpec(spec.split('+')) : null;
export const switchKeyCodes = (spec: string) => (parseSwitchKey(spec) ?? defaultSwitchKey).split('+');
/** Modifier-only keys switch on a short tap; others on the key down that completes the set. */
export const modifierOnly = (spec: string) => switchKeyCodes(spec).every(isModifierCode);

/** The modifier type of a code, for KeyboardEvent flags (shiftKey, ctrlKey, altKey, metaKey). */
const modifierFlag: Record<string, 'shiftKey' | 'ctrlKey' | 'altKey' | 'metaKey'> = {
  ShiftLeft: 'shiftKey', ShiftRight: 'shiftKey', ControlLeft: 'ctrlKey', ControlRight: 'ctrlKey',
  AltLeft: 'altKey', AltRight: 'altKey', MetaLeft: 'metaKey', MetaRight: 'metaKey'
};
/** Whether a modifier outside the switch key is held (a modifier type the switch key does not use at all). */
export function otherModifiersHeld(spec: string, event: { shiftKey?: boolean; ctrlKey?: boolean; altKey?: boolean; metaKey?: boolean }) {
  const used = new Set(switchKeyCodes(spec).map((code) => modifierFlag[code]).filter(Boolean));
  return (['shiftKey', 'ctrlKey', 'altKey', 'metaKey'] as const).some((flag) => !!event[flag] && !used.has(flag));
}

/** Macs name modifiers with their symbols; other computers with ctrl, alt and win. */
export const isMacLike = (platform: string) => platform === 'macos' || platform === 'ios' ||
  (platform === 'web' && typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));

const macNames: Record<string, string> = {
  ControlLeft: 'left ⌃ control', ControlRight: 'right ⌃ control', AltLeft: 'left ⌥ option', AltRight: 'right ⌥ option',
  ShiftLeft: 'left ⇧ shift', ShiftRight: 'right ⇧ shift', MetaLeft: 'left ⌘ command', MetaRight: 'right ⌘ command', Fn: 'fn',
  CapsLock: '⇪ caps lock', Enter: '↩ return', Backspace: '⌫ delete', Delete: '⌦ forward delete', Escape: 'esc', Tab: '⇥ tab'
};
const pcNames: Record<string, string> = {
  ControlLeft: 'left ctrl', ControlRight: 'right ctrl', AltLeft: 'left alt', AltRight: 'right alt',
  ShiftLeft: 'left shift', ShiftRight: 'right shift', MetaLeft: 'left win', MetaRight: 'right win', Fn: 'fn',
  CapsLock: 'caps lock', Enter: 'enter', Backspace: 'backspace', Delete: 'delete', Escape: 'esc', Tab: 'tab'
};
const shared: Record<string, string> = {
  Space: 'space', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'",
  Backquote: '`', Comma: ',', Period: '.', Slash: '/', IntlBackslash: '§', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑',
  ArrowDown: '↓', PageUp: 'page up', PageDown: 'page down', Home: 'home', End: 'end', Insert: 'insert', PrintScreen: 'print screen',
  ScrollLock: 'scroll lock', Pause: 'pause', ContextMenu: 'menu', Lang1: 'lang1', Lang2: 'lang2'
};
/** One key's name on this platform. */
export function keyName(code: string, mac: boolean) {
  const named = (mac ? macNames : pcNames)[code] ?? shared[code];
  if (named) return named;
  if (code.startsWith('Key')) return code.slice(3).toLowerCase();
  if (code.startsWith('Digit')) return code.slice(5);
  return code.toLowerCase();
}
/** A whole switch key, e.g. "left ⌃ control + left ⌥ option + space". */
export const switchKeyName = (spec: string, mac: boolean) => switchKeyCodes(spec).map((code) => keyName(code, mac)).join(' + ');

const macShort: Record<string, string> = { ControlLeft: '⌃', ControlRight: '⌃', AltLeft: '⌥', AltRight: '⌥', ShiftLeft: '⇧', ShiftRight: '⇧',
  MetaLeft: '⌘', MetaRight: '⌘', Fn: 'fn', CapsLock: '⇪', Space: '␣', Enter: '↩', Tab: '⇥', Backspace: '⌫', Escape: 'esc' };
const pcShort: Record<string, string> = { ControlLeft: 'ctrl', ControlRight: 'ctrl', AltLeft: 'alt', AltRight: 'alt', ShiftLeft: 'shift',
  ShiftRight: 'shift', MetaLeft: 'win', MetaRight: 'win', Fn: 'fn', CapsLock: 'caps', Space: 'space', Escape: 'esc' };
/** A compact label for a key cap in the tutorials ("⇧", "⌃⌥␣", "ctrl+space"). */
export function switchKeyShort(spec: string, mac: boolean) {
  const parts = switchKeyCodes(spec).map((code) => (mac ? macShort : pcShort)[code] ?? keyName(code, mac));
  return mac && parts.every((part) => [...part].length === 1) ? parts.join('') : parts.join('+');
}
