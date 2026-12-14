<script lang="ts">
  // Still pictures of a keyboard, one for each round of a word: the labels the real core shows before
  // each choice, with the key to press filled in. Prints as it looks.
  import { onMount } from 'svelte';
  import { base } from '$app/paths';
  import type { CoreKey } from '../core/bridge';
  import { DemoSession, coreBytes, type DemoKeyboard, type DemoStep } from '../tutorials/demo-core';
  import { say } from '../copy.svelte';
  import { tt, type TutorialKey } from '../tutorials/copy';
  import { labels } from './labels';

  let { keyboard, script, captions }: {
    keyboard: DemoKeyboard;
    script: DemoStep[];
    /** What each round chooses, by tutorial copy key. */
    captions: TutorialKey[];
  } = $props();

  let rounds = $state.raw<{ rows: CoreKey[][]; target?: string; choice: string }[]>([]);
  let failed = $state(false);
  const label = (key: CoreKey) => key.title === null ? '' : key.title.length === 1 && /\p{M}/u.test(key.title) ? `◌${key.title}`
    : key.title === 'Clear' ? '⌫' : key.title;

  onMount(async () => {
    try {
      const session = await DemoSession.create(await coreBytes(`${base}/core/sieuviet.wasm`), $state.snapshot(keyboard));
      rounds = script.map((step) => {
        const target = session.target(step), rows = session.state().rows.map((row) => row.filter((key) => key.code !== 56));
        session.press(step);
        return { rows, target: target && target !== 'space' ? target.position : undefined, choice: target && target !== 'space' ? label(target) : '' };
      });
    } catch (error) { console.error('key chart failed', error); failed = true; }
  });
</script>

{#if failed}<p>{tt('failed')}</p>{/if}
<div class="charts" style:--rounds={script.length}>
  {#each script as _, index}
    {@const round = rounds[index]}
    <figure>
      <figcaption><b>{index + 1}. {tt(captions[index])}</b>{#if index && rounds[index - 1]?.choice}{' · '}{say(labels.afterChoice, { choice: rounds.slice(0, index).map((entry) => entry.choice).join(' · ') })}{/if}</figcaption>
      <div class="board">
        {#each round?.rows ?? [[], [], []] as row}
          <div class="row">
            {#each row as key (key.position)}
              <span class="key" class:off={key.title === null} class:target={key.position === round.target}>
                <small>{key.position}</small><span class="name">{label(key)}</span></span>
            {/each}
          </div>
        {/each}
      </div>
    </figure>
  {/each}
</div>

<style>
  .charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 25rem), 1fr)); gap: 1rem 1.5rem; }
  figure { margin: 0; min-width: 0; break-inside: avoid; }
  figcaption { margin-bottom: .35rem; line-height: 1.35; }
  .board { display: flex; flex-direction: column; gap: 3px; }
  .row { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 3px; min-height: 2.6rem; }
  .key { position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; white-space: nowrap; padding-top: .55rem;
    border: 1px solid color-mix(in srgb, var(--primary) 45%, transparent); border-radius: 4px; font: 400 15px/1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  .key small { position: absolute; top: 3px; left: 4px; font-size: 9px; line-height: 1; opacity: .6; }
  .key.off { opacity: .35; border-style: dotted; }
  .key.target { background: var(--primary); color: var(--background); }
  @media (max-width: 540px) { .key { font-size: 12px; } }
  @media print {
    .charts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .row { min-height: 2rem; }
    .key { font-size: 11px; }
    /* Printers drop backgrounds: mark the key by its border instead. */
    .key.target { background: none; color: inherit; outline: 2.5px solid currentColor; font-weight: 700; }
  }
</style>
