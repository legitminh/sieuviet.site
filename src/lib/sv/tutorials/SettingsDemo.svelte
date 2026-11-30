<script lang="ts">
  // Small demos for the app settings that need one: keypaths and box size.
  import { onMount } from 'svelte';
  import content from '../content.json';
  import { Loop, track } from './loop.svelte';
  import Controls from './Controls.svelte';
  let { kind }: { kind: 'keypaths' | 'boxSize' } = $props();
  const loop = new Loop(6, 3.2);
  onMount(() => loop.start());
  let t = $derived(loop.time);
  let keypaths = $derived(t < 3);
  let press = $derived(t >= 4 && t < 4.3);
  let scale = $derived(track(t, [[0, 1], [1, .75], [2.5, .75], [3.5, 1.25], [5, 1.25], [6, 1]]));
</script>

<div class="demo">
  {#if kind === 'keypaths'}
    <div class="panel">
      {#each [['k', content.keyboardsHeading.en], ['t', content.pageTry.en], ['s', content.settings.en]] as [key, word]}
        <span class="button" class:down={press && key === 't'}><span class="keypath" class:gone={!keypaths}>{key}</span>{word}</span>
      {/each}
    </div>
  {:else}
    <div class="panel">
      {#each [0, 1, 2] as box}<span class="box" style:width="{36 * scale}px" style:height="{36 * scale}px">{box + 1}</span>{/each}
      <span class="typed">× {scale.toFixed(2)}</span>
    </div>
  {/if}
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .panel { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; min-height: 64px; padding: .5rem; border-radius: 6px; }
  .button { position: relative; padding: .3rem .6rem; border-radius: 4px; border: 1px solid color-mix(in srgb, var(--primary) 40%, transparent); transition: background .1s; }
  .button.down { background: var(--primary); color: var(--background); }
  .keypath { position: absolute; left: .2rem; top: -.1rem; font-size: 11px; opacity: .45; transition: opacity .4s; }
  .keypath.gone { opacity: 0; }
  .typed { font-family: ui-monospace, monospace; opacity: .8; }
  .box { display: flex; align-items: center; justify-content: center; border: 1px solid var(--primary); border-radius: 4px; font-size: 12px; }
</style>
