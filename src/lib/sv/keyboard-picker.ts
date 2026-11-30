// The keyboard picker of computers: a double left-Shift tap lists every keyboard, and a key
// picks one, even outside the Shift shuffle range. The same rules as the Mac's KeyboardPicker.

/** Two Shift taps whose releases are closer than this, with no other key between, are a double tap. */
export const doubleShiftSeconds = 0.5;
/** Keys shown beside the entries, in list order. Longer lists are picked with the arrows. */
export const pickerKeys = [...'1234567890abcdefghijklmnopqrstuvwxyz'];

export interface PickerEntry { id: string; key: string | null; name: string; inBound: boolean }
export type PickerAction = { kind: 'none' } | { kind: 'choose'; id: string } | { kind: 'close' } | { kind: 'passThrough' };

export class KeyboardPicker {
  highlighted: number;
  constructor(readonly entries: PickerEntry[], current: string) {
    this.highlighted = Math.max(0, entries.findIndex((entry) => entry.id === current));
  }
  /** A key pressed while the list is open (a KeyboardEvent's `key`). */
  press(key: string): PickerAction {
    const count = this.entries.length || 1;
    switch (key) {
      case 'Escape': return { kind: 'close' };
      case 'ArrowUp': this.highlighted = (this.highlighted - 1 + count) % count; return { kind: 'none' };
      case 'ArrowDown': this.highlighted = (this.highlighted + 1) % count; return { kind: 'none' };
      case 'Enter': {
        const entry = this.entries[this.highlighted];
        return entry ? { kind: 'choose', id: entry.id } : { kind: 'close' };
      }
    }
    const entry = this.entries.find((item) => item.key === key.toLowerCase());
    return entry ? { kind: 'choose', id: entry.id } : { kind: 'passThrough' };
  }
}
