<script lang="ts">
  // The switch range: the switch key (or the globe) cycles only over the most recently used keyboards
  // (bold), in list order; the others stay in the list, outside the loop.
  import { onMount } from 'svelte';
  import { shiftKeyboards } from '../keyboards.svelte';
  import { Loop, during } from './loop.svelte';
  import { tt } from './copy';
  import Controls from './Controls.svelte';
  let { names, range, active = 0, cap = '⇧' }: { names: string[]; range: number; active?: number;
    /** The switch key's cap, or the globe on touch screens. */
    cap?: string } = $props();
  // With fewer than three keyboards, or a range covering all of them, show an example list instead.
  const example = ['tiếng việt', 'english', 'tiếng việt 2', '中文', 'english 2'];
  let list = $derived(names.length >= 3 ? names : example);
  let shown = $derived(range > 0 && range < list.length ? range : Math.min(2, list.length - 1));
  // Most recently used first: the selected one, then the next ones down the list.
  let recent = $derived(Array.from({ length: list.length }, (_, offset) => ((names.length >= 3 ? active : 0) + offset * 2) % list.length)
    .filter((value, index, all) => all.indexOf(value) === index));
  let start = $derived(recent[0] ?? 0);
  let loopSet = $derived(shiftKeyboards(start, list.length, recent, shown));
  const beat = 1.4;
  const loop = new Loop(6 * beat, 0);
  onMount(() => loop.start());
  let taps = $derived(Math.floor(loop.time / beat));
  let current = $derived(loopSet[(Math.max(0, loopSet.indexOf(start)) + taps) % loopSet.length]);
  let down = $derived(during(loop.time % beat, [beat - .3, beat - .1]));
</script>

<div class="demo">
  <p class="caption">{tt('rangeExample', { range: String(shown) })}</p>
  <div class="stage">
    <span class="key" class:down class:long={[...cap].length > 3}>{cap}</span>
    <ol>
      {#each list as name, index}
        <li class:range={loopSet.includes(index)} class:current={index === current}>
          {index === current ? '✓ ' : ''}{name}{#if recent.indexOf(index) >= 0 && recent.indexOf(index) < shown}<span class="badge">{tt('rangeRecent')} {recent.indexOf(index) + 1}</span>{/if}
        </li>
      {/each}
    </ol>
  </div>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .caption { margin: 0; font-weight: 700; font-size: .9em; }
  .stage { display: flex; align-items: flex-start; gap: 1rem; }
  .key.long { width: auto; min-width: 64px; padding: 0 .4rem; font-size: 13px; }
  .key { width: 64px; height: 38px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 5px;
    border: 1px solid color-mix(in srgb, var(--primary) 50%, transparent); font-size: 18px; transition: background .1s, color .1s; }
  .key.down { background: var(--primary); color: var(--background); }
  ol { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; flex: 1 1 auto; }
  li { font-size: 15px; line-height: 1.3; display: flex; gap: .5rem; align-items: center; padding: .25rem .5rem; border-radius: 4px; opacity: .55;
    border: 1px solid color-mix(in srgb, var(--primary) 20%, transparent); }
  li.range { opacity: 1; font-weight: 700; text-decoration: underline; text-underline-offset: .2em; }
  li.current { border-color: var(--primary); background: color-mix(in srgb, var(--primary) 10%, transparent); }
  .badge { margin-left: auto; font-size: 11px; font-weight: 400; text-decoration: none; opacity: .7; }
</style>
