<script lang="ts">
  // Hold the globe and drag out of it: every keyboard lists above the key, the finger
  // slides to one and lets go, and the space bar names the keyboard it switched to.
  import { onMount } from 'svelte';
  import { Loop, during, track } from './loop.svelte';
  import { tt } from './copy';
  import Controls from './Controls.svelte';
  let { names, inRange = names.map(() => true), active = 0 }: { names: string[]; inRange?: boolean[]; active?: number } = $props();
  const loop = new Loop(8, 3.2);
  onMount(() => loop.start());
  let t = $derived(loop.time);
  // The finger: down on the globe, up out of the key, then along the list.
  // Slide to a keyboard outside the switch range when there is one, else the last other one.
  let target = $derived.by(() => {
    const outside = names.findIndex((_, index) => index !== active && !inRange[index]);
    return outside >= 0 ? outside : names.length > 1 ? (active === names.length - 1 ? 0 : names.length - 1) : 0;
  });
  let y = $derived(track(t, [[.6, 0], [1.4, 1], [2.2, 1], [3.6, 1 + target], [5.6, 1 + target]]));
  let x = $derived(track(t, [[1.0, 0], [1.6, 1]]));
  let down = $derived(during(t, [.6, 4.4]));
  let open = $derived(during(t, [1.2, 4.4]));
  let hover = $derived(open ? Math.min(names.length - 1, Math.max(0, Math.round(y - 1))) : -1);
  let chosen = $derived(t >= 4.4 ? target : active);
</script>

<div class="demo">
  <div class="stage" style:--count={names.length}>
    <ol class="list" class:open>
      {#each names as name, index}
        <li class:range={inRange[index]} class:hover={index === hover} class:current={index === active}>{name}</li>
      {/each}
    </ol>
    <div class="row">
      <span class="key">123</span>
      <span class="key globe" class:down><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18M4.6 7.5h14.8M4.6 16.5h14.8" /></svg></span>
      <span class="key space" class:flash={during(t, [4.4, 6.6])}>{during(t, [4.4, 6.6]) ? names[chosen] : tt('spaceLabel')}</span>
    </div>
    {#if t >= .4 && t < 4.6}
      <span class="finger" class:down style:left="calc(61px + {x * 24}px)" style:bottom="calc(19px + {y === 0 ? 0 : 40 + (y - 1) * 32}px)"></span>
    {/if}
  </div>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .stage { position: relative; display: flex; flex-direction: column; justify-content: flex-end; min-height: calc(48px + var(--count, 4) * 32px); }
  .list { margin: 0 0 6px; padding: 4px; list-style: none; display: flex; flex-direction: column-reverse; gap: 2px; width: min(16rem, 80%);
    border: 1px solid var(--primary); border-radius: 6px; background: var(--background); opacity: 0; transform: translateY(6px); transition: opacity .2s, transform .2s; }
  .list.open { opacity: 1; transform: none; }
  li { height: 28px; font-size: 15px; line-height: 1.2; display: flex; align-items: center; padding: 0 .5rem; border-radius: 4px; }
  li.range { font-weight: 700; text-decoration: underline; text-underline-offset: .2em; }
  li.hover { background: var(--primary); color: var(--background); }
  .row { display: flex; gap: 4px; }
  .key { height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 5px;
    border: 1px solid color-mix(in srgb, var(--primary) 50%, transparent); transition: background .1s, color .1s; }
  .key:not(.space) { width: 38px; flex: none; font-size: 12px; }
  .globe svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.5; }
  .globe.down { background: var(--primary); color: var(--background); }
  .space { flex: 1 1 auto; font-size: 13px; }
  .space.flash { font-weight: 700; border-color: var(--primary); }
  .finger { position: absolute; width: 22px; height: 22px; margin: 0 0 -11px -11px; border-radius: 50%; pointer-events: none;
    border: 2px solid var(--primary); background: color-mix(in srgb, var(--primary) 15%, transparent); }
  .finger.down { background: color-mix(in srgb, var(--primary) 45%, transparent); }
</style>
