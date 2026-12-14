<script lang="ts">
  // The front page: what siêw việt is for, then every guide as a searchable collection.
  import { Button, LineText, Link, TextBox, type TextBoxController } from '@legitminh/keyflow';
  import { say } from './copy.svelte';
  import type { Tag } from './guide/guides';
  import { labels } from './guide/labels';
  import { entries, search } from './guide/search';
  import './guide/reading.css';

  let { go }: { go: (path: string) => void } = $props();
  const tagNames: Tag[] = ['typing', 'spelling', 'phone', 'computer', 'chinese'];
  let query = $state('');
  let tags = $state(new Set<Tag>());
  let box = $state<TextBoxController>();
  let results = $derived(search(query, tags));

  function toggle(tag: Tag) {
    const next = new Set(tags);
    if (!next.delete(tag)) next.add(tag);
    tags = next;
  }
  /** Enter in the search box opens the first result instead of adding a line. */
  $effect(() => {
    if (!query.includes('\n')) return;
    query = query.replace(/\n/g, '');
    const first = query.trim() ? results[0] : undefined;
    void box?.exit().then(() => { if (first) go(first.path); });
  });
</script>

<main class="sv-reading">
  <header class="hero">
    <LineText><p class="eyebrow">★ siêw việt</p></LineText>
    <LineText><h1>{say(labels.tagline)}</h1></LineText>
    <div class="flow-line">
      <Button on_close={() => go('try')}>{say(labels.tryKeyboard)} →</Button>
      <Button on_close={() => go('keyboards')}>{say(labels.manage)} →</Button>
      <Link href="https://github.com/legitminh/vietmoi/releases">{say(labels.install)} ↗</Link>
    </div>
  </header>

  <section class="guides" aria-label={say(labels.search)}>
    <TextBox bind:this={box} bind:value={query} label={say(labels.search)} placeholder={say(labels.search)} rows={1} wrap="off"
      enterTrigger="/" class="guide-search" spellcheck={false} autocapitalize="off" autocorrect="off" enterkeyhint="go" />
    <div class="flow-line" role="group" aria-label={say(labels.tags)}>
      {#each tagNames as tag}
        <span class="tag" class:on={tags.has(tag)}><Button on_close={() => toggle(tag)}>{tags.has(tag) ? '✓ ' : ''}{say(labels[tag])}</Button></span>
      {/each}
    </div>
    <p class="count" role="status">{query.trim() ? say(labels.found, { count: String(results.length) }) : say(labels.count, { count: String(results.length), total: String(entries.length) })}</p>
    {#if results.length}
      <ul class="results">
        {#each results as entry (entry.path)}
          <li><Button on_close={() => go(entry.path)}>
            <span class="result">
              <span class="title">{say(entry.title)}</span>
              {#if entry.guide}<span class="from">{say(entry.guide)}</span>{/if}
              <span class="summary">{say(entry.summary)}</span>
            </span></Button></li>
        {/each}
      </ul>
    {:else}<p>{say(labels.none)}</p>{/if}
  </section>

  <footer>
    <p>macos · iphone / ipad · android · windows · ubuntu</p>
    <div class="flow-line"><Link href="https://legitminh.github.io/">← minh.website</Link>
      <Link href="https://github.com/legitminh/sieuviet.site">{say(labels.source)} ↗</Link></div>
  </footer>
</main>

<style>
  main { width: min(100%, 60rem); margin: 0 auto; padding: 0 calc(var(--min-box) / 2) calc(var(--min-box) * 2); box-sizing: border-box; }
  .hero { padding: clamp(2rem, 9vh, 6rem) 0 clamp(1.5rem, 5vh, 3rem); }
  h1 { max-width: 18ch; margin: .2em 0 .4em; font-size: clamp(2rem, 7vw, 4.75rem); line-height: 1.05; letter-spacing: -.05em; text-wrap: balance; }
  .eyebrow { margin: 0; letter-spacing: .08em; }
  .guides :global(.guide-search) { font-size: 1.15em; }
  .guides :global(.guide-search textarea) { min-height: 0; height: calc(1.5em + 1rem + 2px); resize: none; overflow: hidden; }
  .guides :global(.guide-search .text-entry) { border-radius: .25rem; cursor: text; }
  .guides :global(.guide-search .editor-status) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0; }
  .tag.on { font-weight: 700; text-decoration: underline; text-underline-offset: .25em; }
  .count { margin: .5rem 0; opacity: .75; }
  .results { list-style: none; margin: 0; padding: 0; }
  .results li { border-top: 1px solid color-mix(in srgb, var(--primary) 30%, transparent); padding: .6rem 0; }
  .result { display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: .1rem .9rem; text-align: left; line-height: 1.45; }
  .title { font-weight: 700; font-size: 1.15em; }
  .from { opacity: .75; }
  .summary { flex-basis: 100%; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; }
  footer { margin-top: calc(var(--min-box) * 1.5); border-top: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); }
</style>
