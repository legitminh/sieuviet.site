<script lang="ts">
  // The on-screen guide on, then off: the same keys type the same text either way.
  import { onMount } from 'svelte';
  import { Loop } from './loop.svelte';
  import { t as text } from '../copy.svelte';
  import Controls from './Controls.svelte';
  const loop = new Loop(8, 1.6);
  onMount(() => loop.start());
  const word = 'xin chào ';
  let shown = $derived(loop.time < 4);
  let typed = $derived(word.slice(0, Math.min(word.length, Math.floor((loop.time % 4) / .35))));
  // The siêw việt initials on q…p, a…l, z…m (q and w carry no initial).
  const rows = [['', '', 'tr', 'r', 't', 'd', 'th', 'nh', '∅', 'p'], ['ng', 's', 'đ', 'f', 'g', 'h', 'ch', 'kh', 'l'], ['z', 'x', 'c', 'v', 'b', 'n', 'm']];
</script>

<div class="demo">
  <p class="caption">{text('showKeyboard')}: {shown ? `✓ ${text('on')}` : `○ ${text('off')}`}</p>
  <p class="typed">{typed}<span class="caret"></span></p>
  <div class="guide" class:hidden={!shown} aria-hidden="true">
    {#each rows as row}<div class="row">{#each row as key}<span class="key">{key}</span>{/each}</div>{/each}
  </div>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .caption { margin: 0; font-weight: 700; font-size: .9em; }
  .typed { margin: 0; padding: .3rem .5rem; border: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); border-radius: 4px;
    font: 18px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre; }
  .caret { display: inline-block; width: 2px; height: 1.1em; vertical-align: text-bottom; background: currentColor; }
  .guide { display: flex; flex-direction: column; gap: 3px; transition: opacity .35s, transform .35s; }
  .guide.hidden { opacity: 0; transform: translateY(8px); }
  .row { display: flex; gap: 3px; }
  .key { flex: 1 1 0; height: 28px; display: flex; align-items: center; justify-content: center; font: 13px ui-monospace, monospace;
    border: 1px solid color-mix(in srgb, var(--primary) 40%, transparent); border-radius: 4px; }
</style>
