// Shortcut word matching, as TextShortcuts in vietmoi does it for the native keyboards.
import assert from 'node:assert/strict';
import { applicable, match, normalizeShortcuts, validTrigger } from '../src/lib/sv/shortcuts.ts';

const vi = { id: 'AAAAAAAA-0000-4000-8000-000000000001', language: 'vi' };
const en = { id: 'AAAAAAAA-0000-4000-8000-000000000002', language: 'en' };
const profiles = [vi, en];
const make = (trigger, replacement, keyboard, language) => ({ id: trigger, keyboardID: keyboard, language, trigger, replacement });
const all = [make('brb', 'be right back', en.id, 'en'), make('vn', 'Việt Nam', vi.id.toLowerCase(), 'vi'),
  make('hn', 'Hà Nội', 'FFFFFFFF-0000-4000-8000-000000000009', 'vi'), make('nh', '你好', en.id, 'en')];

assert.deepEqual(applicable(all, en, profiles).map((item) => item.trigger), ['brb', 'nh']);
assert.deepEqual(applicable(all, vi, profiles).map((item) => item.trigger), ['vn', 'hn'], 'other devices fall back to language');
const english = applicable(all, en, profiles);
assert.deepEqual(match('see you, brb', '', english), { shortcut: all[0], deleteBefore: 3, insert: 'be right back' });
assert.equal(match('BRB', '', english)?.insert, 'be right back');
assert.equal(match('abrb', '', english), null);
assert.equal(match('brb  ', '', english), null);
assert.equal(match('nh', '', english)?.insert, '你好', 'any keyboard writes the replacement');
const vietnamese = applicable(all, vi, profiles);
assert.deepEqual(match('đi vn ', '', vietnamese), { shortcut: all[1], deleteBefore: 3, insert: 'Việt Nam ' });
assert.equal(match('đi v', 'n', vietnamese)?.deleteBefore, 1, 'the composition is cancelled, not deleted');
assert.equal(match('', 'vn', vietnamese)?.deleteBefore, 0);
assert.ok(validTrigger('brb') && !validTrigger('a b') && !validTrigger('') && !validTrigger('a'.repeat(33)));
assert.deepEqual(normalizeShortcuts([...all, { id: 'x' }, null, 'no']), all);
console.log('shortcut tests passed');
