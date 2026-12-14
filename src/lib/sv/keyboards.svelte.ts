// The managed keyboard list. The schema matches the native KeyboardProfiles store,
// so a native shell can hand its state to this UI and receive every change back.
import { t, ui, isLanguage, type Language } from './copy.svelte';
import { defaultSwitchKey, parseSwitchKey } from './switch-key';
import { browserPlatform, normalizeStyle, presetStyle, type KeyboardStyle, type StylePreset } from './keyboard-style';
import { normalizeAccount, normalizeShortcuts, type Account, type Shortcut } from './shortcuts';

export type KeyboardLanguage = 'vi' | 'en' | 'zh';
export type InputType = 'ascii+' | 'qwerty' | 'Pinyin' | 'Microsoft Shuangpin';
export type OutputType = 'sieuviet' | 'quốc ngữ' | 'literal' | 'Simplified Chinese' | 'Traditional Chinese';
/** How the keys are typed: siêw việt's sound choices, Telex or VNI. Vietnamese keyboards only.
 *  Stored quốc ngữ input (no longer offered) reads as siêw việt, as KeyboardProfile.normalize does. */
export type InputMode = 'sieuviet' | 'telex' | 'VNI';
/** How the keys are arranged: aligned columns (the default) or staggered like a regular keyboard
 *  (Apple's Telex layout on touch screens). Every keyboard has one. */
export type Arrangement = 'ortholinear' | 'staggered';
export const arrangements: Arrangement[] = ['ortholinear', 'staggered'];

export interface KeyboardProfile {
  id: string;
  name: string;
  language: KeyboardLanguage;
  inputType: InputType;
  inputMode: InputMode;
  outputType: OutputType;
  arrangement: Arrangement;
  showVirtualKeyboard: boolean;
  /** Completion suggestions for this keyboard; Tab or a tap accepts one, Space never does. */
  suggestionsEnabled: boolean;
  /** Vietnamese: a phrase mark after a block replaces its automatic space ("mệt quá !" → "mệt quá! "). */
  adaptivePunctuation: boolean;
}
export interface KeyboardState {
  profiles: KeyboardProfile[];
  activeID: string;
  interfaceLanguage: Language;
  /** Computers: the key or combination that moves to the next keyboard (KeyboardEvent codes joined by "+"; see switch-key.ts). */
  switchKey: string;
  /** The tap limit of a modifier-only switch key (a lone Left Shift by default). */
  shiftTapSeconds: number;
  /** How many recently used keyboards the switch key (or the globe) cycles over; 0 is all. */
  shiftShuffleRange: number;
  /** Mobile: hold the globe and drag out of it to pick from every keyboard. On by default. */
  keyboardDragSelection: boolean;
  /** Computers: pressing the switch key twice quickly lists every keyboard to pick from (see keyboard-picker.ts). */
  shiftPicker: boolean;
  /** How the iOS and Android keyboards and the Mac guide panel look (keyboard-style.ts). Its picture is
   *  kept apart (`KeyboardStore.styleImage`) and sent to the host only when it changes, as `keyboardStyleImage`. */
  keyboardStyle: KeyboardStyle;
  /** The signed-in account (account.svelte.ts), or null. Native hosts keep it out of the keyboard's storage. */
  account: Account | null;
  /** The account's shortcut words (shortcuts.ts); always empty while signed out. */
  shortcuts: Shortcut[];
}
/** Hosts whose keyboards draw the keyboard style; the web demo previews it. */
export const stylePlatforms = ['web', 'ios', 'android', 'macos'];

/** Each keyboard language allows its own input layouts and outputs; the first is the default. */
export const paradigms: Record<KeyboardLanguage, { inputs: InputType[]; modes: InputMode[]; outputs: OutputType[] }> = {
  vi: { inputs: ['ascii+'], modes: ['sieuviet', 'telex', 'VNI'], outputs: ['sieuviet', 'quốc ngữ'] },
  en: { inputs: ['qwerty'], modes: ['sieuviet'], outputs: ['literal'] },
  zh: { inputs: ['Pinyin', 'Microsoft Shuangpin'], modes: ['sieuviet'], outputs: ['Simplified Chinese', 'Traditional Chinese'] }
};
/** Chinese (standard pinyin or Microsoft Shuangpin, with the offline pinyin dictionary) is typed by the Mac and iOS keyboards and the web demo. */
const chinesePlatforms = ['web', 'macos', 'ios'];
export const defaultShiftTapSeconds = 0.2;
export const shiftTapRange = [0.01, 5] as const;
export const defaultShiftShuffleRange = 0;
export const shiftShuffleLimits = [0, 99] as const;
const validShuffleRange = (value: number) => Number.isInteger(value) && value >= shiftShuffleLimits[0] && value <= shiftShuffleLimits[1];
/** List indices a Shift tap cycles over, in list order: with a range N, the N most recently used
 *  keyboards (`recent`, most recent first; the current one always among them), filled in by the
 *  keyboards after the current one while fewer have been used. 0, or a range covering the list,
 *  is every keyboard. Mirrors ShiftShuffle in the native core. */
export function shiftKeyboards(current: number, count: number, recent: number[], range: number): number[] {
  if (count <= 0) return [];
  if (range <= 0 || range >= count) return Array.from({ length: count }, (_, index) => index);
  const start = Math.min(Math.max(current, 0), count - 1);
  const chosen: number[] = [];
  for (const index of [start, ...recent, ...Array.from({ length: count - 1 }, (_, offset) => (start + offset + 1) % count)]) {
    if (index >= 0 && index < count && !chosen.includes(index)) chosen.push(index);
    if (chosen.length === range) break;
  }
  return chosen.sort((a, b) => a - b);
}
/** The index a Shift tap moves to. */
export function shiftNext(current: number, count: number, recent: number[], range: number): number {
  const list = shiftKeyboards(current, count, recent, range);
  const position = list.indexOf(Math.min(Math.max(current, 0), count - 1));
  return position < 0 ? (list[0] ?? 0) : list[(position + 1) % list.length];
}
/** Hosts whose touch keyboard offers keyboard drag selection: the testing ground and iOS. */
export const dragSelectionPlatforms = ['web', 'ios'];
/** Hosts whose physical keyboard opens the keyboard picker on a double Shift tap. */
export const pickerPlatforms = ['web', 'macos'];

interface NativeBridge { postMessage(message: unknown): void }
/** Whether the operating system can type with siêw việt yet (the Mac app reports it). */
export interface SetupStatus { enabled: boolean; selected: boolean }
declare global {
  interface Window {
    /** Injected by the native app before the page loads. */
    __SIEUVIET_NATIVE__?: { platform: 'macos' | 'ios' | 'android' | 'windows' | 'linux'; state?: Partial<KeyboardState>; setup?: SetupStatus };
    webkit?: { messageHandlers?: { sieuviet?: NativeBridge } };
    sieuvietAndroid?: { postMessage(json: string): void; getState(): string; platform(): string };
    /** Called by the native app when its settings change elsewhere (for example a Shift tap). */
    sieuvietReceive?: (state: Partial<KeyboardState>) => void;
    /** Called by the Mac app when the input source's setup status changes. */
    sieuvietSetup?: (status: SetupStatus) => void;
  }
}

const storageKey = 'sieuviet:keyboards.v1';
const styleImageKey = 'sieuviet:keyboardStyleImage.v1';
/** The platform whose look a missing keyboard style takes. */
let stylePlatform = 'default';
// Native stores decode Foundation UUIDs, so always produce RFC 4122 v4 text (randomUUID needs a secure context).
function uuid() {
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`.toUpperCase();
}

export function makeProfile(language: KeyboardLanguage, name: string): KeyboardProfile {
  return { id: uuid(), name, language, inputType: paradigms[language].inputs[0], inputMode: paradigms[language].modes[0],
    outputType: paradigms[language].outputs[0], arrangement: 'ortholinear', showVirtualKeyboard: true, suggestionsEnabled: true, adaptivePunctuation: true };
}
function defaults(): KeyboardState {
  const vietnamese = makeProfile('vi', 'Default keyboard');
  return { profiles: [vietnamese, makeProfile('en', 'English')], activeID: vietnamese.id,
    interfaceLanguage: 'vi', switchKey: defaultSwitchKey, shiftTapSeconds: defaultShiftTapSeconds, shiftShuffleRange: defaultShiftShuffleRange,
    keyboardDragSelection: true, shiftPicker: true, keyboardStyle: normalizeStyle(null, stylePlatform), account: null, shortcuts: [] };
}
/** Repair any saved or native state into an allowed combination. */
function normalize(value: Partial<KeyboardState> | null | undefined, base = defaults()): KeyboardState {
  const profiles = (value?.profiles ?? base.profiles).filter((profile) => profile && profile.id).map((profile) => {
    const language: KeyboardLanguage = profile.language === 'en' || profile.language === 'zh' ? profile.language : 'vi';
    const allowed = paradigms[language];
    // The 4×8 grid was removed: a stored grid keyboard becomes ascii+ with the staggered arrangement.
    const wasGrid = (profile.inputType as string) === 'grid4x8';
    const arrangement: Arrangement = arrangements.includes(profile.arrangement) ? profile.arrangement : wasGrid ? 'staggered' : 'ortholinear';
    // Keep fields this UI does not edit (for example a native custom ASCII+ keymap), so saving never drops them.
    return {
      ...profile,
      id: String(profile.id), name: String(profile.name ?? ''), language,
      inputType: allowed.inputs.includes(profile.inputType) ? profile.inputType : allowed.inputs[0],
      inputMode: allowed.modes.includes(profile.inputMode) ? profile.inputMode : allowed.modes[0],
      outputType: allowed.outputs.includes(profile.outputType) ? profile.outputType : allowed.outputs[0],
      arrangement,
      showVirtualKeyboard: profile.showVirtualKeyboard !== false,
      suggestionsEnabled: profile.suggestionsEnabled !== false,
      adaptivePunctuation: profile.adaptivePunctuation !== false
    };
  });
  if (!profiles.length) profiles.push(...base.profiles);
  const seconds = Number(value?.shiftTapSeconds);
  const range = Number(value?.shiftShuffleRange);
  return {
    profiles,
    activeID: profiles.some((profile) => profile.id === value?.activeID) ? String(value?.activeID) : profiles[0].id,
    interfaceLanguage: isLanguage(value?.interfaceLanguage) ? value.interfaceLanguage : base.interfaceLanguage,
    switchKey: parseSwitchKey(value?.switchKey) ?? defaultSwitchKey,
    shiftTapSeconds: Number.isFinite(seconds) && seconds >= shiftTapRange[0] && seconds <= shiftTapRange[1] ? seconds : defaultShiftTapSeconds,
    shiftShuffleRange: validShuffleRange(range) ? range : defaultShiftShuffleRange,
    keyboardDragSelection: value?.keyboardDragSelection !== false,
    shiftPicker: value?.shiftPicker !== false,
    keyboardStyle: normalizeStyle(value?.keyboardStyle, stylePlatform),
    ...(() => {
      const account = normalizeAccount(value?.account);
      return { account, shortcuts: account ? normalizeShortcuts(value?.shortcuts) : [] };
    })()
  };
}

class KeyboardStore {
  state = $state<KeyboardState>(defaults());
  platform = $state<'web' | 'macos' | 'ios' | 'android' | 'windows' | 'linux'>('web');
  /** Set only by hosts that report it; null elsewhere. */
  setup = $state<SetupStatus | null>(null);
  active = $derived(this.state.profiles.find((profile) => profile.id === this.state.activeID) ?? this.state.profiles[0]);
  /** Keyboard languages this host can type. */
  languages = $derived<KeyboardLanguage[]>(chinesePlatforms.includes(this.platform) || this.state.profiles.some((profile) => profile.language === 'zh')
    ? ['vi', 'en', 'zh'] : ['vi', 'en']);

  /** The keyboard style's background picture as a data URL, or null. */
  styleImage = $state<string | null>(null);
  private styleImageChanged = false;

  load() {
    let native = typeof window !== 'undefined' ? window.__SIEUVIET_NATIVE__ : undefined;
    if (!native && typeof window !== 'undefined' && window.sieuvietAndroid) {
      try { native = { platform: 'android', state: JSON.parse(window.sieuvietAndroid.getState()) }; } catch { native = { platform: 'android' }; }
    }
    if (native) {
      this.platform = native.platform;
      stylePlatform = native.platform;
      this.state = normalize(native.state);
      this.styleImage = imageField(native.state) ?? null;
      this.setup = native.setup ?? null;
      window.sieuvietSetup = (status) => { this.setup = status; };
      window.sieuvietReceive = (state) => {
        this.state = normalize({ ...this.state, ...state });
        const image = imageField(state);
        if (image !== undefined) this.styleImage = image;
        ui.language = this.state.interfaceLanguage;
      };
    } else {
      stylePlatform = browserPlatform();
      let saved: Partial<KeyboardState> | null = null;
      try { saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null'); } catch { saved = null; }
      const legacy = (() => { try { return localStorage.getItem('sieuviet.site:language'); } catch { return null; } })();
      this.state = normalize(saved ?? { interfaceLanguage: legacy === 'en' ? 'en' : 'vi' });
      try { this.styleImage = localStorage.getItem(styleImageKey); } catch { this.styleImage = null; }
    }
    ui.language = this.state.interfaceLanguage;
  }
  private save() {
    ui.language = this.state.interfaceLanguage;
    const snapshot: KeyboardState & { keyboardStyleImage?: string | null } = $state.snapshot(this.state);
    if (typeof window === 'undefined') return;
    // The picture travels only when it changed: it can be far larger than the rest of the state.
    const imageChanged = this.styleImageChanged;
    this.styleImageChanged = false;
    if (imageChanged) snapshot.keyboardStyleImage = this.styleImage;
    const message = { type: 'state', state: snapshot };
    if (window.webkit?.messageHandlers?.sieuviet) window.webkit.messageHandlers.sieuviet.postMessage(message);
    else if (window.sieuvietAndroid) window.sieuvietAndroid.postMessage(JSON.stringify(message));
    else {
      delete snapshot.keyboardStyleImage;
      try { localStorage.setItem(storageKey, JSON.stringify(snapshot)); } catch { /* private mode: keep in memory */ }
      if (imageChanged) try {
        if (this.styleImage) localStorage.setItem(styleImageKey, this.styleImage); else localStorage.removeItem(styleImageKey);
      } catch { /* too large for this browser's storage: keep it for this visit */ }
    }
  }
  /** Changes the keyboard style; any change of a preset's values makes it a custom style. */
  updateStyle(change: (style: KeyboardStyle) => void) {
    change(this.state.keyboardStyle);
    this.state.keyboardStyle.preset = 'custom';
    this.state.keyboardStyle = normalizeStyle($state.snapshot(this.state.keyboardStyle), stylePlatform);
    this.save();
  }
  /** Takes a preset's look; the picture and its placement stay for a later return to the picture background. */
  setStylePreset(preset: StylePreset) {
    if (preset === 'custom') { this.state.keyboardStyle.preset = 'custom'; this.save(); return; }
    const next = presetStyle(preset);
    next.image = { ...this.state.keyboardStyle.image };
    this.state.keyboardStyle = next;
    this.save();
  }
  /** Sets (a JPEG data URL) or removes (null) the background picture; a picture becomes the background. */
  setStyleImage(dataUrl: string | null) {
    this.styleImage = dataUrl;
    this.styleImageChanged = true;
    this.state.keyboardStyle.background = dataUrl ? 'image' : 'color';
    if (dataUrl) this.state.keyboardStyle.image = { x: 0, y: 0, scale: 1, rotation: 0 };
    this.state.keyboardStyle.preset = 'custom';
    this.save();
  }
  /** Ask the native host to do something only it can (open System Settings, select the input source,
   *  open Google's sign-in page in the system's sign-in sheet and hand back the callback URL). */
  action(name: 'openKeyboardSettings' | 'selectInputSource' | 'signInWithGoogle', detail: Record<string, string> = {}) {
    const message = { ...detail, type: 'action', action: name };
    if (window.webkit?.messageHandlers?.sieuviet) window.webkit.messageHandlers.sieuviet.postMessage(message);
    else if (window.sieuvietAndroid) window.sieuvietAndroid.postMessage(JSON.stringify(message));
  }
  /** Sign in (an account) or out (null). Signing out empties the shortcut list. */
  setAccount(account: Account | null) {
    this.state.account = account;
    if (!account) this.state.shortcuts = [];
    this.save();
  }
  setShortcuts(shortcuts: Shortcut[]) {
    if (!this.state.account) return;
    this.state.shortcuts = shortcuts;
    this.save();
  }
  displayName(profile: KeyboardProfile) {
    if (profile.name === 'Default keyboard') return t('defaultKeyboard');
    if (profile.name === 'English') return t('englishKeyboard');
    return profile.name;
  }
  /** The keyboard's language, numbered by list order when several keyboards share it ("tiếng anh 2").
   * The space bar shows it after a switch; keyboard pickers use the same label. */
  languageLabel(profile: KeyboardProfile) {
    const name = t(profile.language === 'vi' ? 'keyboardLanguage.vietnamese' : profile.language === 'en' ? 'keyboardLanguage.english' : 'keyboardLanguage.chinese');
    const same = this.state.profiles.filter((entry) => entry.language === profile.language);
    return same.length > 1 ? `${name} ${same.findIndex((entry) => entry.id === profile.id) + 1}` : name;
  }
  add(language: KeyboardLanguage = 'vi') {
    let number = 2;
    const names = new Set(this.state.profiles.map((profile) => profile.name));
    while (names.has(`Keyboard ${number}`) || names.has(`Bàn phím ${number}`)) number++;
    const profile = makeProfile(language, t('keyboardNumber', { number: String(number) }));
    this.state.profiles.push(profile);
    this.save();
    return profile.id;
  }
  remove(id: string) {
    if (this.state.profiles.length <= 1) return;
    this.state.profiles = this.state.profiles.filter((profile) => profile.id !== id);
    if (this.state.activeID === id) this.state.activeID = this.state.profiles[0].id;
    this.save();
  }
  /** Keyboard ids most recently used first (this page only; native hosts keep their own). */
  private recent = $state<string[]>([]);
  select(id: string) {
    if (!this.state.profiles.some((profile) => profile.id === id)) return;
    this.recent = [id, ...this.recent.filter((item) => item !== id)];
    this.state.activeID = id;
    this.save();
  }
  /** Whether a Shift tap can reach this keyboard: one of the most recently used within the shift shuffle range (0: all). */
  inShiftRange(profile: KeyboardProfile) {
    const list = this.state.profiles;
    const index = list.findIndex((item) => item.id === this.state.activeID);
    const recent = this.recent.map((id) => list.findIndex((item) => item.id === id)).filter((item) => item >= 0);
    return shiftKeyboards(index, list.length, recent, this.state.shiftShuffleRange).some((item) => list[item]?.id === profile.id);
  }
  /** A Shift tap moves to the next keyboard, or the next of the most recently used (shift shuffle range). */
  next() {
    const list = this.state.profiles;
    const index = list.findIndex((profile) => profile.id === this.state.activeID);
    const recent = this.recent.map((id) => list.findIndex((profile) => profile.id === id)).filter((item) => item >= 0);
    this.select(list[shiftNext(index, list.length, recent, this.state.shiftShuffleRange)].id);
  }
  update(id: string, change: Partial<Omit<KeyboardProfile, 'id'>>) {
    const profile = this.state.profiles.find((item) => item.id === id);
    if (!profile) return;
    Object.assign(profile, change);
    const allowed = paradigms[profile.language];
    if (!allowed.inputs.includes(profile.inputType)) profile.inputType = allowed.inputs[0];
    if (!allowed.modes.includes(profile.inputMode)) profile.inputMode = allowed.modes[0];
    if (!arrangements.includes(profile.arrangement)) profile.arrangement = 'ortholinear';
    if (!allowed.outputs.includes(profile.outputType)) profile.outputType = allowed.outputs[0];
    this.save();
  }
  setInterfaceLanguage(language: Language) { this.state.interfaceLanguage = language; this.save(); }
  setShiftShuffleRange(range: number) {
    if (!validShuffleRange(range)) return false;
    this.state.shiftShuffleRange = range;
    this.save();
    return true;
  }
  setKeyboardDragSelection(on: boolean) { this.state.keyboardDragSelection = on; this.save(); }
  setShiftPicker(on: boolean) { this.state.shiftPicker = on; this.save(); }
  /** The keyboards a Shift tap cycles over under the Shift shuffle range; the picker draws them bold and underlined. */
  shiftBound(): Set<string> { return new Set(this.state.profiles.filter((profile) => this.inShiftRange(profile)).map((profile) => profile.id)); }
  /** Sets the switch key from a recorded or stored spec; false (no change) when it is not a valid key. */
  setSwitchKey(spec: string) {
    const canonical = parseSwitchKey(spec);
    if (!canonical) return false;
    this.state.switchKey = canonical;
    this.save();
    return true;
  }
  setShiftTapSeconds(seconds: number) {
    if (!Number.isFinite(seconds) || seconds < shiftTapRange[0] || seconds > shiftTapRange[1]) return false;
    this.state.shiftTapSeconds = seconds;
    this.save();
    return true;
  }
}

/** The host's `keyboardStyleImage` field: a data URL, null (no picture) or undefined (not sent). */
function imageField(state: unknown): string | null | undefined {
  if (!state || typeof state !== 'object' || !('keyboardStyleImage' in state)) return undefined;
  const value = (state as { keyboardStyleImage?: unknown }).keyboardStyleImage;
  return typeof value === 'string' && value.startsWith('data:image/') ? value : null;
}

export const keyboards = new KeyboardStore();
