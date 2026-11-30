<script lang="ts">
  // A question-mark button beside a setting. It opens that setting's tutorial as a
  // Keyflow overlay: a page stacked over settings with a demo and what the setting does.
  // Back, Escape or the button's keypath returns to settings exactly where it was.
  import type { Snippet } from 'svelte';
  import { LineText, SubKeyframe } from '@legitminh/keyflow';
  import { t } from '../copy.svelte';
  import { tt } from './copy';

  let { name, lines = [], demo, more }: {
    /** The setting this explains; the overlay is titled "tutorial: {name}". */
    name: string;
    /** What the setting does, one paragraph each. */
    lines?: string[];
    /** The animated demo, shown first. Mounted only while the tutorial is open. */
    demo?: Snippet;
    /** Anything after the paragraphs. */
    more?: Snippet;
  } = $props();
  let label = $derived(tt('tutorialFor', { name }));
</script>

<SubKeyframe {label} backLabel={t('back')} presentation="overlay" class="sv-tutorial">
  {#snippet triggerContent()}
    <span class="icon" title={label}>
      <svg viewBox="0 0 20 20" width="1.15em" height="1.15em" aria-hidden="true">
        <circle cx="10" cy="10" r="8.6" fill="none" stroke="currentColor" stroke-width="1.6" />
        <path d="M7.4 7.6a2.7 2.7 0 1 1 3.9 2.4c-.8.4-1.3 1-1.3 1.9v.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
        <circle cx="10" cy="14.9" r="1.05" fill="currentColor" />
      </svg>
    </span>
  {/snippet}
  {#snippet children()}
    <div class="tutorial">
      <!-- Focus lands here on open, so the overlay starts at the demo, not at Back. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      {#if demo}<figure class="demo" tabindex="0" aria-label={label}>{@render demo()}</figure>{/if}
      {#each lines as line}<LineText><p>{line}</p></LineText>{/each}
      {@render more?.()}
    </div>
  {/snippet}
</SubKeyframe>

<style>
  .icon { display: inline-flex; align-items: center; justify-content: center; line-height: 1; vertical-align: middle; }
  .tutorial { display: flex; flex-direction: column; gap: .25rem; }
  .tutorial p { margin: .35em 0; line-height: 1.45; }
  .tutorial :global(.tutorial-note) { margin: 0 0 .4rem; font-size: .85em; opacity: .75; }
  .tutorial :global(.tutorial-compare) { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: .75rem; }
  .tutorial :global(.tutorial-figure) { margin: .5rem 0 0; padding: .5rem; border: 1px solid color-mix(in srgb, var(--primary) 30%, transparent); border-radius: 6px; }
  .demo:focus { outline: none; }
  .demo:focus-visible { outline: 2px solid var(--primary); }
  .demo { margin: 0 0 .5rem; padding: .5rem; border: 1px solid color-mix(in srgb, var(--primary) 30%, transparent); border-radius: 6px; }
</style>
