<script lang="ts">
  // The computer switch key: shows the current key in this platform's names, and records a new
  // one. Recording takes every key from the window first (so no shortcut or keypath runs), keeps
  // the union of the keys pressed, and ends when no key is held. Only Cancel or 10 seconds stop
  // it early: Escape is a key like any other. Fn arrives from the macOS host as a custom event.
  import { onDestroy } from 'svelte';
  import { Button } from '@legitminh/keyflow';
  import { keyboards } from './keyboards.svelte';
  import { t } from './copy.svelte';
  import { tt } from './tutorials/copy';
  import { defaultSwitchKey, isMacLike, isModifierCode, keyName, switchKeyName, switchKeySpec, usageByCode } from './switch-key';

  const timeoutSeconds = 10;
  let mac = $derived(isMacLike(keyboards.platform));
  let recording = $state(false);
  /** Every key pressed while recording, in order. */
  let captured = $state<string[]>([]);
  /** A key the switch key cannot use, named in a note. */
  let skipped = $state<string | null>(null);
  const held = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  function press(code: string, down: boolean, instant = false) {
    if (!(code in usageByCode)) {
      if (down && code) skipped = code;
      return;
    }
    if (down) {
      if (!captured.includes(code)) {
        if (captured.length >= 6) return;
        captured = [...captured, code];
      }
      if (!instant) held.add(code);
    } else held.delete(code);
    if (held.size === 0 && captured.length) finish();
  }
  function onKey(event: KeyboardEvent) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.repeat) return;
    const down = event.type === 'keydown';
    // Browsers on macOS report Caps Lock down only when it turns on and up only when it turns off: each is a whole press.
    if (event.code === 'CapsLock') { press('CapsLock', true, true); return; }
    // macOS sends no key up for keys released while ⌘ is held: release them with ⌘.
    if (!down && (event.code === 'MetaLeft' || event.code === 'MetaRight'))
      for (const code of [...held]) if (!isModifierCode(code)) held.delete(code);
    press(event.code, down);
  }
  function onNative(event: Event) {
    const detail = (event as CustomEvent<{ code?: string; down?: boolean }>).detail;
    if (detail?.code) press(String(detail.code), !!detail.down);
  }
  const listeners = [['keydown', onKey], ['keyup', onKey]] as const;
  function start() {
    stop();
    captured = []; skipped = null; held.clear();
    recording = true;
    for (const [type, listener] of listeners) addEventListener(type, listener, true);
    addEventListener('sieuviet-native-key', onNative);
    timer = setTimeout(cancel, timeoutSeconds * 1000);
  }
  function stop() {
    for (const [type, listener] of listeners) removeEventListener(type, listener, true);
    removeEventListener('sieuviet-native-key', onNative);
    if (timer) clearTimeout(timer);
    timer = undefined;
    held.clear();
    recording = false;
  }
  function finish() {
    const spec = switchKeySpec(captured);
    stop();
    if (spec) keyboards.setSwitchKey(spec);
    captured = [];
  }
  function cancel() { stop(); captured = []; }
  onDestroy(stop);
</script>

<span class="switch-key" aria-live="polite">
  {#if recording}
    <span class="recording">{captured.length ? captured.map((code) => keyName(code, mac)).join(' + ') : t('switchKeyRecording')}</span>
    <Button on_close={cancel}>{t('switchKeyCancel')}</Button>
  {:else}
    <kbd class="current">{switchKeyName(keyboards.state.switchKey, mac)}</kbd>
    <Button on_close={start}>● {t('switchKeyRecord')}</Button>
    {#if keyboards.state.switchKey !== defaultSwitchKey}
      <Button on_close={() => keyboards.setSwitchKey(defaultSwitchKey)}>{t('switchKeyReset')}</Button>
    {/if}
  {/if}
  {#if skipped}<span class="note">{tt('switchKeyUnsupported', { key: skipped })}</span>{/if}
</span>

<style>
  .switch-key { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0 .5rem; }
  .current { font: inherit; font-weight: 700; padding: .1rem .45rem; border: 1px solid color-mix(in srgb, var(--primary) 45%, transparent); border-radius: 4px; }
  .recording { font-weight: 700; padding: .1rem .45rem; border: 1px dashed var(--primary); border-radius: 4px; animation: pulse 1.2s ease-in-out infinite; }
  .note { flex-basis: 100%; font-size: .8em; opacity: .7; }
  @keyframes pulse { 50% { opacity: .55; } }
  @media (prefers-reduced-motion: reduce) { .recording { animation: none; } }
</style>
