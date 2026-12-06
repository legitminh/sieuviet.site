<script lang="ts">
  // Two quick presses of the switch key on a computer: every keyboard lists with a key beside it,
  // one key picks a keyboard, even outside the switch range.
  import { onMount } from 'svelte';
  import { pickerKeys } from '../keyboard-picker';
  import { Loop, during } from './loop.svelte';
  import Controls from './Controls.svelte';
  let { names, inRange = names.map(() => true), active = 0, cap = '⇧' }: { names: string[]; inRange?: boolean[]; active?: number;
    /** The switch key's cap ("⇧" by default). */
    cap?: string } = $props();
  const loop = new Loop(7.5, 2.6);
  onMount(() => loop.start());
  let t = $derived(loop.time);
  // Pick a keyboard outside the loop when there is one, else the last other one.
  let target = $derived.by(() => {
    const outside = names.findIndex((_, index) => index !== active && !inRange[index]);
    return outside >= 0 ? outside : names.length > 1 ? (active === names.length - 1 ? 0 : names.length - 1) : 0;
  });
  let shift = $derived(during(t, [.8, 1.0], [1.25, 1.45]));
  let open = $derived(during(t, [1.5, 4.2]));
  let keyDown = $derived(during(t, [3.6, 3.9]));
  let chosen = $derived(t >= 4.2 && t < 7.2 ? target : active);
</script>

<div class="demo">
  <div class="keys">
    <span class="key wide" class:down={shift}>{cap}</span>
    <span class="key" class:down={keyDown}>{pickerKeys[target] ?? ''}</span>
    <span class="current">⌨ {names[chosen] ?? ''}</span>
  </div>
  <ol class="list" class:open>
    {#each names as name, index}
      <li class:range={inRange[index]} class:hit={keyDown && index === target} class:active={index === active}>
        <kbd>{pickerKeys[index] ?? ''}</kbd><span>{name}</span>
      </li>
    {/each}
  </ol>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .keys { display: flex; align-items: center; gap: .5rem; }
  .key { min-width: 38px; height: 36px; padding: 0 .4rem; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border-radius: 5px;
    border: 1px solid color-mix(in srgb, var(--primary) 50%, transparent); font: 15px ui-monospace, monospace; transition: background .1s, color .1s; }
  .key.wide { min-width: 84px; }
  .key.down { background: var(--primary); color: var(--background); }
  .current { margin-left: .5rem; font-weight: 700; font-size: 15px; }
  .list { margin: 0; padding: 4px; list-style: none; display: flex; flex-direction: column; gap: 2px; border: 1px solid var(--primary); border-radius: 6px;
    opacity: .15; transition: opacity .2s; }
  .list.open { opacity: 1; }
  li { display: flex; gap: .6rem; align-items: center; height: 28px; font-size: 15px; line-height: 1.2; padding: 0 .5rem; border-radius: 4px; }
  li.active { background: color-mix(in srgb, var(--primary) 10%, transparent); }
  li.range span { font-weight: 700; text-decoration: underline; text-underline-offset: .2em; }
  li.hit { background: var(--primary); color: var(--background); }
  kbd { font: 12px ui-monospace, monospace; opacity: .7; min-width: 1ch; }
</style>
