<script lang="ts">
  // Suggestions above the keyboard: they offer the rest of a word or phrase, a tap
  // takes one, and space only ever types a space.
  import { onMount } from 'svelte';
  import { Loop, during, track } from './loop.svelte';
  import Controls from './Controls.svelte';
  const loop = new Loop(7, 2.6);
  onMount(() => loop.start());
  let t = $derived(loop.time);
  const typing = 'xin ch';
  let text = $derived(t < 3.3 ? typing.slice(0, Math.min(typing.length, Math.floor(t / .25))) : 'xin chào bạn ');
  let chips = $derived(t >= 1.6 && t < 3.3 ? ['chào', 'chào bạn', 'chưa'] : []);
  let x = $derived(track(t, [[1.8, 15], [2.8, 50], [5.5, 50], [6.2, 15]]));
  let tap = $derived(during(t, [3.0, 3.3]));
</script>

<div class="demo">
  <div class="stage">
    <div class="chips">
      {#each chips as chip, index}<span class="chip" class:first={index === 0} class:tap={tap && index === 1}>{chip}</span>{/each}
    </div>
    <p class="text">{text}<span class="caret"></span></p>
    {#if t >= 1.8 && t < 6.2}<span class="finger" style:left="{x}%"></span>{/if}
  </div>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .stage { position: relative; display: flex; flex-direction: column; gap: .4rem; }
  .chips { display: flex; gap: .35rem; min-height: 1.9rem; align-items: center; }
  .chip { padding: .15rem .6rem; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--primary) 25%, transparent); font-size: 14px; transition: background .1s; }
  .chip.first { border-color: var(--primary); }
  .chip.tap { background: var(--primary); color: var(--background); }
  .text { margin: 0; padding: .3rem .5rem; border: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); border-radius: 4px;
    font: 18px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre; }
  .caret { display: inline-block; width: 2px; height: 1.1em; vertical-align: text-bottom; background: currentColor; }
  .finger { position: absolute; top: .95rem; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%;
    background: color-mix(in srgb, var(--primary) 30%, transparent); border: 2px solid var(--primary); pointer-events: none; }
</style>
