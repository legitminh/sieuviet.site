<script lang="ts">
  // Your keyboard list with Shift tapping through it: each tap selects the next, and
  // the last wraps to the first.
  import { onMount, untrack } from 'svelte';
  import { Loop, during } from './loop.svelte';
  import Controls from './Controls.svelte';
  let { names, active = 0 }: { names: string[]; active?: number } = $props();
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
    <span class="key" class:down>⇧</span>
    <ol>
      {#each names as name, index}<li class:current={index === current}>{index === current ? '✓ ' : ''}{name}</li>{/each}
    </ol>
  </div>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .stage { display: flex; align-items: flex-start; gap: 1rem; }
  .key { width: 64px; height: 38px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 5px;
    border: 1px solid color-mix(in srgb, var(--primary) 50%, transparent); font-size: 18px; transition: background .1s, color .1s; }
  .key.down { background: var(--primary); color: var(--background); }
  ol { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; flex: 1 1 auto; }
  li { padding: .25rem .5rem; border-radius: 4px; border: 1px solid color-mix(in srgb, var(--primary) 25%, transparent); transition: border-color .15s; }
  li.current { border-color: var(--primary); font-weight: 700; }
</style>
