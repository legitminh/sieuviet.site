<script lang="ts">
  // Testing ground: a full text editor in its own Keyflow editing frame, typed with
  // the configured keyboards. Every key and touch goes through the shared Swift core
  // (WebAssembly), the same session the native keyboards run.
  import { onMount, tick, untrack } from 'svelte';
  import { TextBox, type TextBoxController } from '@legitminh/keyflow';
  import { CoreInputMethod, keyPosition } from './input-method';
  import { TouchAction } from './core/bridge';
  import { core } from './core/core.svelte';
  import { keyboards } from './keyboards.svelte';
  import { t } from './copy.svelte';
  import TouchKeyboard from './TouchKeyboard.svelte';
  import { KeyboardPicker, pickerKeys } from './keyboard-picker';
  import { switchKeyCodes } from './switch-key';
  import { applicable, match as matchShortcut } from './shortcuts';

  let { nav }: { nav: import('svelte').Snippet<[(() => void)?]> } = $props();
  let editing = $state(false);
  let text = $state('');
  let editor = $state<TextBoxController>();
  let pressed = $state(new Set<string>());
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

  // The switch key moves the core to another keyboard; the list follows it. On a computer, pressing it
  // twice quickly returns to where it started and lists every keyboard in place of the on-screen keyboard.
  const method = new CoreInputMethod((id) => { if (id !== keyboards.state.activeID) keyboards.select(id); },
    (from) => openPicker(from), () => !touch && keyboards.state.shiftPicker, () => keyboards.state.switchKey);
  let picker = $state.raw<KeyboardPicker | null>(null);
  let highlighted = $state(0);
  function openPicker(from: string) {
    if (from !== keyboards.state.activeID) keyboards.select(from);
    const bound = keyboards.shiftBound();
    picker = new KeyboardPicker(keyboards.state.profiles.map((profile, index) => ({ id: profile.id,
      key: pickerKeys[index] ?? null,
      name: keyboards.languageLabel(profile), inBound: bound.has(profile.id) })), from);
    highlighted = picker.highlighted;
  }
  function choose(id: string) {
    picker = null;
    if (id !== keyboards.state.activeID) keyboards.select(id);
  }
  /** Keys swallowed while the picker is open, whose releases are swallowed too. */
  const swallowed = new Set<string>();
  function pickerKey(event: KeyboardEvent) {
    const id = event.code || event.key;
    const inSwitchKey = switchKeyCodes(keyboards.state.switchKey).includes(event.code);
    if (event.type === 'keyup') {
      if (!swallowed.delete(id)) return;
      // The switch key pressed while the list is open closes it, staying on the current keyboard.
      if (inSwitchKey && picker && ![...swallowed].some((code) => switchKeyCodes(keyboards.state.switchKey).includes(code))) picker = null;
    } else {
      if (!picker) return;
      if (inSwitchKey) {
        swallowed.add(id);
        // Caps Lock reports no release on every system: it closes the list on its press.
        if (event.code === 'CapsLock') { swallowed.delete(id); picker = null; }
      } else {
        const action = event.ctrlKey || event.metaKey || event.altKey ? { kind: 'passThrough' as const } : picker.press(event.key);
        if (action.kind === 'passThrough') { picker = null; return; }
        swallowed.add(id);
        if (action.kind === 'choose') choose(action.id);
        else if (action.kind === 'close') picker = null;
        else highlighted = picker.highlighted;
      }
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  const send = (action: TouchAction, argument = 0, value = '') =>
    editor?.edit((composition) => method.touch(composition, action, argument, value));

  // The keyboard list, the active keyboard, the switch key and its tap limit go to the core on every change.
  $effect(() => {
    const snapshot = $state.snapshot(keyboards.state);
    if (core.ready) untrack(() => core.configure(snapshot));
  });
  let view = $derived(core.state);
  let suggestions = $derived(view?.suggestionsEnabled ? view.suggestions : []);
  let loadingDictionary = $derived(view?.language === 'zh' && !view.chineseDictionary);
  // Signed in, a shortcut word typed on this keyboard offers its replacement ahead of every suggestion.
  let shortcutList = $derived(keyboards.state.account ? applicable(keyboards.state.shortcuts, keyboards.active, keyboards.state.profiles) : []);
  let shortcut = $derived(shortcutList.length ? matchShortcut(text.slice(0, text.length - (view?.preview.length ?? 0)), view?.preview ?? '', shortcutList) : null);
  function chooseShortcut() {
    editor?.edit((composition) => {
      const start = composition.marked?.start ?? composition.selectionStart;
      const preview = composition.marked ? composition.value.slice(composition.marked.start, composition.marked.end) : '';
      const found = matchShortcut(composition.value.slice(0, start), preview, shortcutList);
      if (found) method.replace(composition, found.deleteBefore, found.insert);
    });
  }
  const wordAtEnd = (value: string) => value.match(/\p{L}+$/u)?.[0] ?? '';
  function toggleSuggestions() {
    keyboards.update(keyboards.active.id, { suggestionsEnabled: !keyboards.active.suggestionsEnabled });
  }
  // Touch screens always need the on-screen keyboard; computers follow the keyboard's guide setting.
  let showKeyboard = $derived(touch || keyboards.active.showVirtualKeyboard);

  onMount(() => {
    void core.load();
    const press = (down: boolean) => (event: KeyboardEvent) => {
      const next = new Set(pressed);
      const position = keyPosition(event.code, event.key);
      if (down) next.add(position); else next.delete(position);
      pressed = next;
    };
    const down = press(true), up = press(false);
    const clear = () => { pressed = new Set(); core.instance?.touch(TouchAction.cancelHolds); };
    addEventListener('keydown', down, true);
    addEventListener('keyup', up, true);
    addEventListener('blur', clear);
    addEventListener('keydown', pickerKey, true);
    addEventListener('keyup', pickerKey, true);
    // Fn reaches the page only from the macOS host; it can be (part of) the switch key.
    const native = (event: Event) => {
      const detail = (event as CustomEvent<{ code?: string; down?: boolean }>).detail;
      if (!editing || !detail?.code) return;
      editor?.edit((composition) => method.native(String(detail.code), !!detail.down, composition));
    };
    addEventListener('sieuviet-native-key', native);
    void tick().then(() => editor?.enter());
    return () => { removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); removeEventListener('blur', clear);
      removeEventListener('keydown', pickerKey, true); removeEventListener('keyup', pickerKey, true);
      removeEventListener('sieuviet-native-key', native); };
  });
</script>

<div class="try-page">
  <!-- While typing, the nav offers "exit" (the same as Esc) for touchpad and pointer users. -->
  {@render nav(editing ? () => editor?.exit() : undefined)}
  <p class="status" aria-live="polite">{t('typingWith', { name: keyboards.displayName(keyboards.active) })} · {t('tryHelp')}
    {#if core.failed} · {t('coreFailed')}{:else if loadingDictionary} · {t('loadingDictionary')}{/if}</p>
  <div class="suggestions" aria-label={t('suggestions')} data-keyflow-textbox-keep-open>
    <button type="button" class="toggle" onpointerdown={(event) => event.preventDefault()} onclick={toggleSuggestions}>
      {keyboards.active.suggestionsEnabled ? t('suggestionsOn') : t('suggestionsOff')}</button>
    {#if view?.escaping}<span class="escaping" title={t('numberPicksDigit')}>-</span>{/if}
    {#if view?.spaceChoice && !touch}
      <!-- A prioritized choice ahead of every suggestion: Space types it ("quốc" after c + uô + c). Touch shows it on the space bar. -->
      <button type="button" class="space-choice" onpointerdown={(event) => event.preventDefault()}
        onclick={() => send(TouchAction.space)}>{t('spaceChoice', { word: view.spaceChoice })}</button>
    {/if}
    {#if shortcut}
      <button type="button" class="shortcut" title={t('shortcuts')} onpointerdown={(event) => event.preventDefault()}
        onclick={chooseShortcut}>↪ {shortcut.shortcut.replacement}</button>
    {/if}
    {#each suggestions as suggestion, index (index + suggestion)}
      <button type="button" class:first={index === 0} title={index === 0 && view?.language !== 'zh' ? t('acceptSuggestionHelp') : undefined}
        onpointerdown={(event) => event.preventDefault()} onclick={() => send(TouchAction.suggestion, index)}>
        {view?.language === 'zh' ? `${index % 9 + 1} ${suggestion}`
          : `${view?.numberPicks && !touch && index < 9 ? `${index + 1} ` : ''}${wordAtEnd(text) + suggestion}`}</button>
    {/each}
  </div>
  <TextBox bind:this={editor} bind:value={text} inputMethod={method} label={t('tryTyping')} placeholder={t('tryTyping')}
    enterTrigger="t" rows={6} class="try-editor" spellcheck={false} autocomplete="off" autocapitalize="off"
    inputmode={touch ? 'none' : undefined}
    onenter={() => (editing = true)} onexit={() => (editing = false)} />
  {#if picker}
    <!-- The keyboard picker replaces the on-screen keyboard. Keyboards inside the switch range are bold and underlined. -->
    <div class="dock picker" data-keyflow-textbox-keep-open role="listbox" aria-label={t('keyboardPicker')}>
      <p class="picker-title">{t('keyboardPicker')}</p>
      <ol>
        {#each picker.entries as entry, index (entry.id)}
          <li><button type="button" role="option" aria-selected={index === highlighted} class:highlighted={index === highlighted}
            onpointerdown={(event) => event.preventDefault()} onclick={() => choose(entry.id)}>
            <span class="picker-key">{entry.key ?? ''}</span><span class:in-bound={entry.inBound}>{entry.name}</span></button></li>
        {/each}
      </ol>
      <p class="picker-title">{t('keyboardPickerHint')}</p>
    </div>
  {:else if showKeyboard}
    <div class="dock" data-keyflow-textbox-keep-open><TouchKeyboard {send} {pressed} computer={!touch} /></div>
  {/if}
</div>

<style>
  .try-page { position: fixed; inset: 0; z-index: 10; display: flex; flex-direction: column; height: 100dvh; overflow: hidden;
    background: var(--background); color: var(--primary); }
  .status { margin: 0; padding: .4rem calc(var(--min-box) / 4); font-size: 12px; line-height: 1.4; opacity: .7; }
  .try-page :global(.editor-status) { font-size: 12px; line-height: 1.4; opacity: .6; margin: .2rem 0; }
  .try-page :global(.try-editor) { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; margin: 0;
    padding: 0 calc(var(--min-box) / 4); }
  .try-page :global(.try-editor > section[hidden]) { display: none; }
  .try-page :global(.try-editor > section:not([hidden])) { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
  .try-page :global(.try-editor textarea) { flex: 1 1 auto; min-height: 4rem; resize: none;
    font: 400 clamp(22px, 4vw, 32px)/1.42 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  /* Outside the editor the textbox itself is the entry button, with its keypath (t) shown inline. */
  .try-page :global(.try-editor .text-entry) { flex: 1 1 auto; min-height: 4rem; display: flex; align-items: flex-start; gap: .4ch;
    font: 400 clamp(22px, 4vw, 32px)/1.42 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    border: 1px solid currentColor; border-radius: .25rem; background: var(--background); color: inherit; cursor: text; }
  .suggestions { display: flex; gap: .35rem; overflow-x: auto; scrollbar-width: none; padding: .25rem calc(var(--min-box) / 4);
    font-size: 14px; min-height: 2.2rem; align-items: center; }
  .suggestions button { flex: 0 0 auto; font: inherit; color: inherit; background: transparent; cursor: pointer; white-space: nowrap;
    border: 1px solid color-mix(in srgb, var(--primary) 25%, transparent); border-radius: 999px; padding: .2rem .65rem; }
  .suggestions button.first { border-color: var(--primary); }
  .suggestions button.shortcut { border-color: var(--primary); border-style: dashed; font-weight: 700; }
  .suggestions button.space-choice { border-color: var(--primary); font-weight: 700; }
  .suggestions button.toggle { opacity: .7; }
  .suggestions .escaping { flex: 0 0 auto; font-weight: 700; padding: 0 .35rem; }
  .dock { flex: 0 0 auto; border-top: 1px solid color-mix(in srgb, var(--primary) 25%, transparent);
    padding-bottom: env(safe-area-inset-bottom, 0); }
  .picker { max-width: 46rem; width: 100%; margin: 0 auto; box-sizing: border-box; padding: .4rem calc(var(--min-box) / 4) .6rem; }
  .picker ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: .2rem; }
  .picker button { display: flex; gap: 1.2ch; width: 100%; text-align: left; font: inherit; font-size: 16px; color: inherit; cursor: pointer;
    background: transparent; border: 1px solid transparent; border-radius: 4px; padding: .35rem .6rem; }
  .picker button.highlighted { border-color: var(--primary); }
  .picker-key { font-family: var(--keyflow-keypath-font, var(--font-mono)); opacity: .65; min-width: 1ch; }
  .in-bound { font-weight: 700; text-decoration: underline; text-underline-offset: .2em; }
  .picker-title { margin: .2rem 0; font-size: 12px; opacity: .65; }
  .dock :global(.touch-keyboard) { max-width: 46rem; margin: 0 auto; }
</style>
