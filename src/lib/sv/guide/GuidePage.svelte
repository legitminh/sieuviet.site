<script lang="ts">
  // One guide on one page: contents, then every section. Printing gives the same page as a booklet,
  // with the animations left out, blanks to fill in by hand and the answers at the end.
  import { Button, LineText } from '@legitminh/keyflow';
  import { toSieuviet } from '../../orthography/orthography';
  import { say } from '../copy.svelte';
  import { keyboards } from '../keyboards.svelte';
  import Exercise from './Exercise.svelte';
  import GuideFigure from './GuideFigure.svelte';
  import type { Guide } from './guides';
  import { labels } from './labels';
  import './reading.css';

  let { guide, go }: { guide: Guide; go: (path: string) => void } = $props();
  const path = (section?: string) => `intro.${guide.id}${section ? `.${section}` : ''}`;
  let exercises = $derived(guide.sections.filter((section) => section.exercise));
</script>

<main class="sv-reading">
  <header id={path()}>
    <div class="actions">
      <Button on_close={() => go('intro')}>← {say(labels.allGuides)}</Button>
      {#if keyboards.platform === 'web'}<Button on_close={() => print()}>{say(labels.print)}</Button>{/if}
    </div>
    <LineText><h1>{say(guide.title)}</h1></LineText>
    <LineText><p class="summary">{say(guide.summary)}</p></LineText>
  </header>

  <nav aria-labelledby="contents-heading">
    <LineText><h2 id="contents-heading">{say(labels.contents)}</h2></LineText>
    <ol class="contents">
      {#each guide.sections as section (section.id)}
        <li><Button on_close={() => go(path(section.id))}>{say(section.title)}</Button></li>
      {/each}
    </ol>
  </nav>

  {#each guide.sections as section, index (section.id)}
    <section aria-labelledby={`${path(section.id)}.title`}>
      <span class="anchor" id={path(section.id)}></span>
      <LineText><h2 id={`${path(section.id)}.title`}><span class="number">{index + 1}.</span> {say(section.title)}</h2></LineText>
      {#each section.lines ?? [] as line}<LineText><p>{say(line)}</p></LineText>{/each}
      {#if section.demo}<GuideFigure demo={section.demo} sections={guide.sections} open={(id) => go(path(id))} />{/if}
      {#if section.samples}
        <ul class="samples">
          {#each section.samples as word}<li><span lang="vi">{word}</span> → <b lang="vi-x-sieuviet">{toSieuviet(word)}</b></li>{/each}
        </ul>
      {/if}
      {#if section.link}<p class="actions link"><Button on_close={() => go(section.link!.to)}>{say(section.link.label)} →</Button></p>{/if}
      {#if section.exercise}<Exercise words={section.exercise} phone={section.phone} />{/if}
      {#if guide.sections.length > 6}<div class="actions up"><Button on_close={() => go(path())}>↑ {say(labels.toContents)}</Button></div>{/if}
    </section>
  {/each}

  {#if exercises.length}
    <section class="answers">
      <h2>{say(labels.answers)}</h2>
      {#each exercises as section}
        <p><b>{guide.sections.indexOf(section) + 1}.</b> {section.exercise!.map((word) => `${word} → ${toSieuviet(word)}`).join(' · ')}</p>
      {/each}
    </section>
  {/if}
</main>

<style>
  main { width: min(100%, 60rem); margin: 0 auto; padding: var(--min-box) calc(var(--min-box) / 2) calc(var(--min-box) * 3); box-sizing: border-box; }
  h1 { margin: .5rem 0; font-size: clamp(2rem, 6vw, 4rem); line-height: 1.05; letter-spacing: -.04em; }
  h2 { margin: 0 0 .5em; }
  .number { opacity: .6; font-weight: 400; }
  .summary { font-size: 1.15em; }
  nav { margin: 2rem 0 0; }
  .contents { margin: 0; padding: 0 0 0 2.2em; columns: 2 22rem; column-gap: 4rem; }
  .contents li { break-inside: avoid; }
  .contents li::marker { opacity: .6; }
  section { position: relative; margin-top: 2rem; padding-top: 2rem; border-top: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); }
  /* Hash links scroll here: above the heading, clear of the sticky navigation. */
  .anchor { position: absolute; top: calc(-1 * var(--min-box)); }
  .samples { list-style: none; margin: 1rem 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr)); gap: .4rem 1rem; max-width: 44rem; font-size: 1.15em; }
  .up { opacity: .75; }
  .answers { display: none; }
  @media print {
    main { width: auto; padding: 0; font-size: 11pt; }
    h1 { font-size: 30pt; }
    h2 { font-size: 16pt; break-after: avoid; }
    p { orphans: 3; widows: 3; }
    .actions { display: none; }
    .contents { columns: 1; }
    .contents :global(button) { line-height: 1.5; padding: .1em 0; }
    section { margin-top: 1.2em; padding-top: 1.2em; }
    .samples { break-inside: avoid; }
    .answers { display: block; break-before: page; }
  }
</style>
