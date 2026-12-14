<script lang="ts">
  // siêw việt on the left, quốc ngữ on the right. Typing in either rewrites the other, by rule.
  import { Button, LineText, TextBox, type TextBoxController } from '@legitminh/keyflow';
  import { kieu } from '../../orthography/kieu';
  import { toQuocNgu, toSieuviet } from '../../orthography/orthography';
  import { say } from '../copy.svelte';
  import TouchKeyboard from '../TouchKeyboard.svelte';
  import { converter } from './guides';
  import { labels } from './labels';
  import { heldKeys, practice } from './practice.svelte';
  import './reading.css';

  let { go }: { go: (path: string) => void } = $props();
  let left = $state(toSieuviet(kieu));
  let right = $state(kieu);
  let editor = $state<TextBoxController>();
  let editing = $state(false);
  /** The siêw việt keys on the left side, for readers with no keyboard that writes it. */
  let keys = $state(false);
  let copied = $state<'left' | 'right' | null>(null);
  const held = heldKeys();

  // A box only reports text that really changed, so the side being typed in is never rewritten.
  function writeLeft(text: string) { if (text !== left) { left = text; right = toQuocNgu(text); } }
  function writeRight(text: string) { if (text !== right) { right = text; left = toSieuviet(text); } }
  function toggleKeys() { keys = !keys; if (keys) void practice.start(); }
  async function copy(side: 'left' | 'right') {
    try { await navigator.clipboard.writeText(side === 'left' ? left : right); } catch { return; }
    copied = side;
    setTimeout(() => { if (copied === side) copied = null; }, 1500);
  }
</script>

<main class="sv-reading">
  <div class="actions"><Button on_close={() => go('intro')}>← {say(labels.allGuides)}</Button>
    <Button on_close={() => go('intro.viet.orthography')}>{say(labels.rules)}</Button></div>
  <LineText><h1>{say(converter.title)}</h1></LineText>
  <LineText><p>{say(converter.summary)}</p></LineText>

  <div class="sides">
    <section aria-labelledby="left-heading">
      <div class="top"><h2 id="left-heading">siêw việt</h2>
        <Button on_close={() => copy('left')}>{say(copied === 'left' ? labels.copied : labels.copy)}</Button>
        <Button on_close={toggleKeys}>⌨ {keys ? '✓ ' : ''}{say(labels.soundKeys)}</Button></div>
      <div lang="vi-x-sieuviet"><TextBox bind:this={editor} bind:value={() => left, writeLeft} label="siêw việt" placeholder={say(labels.typeHere)} rows={14}
        inputMethod={keys ? practice.method : undefined} spellcheck={false} autocapitalize="off" autocorrect="off"
        inputmode={keys && practice.touch ? 'none' : undefined} onenter={() => (editing = true)} onexit={() => (editing = false)} /></div>
      {#if keys && editing}
        <div class="keyboard" class:dock={practice.touch} data-keyflow-textbox-keep-open>
          <TouchKeyboard core={practice.core} send={(action, argument, text) => practice.send(editor, action, argument, text)} pressed={held.keys} computer={!practice.touch} />
        </div>
      {/if}
    </section>
    <section aria-labelledby="right-heading">
      <div class="top"><h2 id="right-heading">{say(labels.quocNgu)}</h2>
        <Button on_close={() => copy('right')}>{say(copied === 'right' ? labels.copied : labels.copy)}</Button></div>
      <div lang="vi"><TextBox bind:value={() => right, writeRight} label="quốc ngữ" placeholder={say(labels.typeHere)} rows={14} spellcheck={false} /></div>
    </section>
  </div>
  <div class="actions">
    <Button on_close={() => writeRight('')}>{say(labels.clear)}</Button>
    <Button on_close={() => writeRight(kieu)}>{say(labels.kieu)}</Button>
  </div>
  <LineText><p class="note">{say(labels.converterNote)}</p></LineText>
</main>

<style>
  main { width: min(100%, 84rem); margin: 0 auto; padding: calc(var(--min-box) / 2) calc(var(--min-box) / 2) calc(var(--min-box) * 2); box-sizing: border-box; }
  h1 { margin: .5rem 0; font-size: clamp(1.6rem, 4vw, 2.75rem); line-height: 1.1; letter-spacing: -.03em; }
  h2 { margin: 0 auto 0 0; font-size: 1.2rem; }
  .sides { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 1.5rem; align-items: start; }
  .top { display: flex; flex-wrap: wrap; align-items: center; gap: 0 1.25rem; min-height: var(--min-box); }
  .sides :global(textarea), .sides :global(.text-entry) { font-size: inherit; line-height: 1.6; height: min(27rem, 46vh); overflow: auto; border-radius: .25rem; box-sizing: border-box; padding: .5rem; }
  .sides :global(.text-entry) { display: flex; align-items: flex-start; cursor: text; }
  .note { opacity: .85; }
  .keyboard.dock { position: fixed; z-index: 20; inset: auto 0 0; background: var(--background);
    border-top: 1px solid color-mix(in srgb, var(--primary) 25%, transparent); padding-bottom: env(safe-area-inset-bottom, 0); }
  @media (max-width: 700px) {
    .sides { grid-template-columns: 1fr; }
    .sides :global(textarea), .sides :global(.text-entry) { height: 30vh; min-height: 11rem; }
  }
</style>
