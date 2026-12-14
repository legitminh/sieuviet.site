<script lang="ts">
  // A keyboard typing by itself. It runs its own copy of the shared core with one
  // keyboard's settings, so every label, key position and output here is what that
  // keyboard really does. A dot moves to each key, the key presses, the labels change.
  import { onMount, tick, untrack } from 'svelte';
  import { base } from '$app/paths';
  import type { CoreKey, CoreState } from '../core/bridge';
  import { DemoSession, coreBytes, type DemoKeyboard, type DemoStep } from './demo-core';
  import { prefersReducedMotion } from './loop.svelte';
  import { tt, type TutorialKey } from './copy';
  import Controls from './Controls.svelte';

  let { keyboard, script, title = '', controls = true, glide = false }: {
    keyboard: DemoKeyboard;
    script: DemoStep[];
    /** A short heading over this keyboard, when several are compared. */
    title?: string;
    controls?: boolean;
    /** One finger slides through the keys without lifting, leaving its trail. */
    glide?: boolean;
  } = $props();

  let session: DemoSession | null = null;
  let view = $state.raw<CoreState | null>(null);
  let text = $state('');
  let marked = $state('');
  let index = $state(0);
  let aim = $state<{ position: string; caption: string } | null>(null);
  let pressed = $state<string | null>(null);
  let playing = $state(false);
  let failed = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let board = $state<HTMLElement>();
  let dot = $state<{ x: number; y: number } | null>(null);
  let trail = $state<{ x: number; y: number }[]>([]);
  const keys = new Map<string, HTMLElement>();

  const mark = $derived(script.find((step): step is { literal: string } => 'literal' in step)?.literal);
  /** Each row's indent in key units: none in aligned columns; staggered rows sit like Apple's Telex layout
   *  (a…l half a key in, z…m after Shift and its gap). VNI's digit row stays at the edge. */
  const indent = (rowIndex: number, count: number) => {
    if (view?.arrangement !== 'staggered') return 0;
    const letter = rowIndex - (count - 3);
    return letter === 1 ? view.staggered.rowInsets[1] : letter === 2 ? view.staggered.units.shift + view.staggered.sideGap : 0;
  };
  const tones = new Set(['∅', '´', '`', '̉', '~', '.', 'ngang', 'sắc', 'huyền', 'hỏi', 'ngã', 'nặng']);
  /** The tone marks alone are hard to read; show them on a dotted circle. */
  const label = (key: CoreKey) => key.title === null ? '' : key.title.length === 1 && /\p{M}/u.test(key.title) ? `◌${key.title}`
    : key.title === 'Clear' ? '⌫' : key.title;

  function register(node: HTMLElement, position: string) {
    keys.set(position, node);
    return { update(next: string) { keys.delete(position); keys.set(next, node); position = next; }, destroy() { if (keys.get(position) === node) keys.delete(position); } };
  }
  function sync() {
    if (!session) return;
    view = session.state();
    text = session.text;
    marked = session.marked;
  }
  /** Where the step goes, and the caption naming the choice. */
  function plan(step: DemoStep) {
    if (!session || !view) return null;
    if ('space' in step) return { position: 'space', caption: tt('pressSpace') };
    if ('literal' in step) return { position: 'mark', caption: `${tt('pressMark')}: ${step.literal}` };
    const key = session.target(step);
    if (!key || key === 'space') return null;
    const phase = (['phase0', 'phase1', 'phase2', 'phase3'] as TutorialKey[])[view.phase] ?? 'phase0';
    return { position: key.position, caption: `${tt(phase)}: ${label(key)}` };
  }
  async function place() {
    await tick();
    const node = aim && keys.get(aim.position);
    if (!node || !board) { dot = null; return; }
    const box = board.getBoundingClientRect(), rect = node.getBoundingClientRect();
    // Just below the key's centre, so the label it is about to press stays readable.
    dot = { x: rect.left - box.left + rect.width * .62, y: rect.top - box.top + rect.height * .95 };
    if (glide) trail = [...trail, dot];
  }
  function press() {
    const step = script[index];
    if (!session || !step) return;
    const position = aim?.position ?? null;
    session.press(step);
    sync();
    pressed = position;
    setTimeout(() => { if (pressed === position) pressed = null; }, 220);
    index++;
  }
  function restartText() {
    session?.reset();
    index = 0;
    aim = null;
    trail = [];
    sync();
  }
  /** One step: aim, press, then the next; after the last, a pause and the next pass. */
  function run() {
    clearTimeout(timer);
    if (!playing) return;
    if (index >= script.length) {
      aim = null;
      timer = setTimeout(() => { restartText(); run(); }, 2200);
      return;
    }
    aim = plan(script[index]);
    void place();
    timer = setTimeout(() => {
      press();
      timer = setTimeout(run, 380);
    }, aim ? 650 : 0);
  }
  function play() { if (playing) return; playing = true; if (index >= script.length) restartText(); run(); }
  function pause() { playing = false; clearTimeout(timer); }
  function step() {
    pause();
    if (index >= script.length) restartText();
    aim = plan(script[index]);
    void place();
    setTimeout(press, 250);
  }

  onMount(() => {
    let alive = true;
    coreBytes(`${base}/core/sieuviet.wasm`).then((bytes) => DemoSession.create(bytes, $state.snapshot(keyboard))).then((created) => {
      if (!alive) return;
      session = created;
      sync();
      if (!prefersReducedMotion()) play();
      else { aim = plan(script[0]); void place(); }
    }, (error) => { console.error('tutorial demo failed', error); failed = true; });
    const resize = () => { trail = []; void place(); };
    addEventListener('resize', resize);
    return () => { alive = false; pause(); removeEventListener('resize', resize); };
  });
  // A changed setting (for example the output) replays the demo with it.
  $effect(() => {
    const next = $state.snapshot(keyboard);
    untrack(() => {
      if (!session) return;
      session.configure(next);
      restartText();
      if (playing) run();
    });
  });
</script>

<div class="typing-demo" aria-hidden={!controls ? 'true' : undefined}>
  {#if title}<p class="title">{title}</p>{/if}
  {#if failed}<p class="note">{tt('failed')}</p>
  {:else if !view}<p class="note loading" class:controls>{tt('loading')}</p>
  {:else}
    <p class="text" aria-label={tt('typed')}>{text}<u>{marked}</u><span class="caret"></span></p>
    <p class="caption" aria-live="off">{aim?.caption ?? ' '}</p>
    <div class="board" bind:this={board} data-layout={view.input} data-arrangement={view.arrangement}>
      {#each view.rows as row, rowIndex}
        <div class="row keys" style:--indent={indent(rowIndex, view.rows.length)}>
          {#each row as key (key.position)}
            {#if key.code === 56}
              <span class="key shift" use:register={key.position}>⇧</span>
            {:else}
              <span class="key" class:off={key.title === null} class:tone={tones.has(key.title ?? '')}
                class:aim={aim?.position === key.position} class:down={pressed === key.position}
                use:register={key.position}>{label(key)}</span>
            {/if}
          {/each}
        </div>
      {/each}
      <div class="row">
        <span class="key space" class:aim={aim?.position === 'space'} class:down={pressed === 'space'} use:register={'space'}>{tt('spaceLabel')}</span>
        {#if mark}<span class="key" class:aim={aim?.position === 'mark'} class:down={pressed === 'mark'} use:register={'mark'}>{mark}</span>{/if}
      </div>
      {#if glide && trail.length > 1}
        <svg class="trail" aria-hidden="true"><polyline points={trail.map(({ x, y }) => `${x},${y}`).join(' ')} /></svg>
      {/if}
      {#if dot}<span class="finger" style:left="{dot.x}px" style:top="{dot.y}px"></span>{/if}
    </div>
    {#if controls}<Controls {playing} toggle={() => playing ? pause() : play()} restart={() => { pause(); restartText(); play(); }} {step} />{/if}
  {/if}
</div>

<style>
  .typing-demo { display: flex; flex-direction: column; gap: .35rem; min-width: 0; }
  .title { margin: 0; font-weight: 700; font-size: .9em; }
  .note { margin: 0; opacity: .7; }
  /* Room for the keyboard to come, so a page that opens further down does not move when it arrives. */
  .loading { min-height: 234px; }
  .loading.controls { min-height: calc(240px + var(--min-box)); }
  .text { margin: 0; min-height: 1.5em; padding: .3rem .5rem; border: 1px solid color-mix(in srgb, var(--primary) 35%, transparent);
    border-radius: 4px; font: 400 18px/1.4 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
  .text u { text-underline-offset: .2em; }
  .caret { display: inline-block; width: 2px; height: 1.1em; margin-left: 1px; vertical-align: text-bottom; background: currentColor; animation: blink 1s steps(1) infinite; }
  .caption { margin: 0; font-size: .85em; opacity: .8; min-height: 1.3em; }
  .board { position: relative; display: flex; flex-direction: column; gap: 4px; padding: 4px; border-radius: 6px;
    background: color-mix(in srgb, var(--primary) 6%, var(--background)); font: 400 15px/1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; user-select: none; }
  .row { display: flex; gap: 4px; }
  .key { flex: 1 1 0; min-width: 0; height: 34px; display: flex; align-items: center; justify-content: center; overflow: hidden; white-space: nowrap;
    border: 1px solid color-mix(in srgb, var(--primary) 45%, transparent); border-radius: 4px; background: var(--background);
    transition: background .12s, color .12s, box-shadow .2s; }
  /* Letter rows: every key one unit of a 10-unit row, so columns line up (or stagger by --indent units). */
  .row.keys .key { box-sizing: border-box; --unit: calc((100% - 9 * var(--gap, 4px)) / 10); flex: 0 0 var(--unit); }
  .row.keys .key:first-child { margin-left: calc(var(--indent, 0) * (var(--unit) + var(--gap, 4px))); }
  .key.tone { font-size: 1.05em; }
  .key.off { opacity: .25; }
  .key.shift { flex-grow: 1.6; opacity: .6; }
  .key.space { flex-grow: 5; font-size: 12px; opacity: .85; }
  .key.aim { box-shadow: 0 0 0 2px var(--primary); }
  .key.down { background: var(--primary); color: var(--background); }
  .finger { position: absolute; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%; pointer-events: none;
    background: color-mix(in srgb, var(--primary) 30%, transparent); border: 2px solid var(--primary);
    transition: left .4s cubic-bezier(.3,.7,.2,1), top .4s cubic-bezier(.3,.7,.2,1); }
  .trail { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
  .trail polyline { fill: none; stroke: var(--primary); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; opacity: .35; }
  @keyframes blink { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .finger { transition: none; } .caret { animation: none; } }
  @media (max-width: 430px) { .key { height: 30px; font-size: 12px; } .row, .board { gap: 3px; --gap: 3px; } }
</style>
