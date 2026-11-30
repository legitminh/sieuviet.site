<script lang="ts">
  // Hold space and drag: the caret follows the finger, letter by letter.
  import { onMount } from 'svelte';
  import { Loop, during, track } from './loop.svelte';
  import { tt } from './copy';
  import Controls from './Controls.svelte';
  const loop = new Loop(7, 2.4);
  onMount(() => loop.start());
  const line = 'xin chào việt nam';
  let t = $derived(loop.time);
  // Finger offset across the space bar, in letters moved from the end.
  let back = $derived(Math.round(track(t, [[1.2, 0], [3.2, 9], [4.2, 9], [5.4, 4]])));
  let caret = $derived(line.length - back);
  let held = $derived(during(t, [.8, 5.8]));
  let finger = $derived(50 - back * 3.5);
</script>

<div class="demo">
  <p class="text"><span>{line.slice(0, caret)}</span><span class="caret"></span><span>{line.slice(caret)}</span></p>
  <div class="bar">
    <span class="space" class:held>{held ? '◀ ▶' : tt('spaceLabel')}</span>
    {#if t >= .5 && t < 6.2}<span class="finger" class:held style:left="{finger}%"></span>{/if}
  </div>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .text { margin: 0; padding: .3rem .5rem; border: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); border-radius: 4px;
    font: 18px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre; overflow: hidden; }
  .caret { display: inline-block; width: 2px; height: 1.1em; margin: 0 -1px; vertical-align: text-bottom; background: currentColor; }
  .bar { position: relative; display: flex; justify-content: center; }
  .space { width: 70%; height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 5px; font-size: 13px;
    border: 1px solid color-mix(in srgb, var(--primary) 50%, transparent); transition: background .15s, color .15s; }
  .space.held { background: color-mix(in srgb, var(--primary) 18%, transparent); }
  .finger { position: absolute; top: 19px; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%;
    border: 2px solid var(--primary); background: color-mix(in srgb, var(--primary) 15%, transparent); pointer-events: none; }
  .finger.held { background: color-mix(in srgb, var(--primary) 45%, transparent); }
</style>
