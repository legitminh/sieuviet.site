<script lang="ts">
  // Your keyboard list with the switch key (or the globe) pressed through it: each press
  // selects the next, and the last wraps to the first.
  import { onMount, untrack } from 'svelte';
  import { Loop, during } from './loop.svelte';
  import { tt } from './copy';
  import Controls from './Controls.svelte';
  let { names, labels = names, active = 0, cap = '⇧' }: { names: string[]; labels?: string[]; active?: number;
    /** The switch key's cap ("⇧" by default), or the globe on touch screens. */
    cap?: string } = $props();
  const beat = 1.4;
  // Built once: the list's length when the tutorial opens.
  const loop = new Loop(Math.max(2, untrack(() => names.length)) * beat, 0);
  onMount(() => loop.start());
  let taps = $derived(Math.floor(loop.time / beat));
  let current = $derived((active + taps) % Math.max(1, names.length));
  let down = $derived(during(loop.time % beat, [beat - .3, beat - .1]));
</script>

<div class="demo">
  <div class="stage">
    <span class="key" class:down class:long={[...cap].length > 3}>{cap}</span>
    <ol>
      {#each names as name, index}<li class:current={index === current}>{index === current ? '✓ ' : ''}{name}</li>{/each}
    </ol>
  </div>
  <!-- After each switch the space bar names the keyboard for a moment. -->
  <span class="space" class:flash={taps > 0 && (loop.time % beat) < 1.1}>{taps > 0 && (loop.time % beat) < 1.1 ? labels[current] : tt('spaceLabel')}</span>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .stage { display: flex; align-items: flex-start; gap: 1rem; }
  .key { width: 64px; height: 38px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 5px;
    border: 1px solid color-mix(in srgb, var(--primary) 50%, transparent); font-size: 18px; transition: background .1s, color .1s; }
  .key.long { width: auto; min-width: 64px; padding: 0 .4rem; font-size: 13px; }
  .key.down { background: var(--primary); color: var(--background); }
  ol { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; flex: 1 1 auto; }
  li { font-size: 15px; line-height: 1.3; padding: .25rem .5rem; border-radius: 4px; border: 1px solid color-mix(in srgb, var(--primary) 25%, transparent); transition: border-color .15s; }
  .space { align-self: center; width: 70%; height: 36px; display: flex; align-items: center; justify-content: center; border-radius: 5px; font-size: 13px;
    border: 1px solid color-mix(in srgb, var(--primary) 50%, transparent); transition: border-color .2s; }
  .space.flash { border-color: var(--primary); font-weight: 700; }
  li.current { border-color: var(--primary); font-weight: 700; }
</style>
