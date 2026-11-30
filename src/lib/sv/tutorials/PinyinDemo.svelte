<script lang="ts">
  // The two Chinese inputs typing 中国: standard pinyin spells every letter on the
  // English keyboard; shuangpin takes two keys a syllable. Space picks the first word.
  import { onMount } from 'svelte';
  import { Loop, during } from './loop.svelte';
  import Controls from './Controls.svelte';
  import { tt } from './copy';
  let { title = '', shuangpin = false }: { title?: string; shuangpin?: boolean } = $props();

  // Each key, and the marked pinyin after it, as the real keyboards show it.
  let steps = $derived(shuangpin
    ? [['v', 'zh'], ['s', 'zhong'], ['g', 'zhongg'], ['o', 'zhongguo']]
    : [['z', 'z'], ['h', 'zh'], ['o', 'zho'], ['n', 'zhon'], ['g', 'zhong'], ['g', "zhong'g"], ['u', "zhong'gu"], ['o', "zhong'guo"]]);
  const start = .4, typing = 2.8, space = 4;
  let step = $derived(typing / steps.length);
  const loop = new Loop(7, 3.5);
  onMount(() => loop.start());
  let t = $derived(loop.time);
  let typed = $derived(t < start ? 0 : Math.min(steps.length, Math.floor((t - start) / step) + 1));
  let done = $derived(t >= space + .3);
  let marked = $derived(done || typed === 0 ? '' : steps[typed - 1][1]);
  let chips = $derived(!done && typed === steps.length ? ['中国', '中', '种'] : !done && typed >= steps.length / 2 ? ['中', '种', '重'] : []);
  let pressingSpace = $derived(during(t, [space, space + .3]));
</script>

<div class="demo">
  {#if title}<p class="title">{title}</p>{/if}
  <div class="keys" aria-hidden="true">
    {#each steps as [key], index}<span class="key" class:down={typed === index + 1 && !done && t < start + (index + 1) * step}>{key}</span>{/each}
    <span class="key space" class:down={pressingSpace}>{tt('pressSpace')}</span>
  </div>
  <div class="chips">
    {#each chips as chip, index}<span class="chip" class:first={index === 0} class:tap={pressingSpace && index === 0}>{index + 1} {chip}</span>{/each}
  </div>
  <p class="text">{done ? '中国' : ''}<u>{marked}</u><span class="caret"></span></p>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; min-width: 0; }
  .title { margin: 0; font-weight: 600; }
  .keys { display: flex; flex-wrap: wrap; gap: .25rem; }
  .key { min-width: 1.6rem; padding: .15rem .35rem; text-align: center; border-radius: 4px; font: 14px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
    border: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); transition: background .1s, color .1s; }
  .key.space { padding-inline: .8rem; }
  .key.down { background: var(--primary); color: var(--background); }
  .chips { display: flex; gap: .35rem; min-height: 1.9rem; align-items: center; }
  .chip { padding: .15rem .6rem; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--primary) 25%, transparent); font-size: 14px; transition: background .1s; }
  .chip.first { border-color: var(--primary); }
  .chip.tap { background: var(--primary); color: var(--background); }
  .text { margin: 0; padding: .3rem .5rem; border: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); border-radius: 4px;
    font: 18px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre; min-height: 1.4em; }
  .caret { display: inline-block; width: 2px; height: 1.1em; vertical-align: text-bottom; background: currentColor; }
</style>
