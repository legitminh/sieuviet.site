<script lang="ts">
  // A tap and a hold on the switch key against the tap limit. The bar fills while the key is
  // down; letting go before the line switches keyboards, holding past it keeps the key's own
  // use (a held Shift types capitals). A switch key with another key in it (Caps Lock,
  // Control+Space...) switches as soon as it is pressed: no bar then.
  import { onMount } from 'svelte';
  import { Loop, during, track } from './loop.svelte';
  import { tt } from './copy';
  import Controls from './Controls.svelte';
  let { limit, current, next, cap = '⇧', taps = true }: { limit: number; current: string; next: string;
    /** The switch key's cap ("⇧" by default). */
    cap?: string;
    /** A modifier-only switch key: it switches on a short tap. Otherwise on its press. */
    taps?: boolean } = $props();
  let shift = $derived(cap === '⇧' || cap === 'shift');
  const loop = new Loop(9, 2.6);
  onMount(() => loop.start());
  let t = $derived(loop.time);
  // The bar spans twice the limit, so the line sits in the middle at any setting.
  let fill = $derived(t < 4.5 ? track(t, [[.8, 0], [1.4, .3], [1.45, 0]]) : track(t, [[5.2, 0], [7.2, 1], [7.25, 0]]));
  let down = $derived(during(t, [.8, 1.4], [5.2, 7.2]));
  let switched = $derived(taps ? during(t, [1.4, 4.5]) : during(t, [.8, 4.5]));
  let typed = $derived(shift && t >= 6.6 && t < 8.6 ? 'A' : '');
  let hold = $derived(t >= 4.5);
</script>

<div class="demo">
  <p class="caption">{!taps ? tt('shiftPress') : hold ? tt('shiftHold') : tt('shiftTap')}</p>
  <div class="stage">
    <span class="key" class:down={taps ? down : during(t, [.8, 1.1])} class:long={[...cap].length > 3}>{cap}</span>
    {#if taps}
      <div class="meter">
        <span class="fill" style:width="{fill * 100}%" class:over={fill > .5}></span>
        <span class="line"></span>
        <span class="limit">{tt('limit', { seconds: String(limit) })}</span>
      </div>
    {/if}
  </div>
  <div class="stage">
    <span class="keyboard" class:flash={switched}>⌨ {switched ? next : current}</span>
    {#if taps && shift}
      <span class="key small" class:down={during(t, [6.6, 6.9])}>a</span>
      <span class="typed">{typed}</span>
    {/if}
  </div>
  <Controls playing={loop.playing} toggle={() => loop.toggle()} restart={() => loop.restart()} />
</div>

<style>
  .demo { display: flex; flex-direction: column; gap: .5rem; }
  .caption { margin: 0; font-weight: 700; font-size: .9em; }
  .stage { display: flex; align-items: center; gap: .75rem; min-height: 40px; }
  .stage:first-of-type { margin-bottom: .9rem; }
  .key { width: 64px; height: 38px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 5px;
    border: 1px solid color-mix(in srgb, var(--primary) 50%, transparent); background: var(--background); font-size: 18px; transition: background .1s, color .1s; }
  .key.small { width: 38px; }
  .key.long { width: auto; min-width: 64px; padding: 0 .4rem; font-size: 13px; }
  .key.down { background: var(--primary); color: var(--background); }
  .meter { position: relative; flex: 1 1 auto; height: 14px; border-radius: 7px; background: color-mix(in srgb, var(--primary) 12%, transparent); }
  .fill { position: absolute; inset: 0 auto 0 0; border-radius: 7px; background: color-mix(in srgb, var(--primary) 45%, transparent); }
  .fill.over { background: var(--primary); }
  .line { position: absolute; left: 50%; top: -6px; bottom: -6px; width: 2px; background: var(--primary); }
  .limit { position: absolute; left: 50%; top: 18px; transform: translateX(-50%); font-size: 11px; white-space: nowrap; opacity: .75; }
  .keyboard { min-width: 9rem; padding: .2rem .5rem; border-radius: 4px; border: 1px dashed color-mix(in srgb, var(--primary) 40%, transparent); }
  .keyboard.flash { border-style: solid; border-color: var(--primary); font-weight: 700; }
  .typed { font: 700 20px ui-monospace, monospace; min-width: 1ch; }
</style>
