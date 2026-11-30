<script lang="ts">
  // Hold space and drag: sideways moves the caret letter by letter, up and down line by line.
  import { onMount } from 'svelte';
  import { Loop, during, track } from './loop.svelte';
  import { tt } from './copy';
  import Controls from './Controls.svelte';
  const loop = new Loop(8, 2.4);
  onMount(() => loop.start());
  const lines = ['xin chào', 'việt nam', 'siêu việt'];
  let t = $derived(loop.time);
  // Finger offset: x in letters moved left, y in lines moved up.
  let x = $derived(track(t, [[1.2, 0], [2.6, 5], [6.2, 5], [6.8, 2]]));
  let y = $derived(track(t, [[3.0, 0], [3.8, 1], [4.4, 1], [5.2, 2]]));
  let line = $derived(lines.length - 1 - Math.round(y));
  let column = $derived(Math.max(0, Math.min(lines[line].length, lines[lines.length - 1].length - Math.round(x))));
  let held = $derived(during(t, [.8, 7.2]));
</script>

<div class="demo">
  <div class="text">
    {#each lines as text, index}
      <p>{#if index === line}{text.slice(0, column)}<span class="caret"></span>{text.slice(column)}{:else}{text}{/if}</p>
    {/each}
  </div>
  <div class="bar">
    <span class="space" class:held>{held ? '◀ ▲ ▼ ▶' : tt('spaceLabel')}</span>
    {#if t >= .5 && t < 7.6}<span class="finger" class:held style:left="{50 - x * 4}%" style:top="{19 - y * 14}px"></span>{/if}
  </div>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .text { padding: .3rem .5rem; border: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); border-radius: 4px; }
  .text p { margin: 0; font: 18px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre; }
  .caret { display: inline-block; width: 2px; height: 1.1em; margin: 0 -1px; vertical-align: text-bottom; background: currentColor; }
  .bar { position: relative; display: flex; justify-content: center; margin-top: 1.5rem; }
  .space { width: 70%; height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 5px; font-size: 13px;
    border: 1px solid color-mix(in srgb, var(--primary) 50%, transparent); transition: background .15s, color .15s; }
  .space.held { background: color-mix(in srgb, var(--primary) 18%, transparent); }
  .finger { position: absolute; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%;
    border: 2px solid var(--primary); background: color-mix(in srgb, var(--primary) 15%, transparent); pointer-events: none; }
  .finger.held { background: color-mix(in srgb, var(--primary) 45%, transparent); }
</style>
