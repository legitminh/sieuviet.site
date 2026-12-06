<script lang="ts">
  // The on-screen keyboard of the testing ground. Rows, key titles, Shift (tap for the next
  // character, double tap for Caps Lock, hold while typing), the globe and the 123 layer all
  // come from the shared core, as on the iOS keyboard. This view only draws them and reports touches.
  //
  // Touch screens get the touch layout (every key one unit of a 10-unit row, space two):
  //     q w e r t y u i o p
  //     a s d f g h j k l ⏎
  //     ⇧ z x c v b n m , ⌫
  //     123 🌐 ← → [space] ↓ ↑ [ ]
  // Computers get the guide: character keys only, q, a and z in one column (no Shift).
  import { onDestroy } from 'svelte';
  import { TouchAction, type CoreKey, type ShiftedKey } from './core/bridge';
  import { core } from './core/core.svelte';
  import { keyboards } from './keyboards.svelte';
  import { t } from './copy.svelte';
  import MobileSpaceKey from './MobileSpaceKey.svelte';
  import MobileDeleteKey from './MobileDeleteKey.svelte';

  let { send, pressed = new Set<string>(), computer = false }: {
    /** Sends a touch to the core through the textbox. */
    send: (action: TouchAction, argument?: number, text?: string) => void;
    /** Physical keys held down, by position, to light their on-screen keys. */
    pressed?: Set<string>;
    /** A computer: draw the guide (character keys only) instead of the touch keyboard. */
    computer?: boolean;
  } = $props();

  let view = $derived(core.state);
  let grid = $derived(view?.input === 'grid4x8' && !view.ascii);
  let symbols = $derived(view?.page === 1);
  /** The touch letter rows (VNI's digit row first); the 4×8 grid's own rows. */
  let letterRows = $derived(view?.rows ?? []);
  /** The z…m row starts with Shift and ends with comma and Backspace; the a…l row ends with Enter. */
  let lastLetterRow = $derived(letterRows.length - 1);
  let guideColumns = $derived(Math.max(1, ...(view?.guide ?? []).map((row) => row.length)));
  // Name the keyboard in the space bar when it appears and after the globe or switch key moves to it, as on iOS.
  let switched = $state<{ text: string } | null>(null);
  let lastKeyboard: string | undefined;
  $effect(() => {
    const id = view?.keyboard;
    if (!id || id === lastKeyboard) return;
    const profile = keyboards.state.profiles.find((entry) => entry.id === id);
    if (profile) switched = { text: keyboards.languageLabel(profile) };
    lastKeyboard = id;
  });

  let board = $state<HTMLElement>();
  /** The key under a finger (letters, symbols, comma, brackets), by an id unique on the board. */
  let touching = $state<string | null>(null);
  /** The pressed-key preview: an enlarged copy of the key beside it, inside the keyboard. */
  let preview = $state<{ text: string; left: number; top: number; width: number; height: number } | null>(null);

  function showPreview(element: Element | null, text: string) {
    if (computer || !element || !board || !text) { preview = null; return; }
    const box = board.getBoundingClientRect(), rect = element.getBoundingClientRect();
    const width = rect.width * 1.6, height = rect.height * 1.6, gap = 4;
    // Keys in the right half preview to their left; keys in the left half to their right.
    const right = rect.left + rect.width / 2 > box.left + box.width / 2;
    let left = right ? rect.left - box.left - gap - width : rect.right - box.left + gap;
    left = Math.max(0, Math.min(box.width - width, left));
    // Centred on the key, then moved vertically to stay inside the keyboard.
    let top = rect.top - box.top + rect.height / 2 - height / 2;
    top = Math.max(0, Math.min(box.height - height, top));
    preview = { text, left, top, width, height };
  }
  function release() { touching = null; preview = null; }

  /** A typing key: press shows it, release types it. */
  function keyDown(event: PointerEvent, id: string, text: string) {
    event.preventDefault();
    // While the keyboard list shows, other fingers do nothing.
    if (pull > 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    touching = id;
    showPreview(event.currentTarget as Element, text);
  }
  function keyUp(id: string, type: () => void) {
    if (touching !== id) return;
    release();
    type();
  }
  const letter = (key: CoreKey) => () => send(TouchAction.key, 0, key.position);
  const literal = (text: string) => () => send(TouchAction.literal, 0, text);
  const shifted = (key: ShiftedKey) => () => send(TouchAction.shiftedKey, 0, key);
  const title = (key: CoreKey) => key.title === 'Clear' ? t('clear') : key.title ?? key.faded ?? '';

  // Shift: an ordinary Shift. The core counts taps, double taps and holds.
  let shiftPointer = -1;
  function shiftDown(event: PointerEvent) {
    event.preventDefault();
    if (pull > 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    shiftPointer = event.pointerId;
    send(TouchAction.shiftDown);
  }
  function shiftUp(event: PointerEvent, cancelled = false) {
    if (event.pointerId !== shiftPointer) return;
    shiftPointer = -1;
    send(cancelled ? TouchAction.shiftCancel : TouchAction.shiftUp);
  }

  // The 123 key: tap for the symbol layer (tap again for letters), or press, slide onto a
  // symbol and let go to type it and come straight back to the letters.
  let pagePointer = -1;
  let slideTarget: HTMLElement | null = null;
  function pageDown(event: PointerEvent) {
    event.preventDefault();
    if (pull > 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    pagePointer = event.pointerId;
    slideTarget = null;
    send(TouchAction.pageDown, 1);
  }
  function pageMove(event: PointerEvent) {
    if (event.pointerId !== pagePointer) return;
    const under = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-symbol]') ?? null;
    if (under === slideTarget) return;
    slideTarget = under;
    touching = under ? `symbol:${under.dataset.symbol}` : null;
    showPreview(under, under?.dataset.symbol ?? '');
  }
  function pageUp(event: PointerEvent, cancelled = false) {
    if (event.pointerId !== pagePointer) return;
    pagePointer = -1;
    const symbol = !cancelled ? slideTarget?.dataset.symbol : undefined;
    slideTarget = null;
    release();
    if (symbol) send(TouchAction.literal, 0, symbol);
    send(TouchAction.pageUp, 1);
  }

  // Arrows: one step on touch, then repeats that speed up to a terminal rate (ArrowKeyRepeat in the core).
  const arrowRepeat = { initialDelay: .35, startInterval: .11, terminalInterval: .022, accelerationSeconds: 1.4 };
  const repeatInterval = (held: number) => {
    const p = Math.min(1, Math.max(0, (held - arrowRepeat.initialDelay) / arrowRepeat.accelerationSeconds));
    return arrowRepeat.startInterval + (arrowRepeat.terminalInterval - arrowRepeat.startInterval) * p * (2 - p);
  };
  let arrowTimer: ReturnType<typeof setTimeout> | undefined;
  let arrowHeld = $state<string | null>(null);
  function arrowDown(event: PointerEvent, name: string, action: TouchAction, step: number) {
    event.preventDefault();
    if (pull > 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    stopArrow();
    arrowHeld = name;
    const start = performance.now();
    send(action, step);
    const repeat = () => {
      send(action, step);
      arrowTimer = setTimeout(repeat, repeatInterval((performance.now() - start) / 1000) * 1000);
    };
    arrowTimer = setTimeout(repeat, arrowRepeat.initialDelay * 1000);
  }
  function stopArrow() {
    if (arrowTimer) clearTimeout(arrowTimer);
    arrowTimer = undefined;
    arrowHeld = null;
  }
  onDestroy(() => { stopArrow(); endDrag(); });

  // Keyboard drag selection, as on iOS: a held globe glows outward; pulling out of it
  // (against some resistance) fades in every keyboard over the keys. Let go on one to pick it.
  // Same numbers as ShiftDragReveal in the core.
  const deadZone = 8, travel = 70, scrollBand = 40, maxScrollStep = 9, holdSeconds = 0.2;
  let globeRect: DOMRect | null = null;
  let globePointer = -1;
  let glowing = $state(false);
  let pull = $state(0);
  let revealed = $state(false);
  let picked = $state<string | null>(null);
  let finger: { x: number; y: number } | null = null;
  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;
  let list = $state<HTMLElement>();
  let pickerRows: HTMLElement[] = $state([]);
  let dragAvailable = $derived(keyboards.state.keyboardDragSelection && keyboards.state.profiles.length > 1);

  function globeDown(event: PointerEvent) {
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture(event.pointerId);
    globePointer = event.pointerId;
    globeRect = target.getBoundingClientRect();
    endDrag();
    if (dragAvailable) holdTimer = setTimeout(() => { if (globePointer >= 0) glowing = true; }, holdSeconds * 1000);
  }
  function globeMove(event: PointerEvent) {
    if (event.pointerId !== globePointer || !globeRect || !dragAvailable) return;
    const r = globeRect;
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
  function globeUp(event: PointerEvent, cancelled = false) {
    if (event.pointerId !== globePointer) return;
    const engaged = pull > 0;
    const choice = revealed ? picked : null;
    endDrag();
    globePointer = -1;
    // A tap (or a hold that never left the key) moves to the next keyboard; a drag picks from the list.
    if (!engaged) { if (!cancelled) send(TouchAction.nextKeyboard); return; }
    if (choice) keyboards.select(choice);
  }
  function endDrag() {
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = undefined;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    glowing = false; pull = 0; revealed = false; picked = null; finger = null;
  }
</script>

{#snippet charKey(id: string, text: string, label: string, type: () => void, lit: boolean, symbol?: string, disabled = false, faded = false)}
  <button type="button" class="key" class:pressed={touching === id || lit} class:faded {disabled} aria-label={label}
    data-symbol={symbol}
    onpointerdown={(event) => keyDown(event, id, text)} onpointerup={() => keyUp(id, type)}
    onpointercancel={release}>
    <span class:small={[...text].length > 3}>{text}</span>
  </button>
{/snippet}

{#snippet coreKey(key: CoreKey)}
  {@render charKey(`key:${key.position}`, title(key), key.title ? `${key.position}: ${key.title}` : key.position, letter(key),
    pressed.has(key.position), undefined, key.title === null, key.title === null && !!key.faded)}
{/snippet}

{#snippet shiftKey()}
  <button type="button" class="key shift" class:pressed={view?.uppercase} aria-pressed={view?.capsLock ? 'true' : view?.uppercase ? 'mixed' : 'false'}
    aria-label={t('shift')}
    onpointerdown={shiftDown} onpointerup={(event) => shiftUp(event)} onpointercancel={(event) => shiftUp(event, true)}>
    <span>{view?.capsLock ? '⇪' : '⇧'}</span>
  </button>
{/snippet}

{#snippet arrow(name: string, glyph: string, label: string, action: TouchAction, step: number)}
  <button type="button" class="key arrow" class:pressed={arrowHeld === name || pressed.has(name)} aria-label={label}
    onpointerdown={(event) => arrowDown(event, name, action, step)} onpointerup={stopArrow} onpointercancel={stopArrow}
    onlostpointercapture={stopArrow}><span>{glyph}</span></button>
{/snippet}

{#snippet enter()}
  <button type="button" class="key" class:pressed={pressed.has('Enter')} aria-label={t('return')}
    onpointerdown={(event) => event.preventDefault()} onclick={() => send(TouchAction.newline)}><span>⏎</span></button>
{/snippet}

{#snippet bottomRow()}
  <div class="row bottom" style:--columns={grid && !symbols ? 11 : 10}>
    <button type="button" class="key page" class:pressed={symbols} aria-label={t('numbersSymbols')}
      onpointerdown={pageDown} onpointermove={pageMove} onpointerup={(event) => pageUp(event)}
      onpointercancel={(event) => pageUp(event, true)}>123</button>
    {#if symbols}
      {#each view?.symbolBottom ?? [] as symbol}
        {@render charKey(`symbol:${symbol}`, symbol, symbol, literal(symbol), pressed.has(symbol), symbol)}
      {/each}
    {:else}
      <button type="button" class="key globe" class:glowing style:--pull={pull}
        aria-label={`${t('nextKeyboard')}: ${view?.nextKeyboard ?? ''}`}
        onpointerdown={globeDown} onpointermove={globeMove}
        onpointerup={(event) => globeUp(event)} onpointercancel={(event) => globeUp(event, true)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" />
          <path d="M3 12h18M4.6 7.5h14.8M4.6 16.5h14.8" /></svg>
      </button>
      {@render arrow('ArrowLeft', '←', t('cursorLeft'), TouchAction.arrow, -1)}
      {@render arrow('ArrowRight', '→', t('cursorRight'), TouchAction.arrow, 1)}
      <MobileSpaceKey onpress={() => send(TouchAction.space)} ondragstart={() => send(TouchAction.cursorStart)}
        onmove={(steps) => send(TouchAction.cursorMove, steps)} onlines={(lines) => send(TouchAction.cursorLines, lines)}
        ondragend={() => send(TouchAction.cursorEnd)} pressed={pressed.has('Space')} label={t('space')} name={switched} />
      {@render arrow('ArrowDown', '↓', t('cursorDown'), TouchAction.arrowLines, 1)}
      {@render arrow('ArrowUp', '↑', t('cursorUp'), TouchAction.arrowLines, -1)}
      {#if grid}
        <!-- The 4×8 grid has no comma row: Backspace and Enter end its bottom row instead of the brackets. -->
        <MobileDeleteKey ondelete={() => send(TouchAction.backspace)} pressed={pressed.has('Backspace')} label={t('backspace')} />
        {@render enter()}
      {:else}
        {@render charKey('bracketLeft', view?.touchText.bracketLeft ?? '[', view?.touchText.bracketLeft ?? '[', shifted('bracketLeft'), pressed.has('['))}
        {@render charKey('bracketRight', view?.touchText.bracketRight ?? ']', view?.touchText.bracketRight ?? ']', shifted('bracketRight'), pressed.has(']'))}
      {/if}
    {/if}
  </div>
{/snippet}

{#if view}
  {#if computer}
    <!-- The computer guide: character keys only, in aligned columns (q, a and z share one). -->
    <section class="touch-keyboard guide" aria-label={t('keyboardsHeading')} style:--columns={guideColumns}
      data-layout={grid ? 'grid4x8' : view.language === 'vi' ? 'ascii+' : view.language}>
      {#each view.guide as row}
        <div class="row">
          {#each row as key}
            {#if key.code === 56}<span class="spacer"></span>{:else}{@render coreKey(key)}{/if}
          {/each}
        </div>
      {/each}
    </section>
  {:else}
    <section class="touch-keyboard" aria-label={t('keyboardsHeading')} bind:this={board}
      data-layout={grid ? 'grid4x8' : view.language === 'vi' ? 'ascii+' : view.language}>
      {#if symbols}
        {#each view.symbolRows as row}
          <div class="row">
            {#each [...row] as symbol}
              {@render charKey(`symbol:${symbol}`, symbol, symbol, literal(symbol), pressed.has(symbol), symbol)}
            {/each}
          </div>
        {/each}
      {:else if grid}
        {#each letterRows as row}
          <div class="row" style:--columns={row.length}>
            {#each row as key}{#if key.code === 56}{@render shiftKey()}{:else}{@render coreKey(key)}{/if}{/each}
          </div>
        {/each}
      {:else}
        {#each letterRows as row, rowIndex}
          <div class="row">
            {#if rowIndex === lastLetterRow}{@render shiftKey()}{/if}
            {#each row as key}{@render coreKey(key)}{/each}
            {#if rowIndex === lastLetterRow - 1}{@render enter()}{/if}
            {#if rowIndex === lastLetterRow}
              {@render charKey('comma', view.touchText.comma, t('comma'), shifted('comma'), pressed.has(','))}
              <MobileDeleteKey ondelete={() => send(TouchAction.backspace)} pressed={pressed.has('Backspace')} label={t('backspace')} />
            {/if}
          </div>
        {/each}
      {/if}
      {@render bottomRow()}
      {#if preview}
        <!-- The pressed key, enlarged beside itself (left of keys in the right half, right of the others). -->
        <span class="key preview" aria-hidden="true" style:left="{preview.left}px" style:top="{preview.top}px"
          style:width="{preview.width}px" style:height="{preview.height}px"><span>{preview.text}</span></span>
      {/if}
      {#if pull > 0}
        <!-- Keyboard drag selection: every keyboard; ones the globe also reaches are bold and underlined. -->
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
{/if}

<style>
  .touch-keyboard {
    position: relative;
    display: flex; flex-direction: column; gap: 5px; padding: 5px; box-sizing: border-box; width: 100%;
    background: var(--background); font: 400 19px/1.1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --keyboard-key-height: 42px;
  }
  /* Every key is one unit of a 10-unit row; space spans two. Rows that end early leave the rest empty. */
  .row { display: grid; grid-template-columns: repeat(var(--columns, 10), minmax(0, 1fr)); gap: 5px; min-height: 42px; }
  .key {
    min-width: 0; min-height: var(--keyboard-key-height); padding: .15rem; touch-action: none;
    border: 1px solid color-mix(in srgb, var(--primary) 55%, transparent); border-radius: 4px;
    color: inherit; background: var(--background); font: inherit; text-align: center; cursor: pointer; user-select: none; -webkit-user-select: none;
  }
  .key:disabled { opacity: .3; cursor: default; }
  /* A key that keeps its label but cannot be typed now (Shuangpin finals that cannot follow the initial). */
  .key.faded:disabled { opacity: .35; }
  .key span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .key span.small { font-size: 11px; }
  .key.pressed, .key:not(:disabled):active { background: var(--primary); color: var(--background); }
  .shift, .arrow { font-size: 15px; }
  .page { font-size: 12px; }
  .spacer { min-height: var(--keyboard-key-height); }
  .globe svg { width: 20px; height: 20px; display: block; margin: auto; fill: none; stroke: currentColor; stroke-width: 1.5; }
  @media (min-width: 601px) { .touch-keyboard { --keyboard-key-height: 36px; } .row { min-height: 36px; } }
  @media (max-width: 430px) { .touch-keyboard { font-size: 16px; gap: 4px; padding: 4px 3px; } .row { gap: 4px; } .page { font-size: 11px; } }
  /* The pressed-key preview: an enlarged copy of the key, beside it, over the keyboard. */
  .preview {
    position: absolute; z-index: 1; display: flex; align-items: center; justify-content: center; pointer-events: none;
    box-sizing: border-box; font-size: 1.6em;
  }
  /* A held globe glows outward: a ring keeps leaving its border, and widens as the finger pulls out. */
  .globe { position: relative; overflow: visible; }
  .globe.glowing::before, .globe.glowing::after {
    content: ''; position: absolute; inset: -1px; border-radius: 4px; pointer-events: none;
    border: 2px solid var(--primary);
  }
  .globe.glowing::before { animation: globe-ring .9s ease-out infinite; }
  .globe.glowing::after {
    border-width: calc(2px + 3px * var(--pull, 0)); transform: scale(calc(1 + .25 * var(--pull, 0)));
    animation: globe-halo .9s ease-in-out infinite alternate;
  }
  @keyframes globe-ring { from { transform: scale(1); opacity: .9; } to { transform: scale(1.35); opacity: 0; } }
  @keyframes globe-halo {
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
