<script lang="ts">
  // The on-screen keyboard of the testing ground. Rows, key titles, Shift (hold for
  // capitals, tap for the next keyboard, double tap for caps lock) and the held
  // 123/#+= pages all come from the shared core, as on the iOS keyboard. This view
  // only draws them and reports touches.
  import { TouchAction } from './core/bridge';
  import { core } from './core/core.svelte';
  import { keyboards } from './keyboards.svelte';
  import { t } from './copy.svelte';
  import MobileSpaceKey from './MobileSpaceKey.svelte';
  import MobileDeleteKey from './MobileDeleteKey.svelte';

  let { send, pressed = new Set<string>() }: {
    /** Sends a touch to the core through the textbox. */
    send: (action: TouchAction, argument?: number, text?: string) => void;
    /** Physical keys held down, by position, to light their on-screen keys. */
    pressed?: Set<string>;
  } = $props();

  let view = $derived(core.state);
  let grid = $derived(view?.input === 'grid4x8' && !view.ascii && view.page === 0);
  // The letter layer types the keyboard's own comma and period (，。 for Chinese); number and symbol panes keep , and .
  let marks = $derived<[string, string]>(view?.page === 0 && view.marks ? view.marks : [',', '.']);
  let touching = $state<string | null>(null);
  let rows = $derived(!view ? [] : view.page !== 0
    ? (view.symbols[view.page - 1] ?? []).map((row) => [...row].map((character) => ({ position: character, code: -1, title: character as string | null })))
    : view.rows);
  const seconds = () => performance.now() / 1000;
  // Name the keyboard in the space bar when it appears and after Shift switches to it, as on iOS.
  let switched = $state<{ text: string } | null>(null);
  let lastKeyboard: string | undefined;
  $effect(() => {
    const id = view?.keyboard;
    if (!id || id === lastKeyboard) return;
    const profile = keyboards.state.profiles.find((entry) => entry.id === id);
    if (profile) switched = { text: keyboards.languageLabel(profile) };
    lastKeyboard = id;
  });

  function keyDown(event: PointerEvent, position: string) {
    event.preventDefault();
    // While the keyboard list shows, other fingers do nothing.
    if (pull > 0) return;
    if (shiftPointer >= 0) { shiftUsed = true; glowing = false; }
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    touching = position;
  }
  function keyUp(position: string, symbol: boolean) {
    if (touching !== position) return;
    touching = null;
    if (symbol) send(TouchAction.literal, 0, position);
    else send(TouchAction.key, 0, position);
  }
  function shift(action: TouchAction) { send(action, 0, ''); }

  // Keyboard drag selection, as on iOS: a held Shift glows outward; pulling out of it
  // (against some resistance) fades in every keyboard over the keys. Let go on one to pick it.
  const deadZone = 8, travel = 70, scrollBand = 40, maxScrollStep = 9, holdSeconds = 0.2;
  let shiftRect: DOMRect | null = null;
  let shiftPointer = -1;
  /** Another key was typed during this hold: Shift is a modifier, so no list. */
  let shiftUsed = false;
  let glowing = $state(false);
  let pull = $state(0);
  let revealed = $state(false);
  let picked = $state<string | null>(null);
  let finger: { x: number; y: number } | null = null;
  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;
  let list = $state<HTMLElement>();
  let pickerRows: HTMLElement[] = $state([]);
  let dragAvailable = $derived(keyboards.state.keyboardDragSelection && keyboards.state.profiles.length > 1 && view?.page === 0);

  function shiftDown(event: PointerEvent) {
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture(event.pointerId);
    shiftPointer = event.pointerId;
    shiftRect = target.getBoundingClientRect();
    shiftUsed = false;
    endDrag();
    shift(TouchAction.shiftDown);
    if (dragAvailable) holdTimer = setTimeout(() => { if (shiftPointer >= 0 && !shiftUsed) glowing = true; }, holdSeconds * 1000);
  }
  function shiftMove(event: PointerEvent) {
    if (event.pointerId !== shiftPointer || !shiftRect || !dragAvailable) return;
    // Another key typed during the hold makes Shift a modifier; no list then.
    if (shiftUsed && !pull) return;
    const r = shiftRect;
    const dx = event.clientX < r.left ? r.left - event.clientX : Math.max(0, event.clientX - r.right);
    const dy = event.clientY < r.top ? r.top - event.clientY : Math.max(0, event.clientY - r.bottom);
    finger = { x: event.clientX, y: event.clientY };
    if (!revealed) {
      const linear = Math.min(1, Math.max(0, Math.hypot(dx, dy) - deadZone) / travel);
      pull = linear * linear * (3 - 2 * linear);
      if (linear >= 1) { revealed = true; pull = 1; }
    }
    if (pull > 0) {
      glowing = true;
      if (!frame) frame = requestAnimationFrame(tick);
    }
    if (revealed) track();
  }
  function track() {
    if (!finger) return;
    const { x, y } = finger;
    const box = list?.getBoundingClientRect();
    const inside = box && y >= box.top && y <= box.bottom;
    const row = inside ? pickerRows.find((element) => {
      const rect = element?.getBoundingClientRect();
      return rect && y >= rect.top && y <= rect.bottom && x >= rect.left - 40 && x <= rect.right + 40;
    }) : undefined;
    picked = row?.dataset.id ?? null;
  }
  /** Edge scrolling: a finger resting near the list's bottom (or top) scrolls it when it overflows. */
  function tick() {
    frame = 0;
    if (!pull) return;
    if (revealed && finger && list && list.scrollHeight > list.clientHeight) {
      const box = list.getBoundingClientRect();
      const y = finger.y - box.top, height = box.height;
      let step = 0;
      if (height > 2 * scrollBand) {
        if (y > height - scrollBand) step = maxScrollStep * Math.min(1, (y - (height - scrollBand)) / scrollBand);
        else if (y < scrollBand) step = -maxScrollStep * Math.min(1, (scrollBand - y) / scrollBand);
      }
      if (step) { list.scrollTop += step; track(); }
    }
    frame = requestAnimationFrame(tick);
  }
  function shiftUp(event: PointerEvent, cancelled = false) {
    if (event.pointerId !== shiftPointer) return;
    const engaged = pull > 0;
    const choice = revealed ? picked : null;
    endDrag();
    shiftPointer = -1;
    if (!engaged) { shift(cancelled ? TouchAction.shiftCancel : TouchAction.shiftUp); return; }
    // The drag replaces the Shift tap: no keyboard step, no capitals, no Caps Lock.
    shift(TouchAction.shiftCancel);
    if (choice) keyboards.select(choice);
  }
  function endDrag() {
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = undefined;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    glowing = false; pull = 0; revealed = false; picked = null; finger = null;
  }
  function page(action: TouchAction, which: 1 | 2) { send(action, which); }
</script>

{#if view}
  <section class="touch-keyboard" aria-label={t('keyboardsHeading')} data-layout={grid ? 'grid4x8' : view.language === 'vi' ? 'ascii+' : view.language}>
    {#each rows as row, rowIndex}
      <div class="row">
        {#each row as key}
          {#if key.code === 56}
            <button type="button" class="key shift" class:pressed={view.uppercase} aria-pressed={view.capsLock}
              aria-label={`${t('nextKeyboard')}: ${keyboards.displayName(keyboards.active)}`}
              class:glowing style:--pull={pull}
              onpointerdown={shiftDown} onpointermove={shiftMove}
              onpointerup={(event) => shiftUp(event)} onpointercancel={(event) => shiftUp(event, true)}>
              <span>{view.capsLock ? '⇪' : '⇧'}</span>
            </button>
          {:else}
            <button type="button" class="key" class:pressed={touching === key.position || pressed.has(key.position)}
              disabled={key.title === null} aria-label={key.title ? `${key.position}: ${key.title}` : key.position}
              onpointerdown={(event) => keyDown(event, key.position)} onpointerup={() => keyUp(key.position, view.page !== 0)}
              onpointercancel={() => { touching = null; }}>
              <span class:small={(key.title?.length ?? 0) > 3}>{key.title === 'Clear' ? t('clear') : key.title ?? ''}</span>
            </button>
          {/if}
        {/each}
        {#if !grid && rowIndex === rows.length - 1}
          <MobileDeleteKey ondelete={() => send(TouchAction.backspace)} pressed={pressed.has('Backspace')} label={t('backspace')} />
          <button type="button" class="key" class:pressed={pressed.has('Enter')} aria-label={t('return')}
            onpointerdown={(event) => event.preventDefault()} onclick={() => send(TouchAction.newline)}><span>↵</span></button>
        {/if}
      </div>
    {/each}
    <div class="row">
      <button type="button" class="key page" class:pressed={view.page === 1} aria-label={t('numbersSymbols')}
        onpointerdown={(event) => { event.preventDefault(); page(TouchAction.pageDown, 1); }} onpointerup={() => page(TouchAction.pageUp, 1)}>123</button>
      <button type="button" class="key page" class:pressed={view.page === 2} aria-label={t('moreSymbols')}
        onpointerdown={(event) => { event.preventDefault(); page(TouchAction.pageDown, 2); }} onpointerup={() => page(TouchAction.pageUp, 2)}>#+=</button>
      <MobileSpaceKey onpress={() => send(TouchAction.space)} ondragstart={() => send(TouchAction.cursorStart)}
        onmove={(steps) => send(TouchAction.cursorMove, steps)} onlines={(lines) => send(TouchAction.cursorLines, lines)}
        ondragend={() => send(TouchAction.cursorEnd)} pressed={pressed.has('Space')} label={t('space')} name={switched} />
      {#if grid}
        <MobileDeleteKey ondelete={() => send(TouchAction.backspace)} pressed={pressed.has('Backspace')} label={t('backspace')} />
        <button type="button" class="key" class:pressed={pressed.has('Enter')} aria-label={t('return')}
          onpointerdown={(event) => event.preventDefault()} onclick={() => send(TouchAction.newline)}><span>↵</span></button>
      {:else}
        <button type="button" class="key" class:pressed={pressed.has(',')} aria-label={t('comma')}
          onpointerdown={(event) => event.preventDefault()} onclick={() => send(TouchAction.literal, 0, marks[0])}><span>{marks[0]}</span></button>
        <button type="button" class="key" class:pressed={pressed.has('.')} aria-label={t('period')}
          onpointerdown={(event) => event.preventDefault()} onclick={() => send(TouchAction.literal, 0, marks[1])}><span>{marks[1]}</span></button>
      {/if}
    </div>
    {#if pull > 0}
      <!-- Keyboard drag selection: every keyboard; ones a Shift tap also reaches are bold and underlined. -->
      <div class="drag-picker" style:opacity={pull} aria-hidden="true">
        <p class="drag-hint">{t('dragToKeyboard')}</p>
        <div class="drag-list" bind:this={list}>
          {#each keyboards.state.profiles as profile, index (profile.id)}
            <div class="drag-row" class:picked={picked === profile.id} class:in-range={keyboards.inShiftRange(profile)}
              data-id={profile.id} bind:this={pickerRows[index]}>
              {profile.id === view.keyboard ? '✓ ' : ''}{keyboards.languageLabel(profile)}
            </div>
          {/each}
        </div>
      </div>
    {/if}
  </section>
{/if}

<style>
  .touch-keyboard {
    position: relative;
    display: flex; flex-direction: column; gap: 5px; padding: 5px; box-sizing: border-box; width: 100%;
    background: var(--background); font: 400 19px/1.1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --keyboard-key-height: 42px;
  }
  .row { display: flex; gap: 5px; min-height: 42px; }
  .key {
    flex: 1 1 0; min-width: 0; min-height: var(--keyboard-key-height); padding: .15rem; touch-action: none;
    border: 1px solid color-mix(in srgb, var(--primary) 55%, transparent); border-radius: 4px;
    color: inherit; background: var(--background); font: inherit; cursor: pointer; user-select: none; -webkit-user-select: none;
  }
  .key:disabled { opacity: .3; cursor: default; }
  .key span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .key span.small { font-size: 11px; }
  .key.pressed, .key:not(:disabled):active { background: var(--primary); color: var(--background); }
  .shift, .page { flex: 1.4 1 0; font-size: 13px; }
  .shift { flex-grow: 2; }
  @media (min-width: 601px) { .touch-keyboard { --keyboard-key-height: 36px; } .row { min-height: 36px; } }
  @media (max-width: 430px) { .touch-keyboard { font-size: 16px; gap: 4px; } .row { gap: 4px; } }
  /* A held Shift glows outward: a ring keeps leaving its border, and widens as the finger pulls out. */
  .shift { position: relative; overflow: visible; }
  .shift.glowing::before, .shift.glowing::after {
    content: ''; position: absolute; inset: -1px; border-radius: 4px; pointer-events: none;
    border: 2px solid var(--primary);
  }
  .shift.glowing::before { animation: shift-ring .9s ease-out infinite; }
  .shift.glowing::after {
    border-width: calc(2px + 3px * var(--pull, 0)); transform: scale(calc(1 + .25 * var(--pull, 0)));
    animation: shift-halo .9s ease-in-out infinite alternate;
  }
  @keyframes shift-ring { from { transform: scale(1); opacity: .9; } to { transform: scale(1.35); opacity: 0; } }
  @keyframes shift-halo {
    from { box-shadow: 0 0 3px color-mix(in srgb, var(--primary) 80%, transparent); }
    to { box-shadow: 0 0 12px color-mix(in srgb, var(--primary) 80%, transparent); }
  }
  .drag-picker {
    position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; gap: 4px; padding: 5px;
    box-sizing: border-box; background: var(--background); pointer-events: none;
  }
  .drag-hint { margin: 0; text-align: center; font-size: 12px; opacity: .65; }
  .drag-list { flex: 1 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; scrollbar-width: none; }
  .drag-row {
    flex: 0 0 auto; display: flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 .5rem;
    border: 1px solid color-mix(in srgb, var(--primary) 55%, transparent); border-radius: 4px; font-size: 17px;
  }
  .drag-row.in-range { font-weight: 700; text-decoration: underline; text-underline-offset: .2em; }
  .drag-row.picked { background: var(--primary); color: var(--background); }
</style>
