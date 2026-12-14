<script lang="ts">
  import '$lib/sv/print.css';
  import { onMount, tick } from 'svelte';
  import { Document, scroll_to, scroll_to_hash } from '@legitminh/keyflow';
  import Nav, { type Page } from '$lib/sv/Nav.svelte';
  import IntroPage from '$lib/sv/IntroPage.svelte';
  import KeyboardsPage from '$lib/sv/KeyboardsPage.svelte';
  import TryPage from '$lib/sv/TryPage.svelte';
  import SettingsPage from '$lib/sv/SettingsPage.svelte';
  import SetupPage from '$lib/sv/SetupPage.svelte';
  import StylePage from '$lib/sv/style/StylePage.svelte';
  import { keyboards } from '$lib/sv/keyboards.svelte';
  import { account } from '$lib/sv/account.svelte';
  import { languageTags, say, ui } from '$lib/sv/copy.svelte';
  import GuidePage from '$lib/sv/guide/GuidePage.svelte';
  import ConverterPage from '$lib/sv/guide/ConverterPage.svelte';
  import { converter, guides } from '$lib/sv/guide/guides';
  import { labels } from '$lib/sv/guide/labels';

  // One app, three pages plus settings (and the keyboard style editor, opened from the keyboards and settings pages): the website opens on the intro, the native apps on the keyboards.
  let page = $state<Page>('intro');
  let ready = $state(false);
  /** The open guide (or the converter) under the intro: #intro.viet, #intro.viet.ph, #intro.viet.converter. */
  let topic = $state<string | null>(null);
  let guide = $derived(guides.find((entry) => entry.id === topic));
  const pages: Page[] = ['intro', 'keyboards', 'try', 'settings', 'setup', 'style'];

  /** Shows what a hash names; false when it names nothing here. */
  function show(hash: string) {
    const [first, ...rest] = hash.split('.');
    const next = first === 'demo' ? 'try' : pages.find((entry) => entry === first);
    if (!next) return false;
    page = next;
    topic = next !== 'intro' || !rest.length ? null : rest.join('.') === converter.id ? converter.id : guides.find((entry) => entry.id === rest[0])?.id ?? null;
    return true;
  }
  /** To the section the hash names, or to the top. */
  async function place() {
    await tick();
    if (topic && document.getElementById(location.hash.slice(1))) scroll_to_hash(); else scroll_to(0, 'instant');
  }

  onMount(() => {
    keyboards.load();
    void account.start();
    const home = keyboards.platform === 'web' ? 'intro' : 'keyboards';
    if (!show(location.hash.slice(1))) show(home);
    ready = true;
    if (topic) void place();
    // Back to the address the app opened with has no hash: that is the front page.
    const sync = () => { if (show(location.hash.slice(1) || home)) void place(); };
    addEventListener('hashchange', sync);
    return () => removeEventListener('hashchange', sync);
  });
  $effect(() => { document.documentElement.lang = languageTags[ui.language]; });

  /** Opens a page, a guide or a place in one. Guides are steps in the browser's history, so Back returns to the list. */
  function go(path: string) {
    const inside = path.startsWith('intro.') || topic !== null;
    show(path);
    history[inside ? 'pushState' : 'replaceState'](null, '', `#${path}`);
    void place();
  }
</script>

<svelte:head>
  <title>siêw việt · {topic === converter.id ? say(converter.title) : guide ? say(guide.title) : say(labels.tagline)}</title>
  <meta name="description" content="siêw việt manages your keyboards and types vietnamese by sound in four choices. try every configured keyboard in your browser." />
</svelte:head>

{#snippet nav(exit?: () => void)}<Nav {page} {go} {exit} />{/snippet}

{#if page === 'try' && ready}
  <TryPage {nav} />
{:else if page === 'style' && ready}
  <StylePage {nav} />
{:else}
  <Document>
    {@render nav()}
    {#if page === 'keyboards'}<KeyboardsPage />{:else if page === 'settings'}<SettingsPage />{:else if page === 'setup' && keyboards.setup}<SetupPage {go} />{:else if topic === converter.id}<ConverterPage {go} />{:else if guide}{#key guide.id}<GuidePage {guide} {go} />{/key}{:else}<IntroPage {go} />{/if}
  </Document>
{/if}
