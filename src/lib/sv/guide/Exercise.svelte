<script lang="ts">
  // Type each quốc ngữ word in siêw việt. The answers are computed by the converter, and the keys are
  // the real siêw việt keyboard (or the reader's own). Moves on by itself when a word is right.
  // On paper it is a list of words with a blank line beside each.
  import { onDestroy } from 'svelte';
  import { Button, LineText, LineTextBox, type TextBoxController } from '@legitminh/keyflow';
  import { toSieuviet } from '../../orthography/orthography';
  import { say, t, vietnamese } from '../copy.svelte';
  import TouchKeyboard from '../TouchKeyboard.svelte';
  import { labels } from './labels';
  import { heldKeys, practice } from './practice.svelte';
  import { progress, sounds } from './sounds';

  let { words, phone = false }: {
    /** Quốc ngữ words or phrases. */
    words: string[];
    /** Draw the phone keyboard on every device. */
    phone?: boolean;
  } = $props();

  let index = $state(0);
  let typed = $state('');
  let editing = $state(false);
  let hint = $state(false);
  let message = $state<{ right: boolean; text: string } | null>(null);
  let solved = $state<boolean[]>([]);
  let box = $state<TextBoxController>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let work = $state<HTMLElement>();
  const held = heldKeys();

  /** The keyboard appears with the editor; once it has its place, bring the word and the box back into view. */
  function entered() {
    editing = true;
    setTimeout(() => work?.scrollIntoView({ block: practice.touch && !phone ? 'start' : 'nearest' }), 120);
  }

  let word = $derived(words[index]);
  let finished = $derived(index >= words.length);
  let own = $derived(practice.own && !phone);
  let reached = $derived(finished ? { done: 0, total: 0 } : progress(typed, word));
  let breakdown = $derived(finished ? [] : word.split(' ').map((part) => sounds(part)).filter((part) => part !== null));

  void practice.start();
  onDestroy(() => clearTimeout(timer));

  // The siêw việt keys write a space after every finished syllable; any other keyboard gets a moment
  // to finish a letter (Telex turns "as" into "á").
  $effect(() => {
    const text = typed;
    if (!text.trim() || finished) return;
    const committed = /\s$/.test(text);
    clearTimeout(timer);
    if (committed) queueMicrotask(() => check(text, true));
    else if (own) timer = setTimeout(() => check(text, false), 450);
  });
  function check(text: string, committed: boolean) {
    const { done, total } = progress(text, word);
    if (done === total) { advance(true); return; }
    if (committed) message = done ? null : { right: false, text: say(labels.wrong, { typed: text.trim().split(/\s+/).at(-1)! }) };
  }
  function advance(right: boolean) {
    message = right ? { right, text: say(labels.right, { word: toSieuviet(word) }) } : null;
    solved[index] = right;
    index++;
    hint = false;
    typed = '';
    // The box leaves the page with the last word, so it cannot report its own exit.
    if (finished && editing) { void box?.exit(); editing = false; }
  }
  function restart() { index = 0; solved = []; message = null; hint = false; typed = ''; }
</script>

<!-- While the textbox holds the keyboard, the page's Keyflow buttons rest: plain ones take their place. -->
{#snippet action(run: () => void, label: string)}
  {#if editing}<button type="button" class="plain" onpointerdown={(event) => event.preventDefault()} onclick={run}>{label}</button>
  {:else}<Button on_close={run}>{label}</Button>{/if}
{/snippet}

<div class="exercise">
  <LineText><p class="heading">{say(labels.exercise)}: {say(labels.write)}</p></LineText>
  <ol class="words">
    {#each words as entry, at}
      <li class:now={at === index} class:done={at < index} aria-current={at === index ? 'step' : undefined}>
        <span class="prompt" lang="vi">{entry}</span><span class="answer" lang="vi-x-sieuviet">{at < index ? ` ${solved[at] ? '✓' : '·'} ${toSieuviet(entry)}` : ''}</span><span class="blank"></span>
      </li>
    {/each}
  </ol>
  <div class="work" bind:this={work}>
    {#if finished}
      <p class="status" role="status">✓ {say(labels.done, { count: String(words.length) })}</p>
      <div class="actions"><Button on_close={restart}>↺ {say(labels.again)}</Button></div>
    {:else}
      <p class="target" lang="vi">{#each word.split(' ') as part, at}<span class:hit={at < reached.done}>{part}</span>{' '}{/each}</p>
      <LineTextBox bind:this={box} bind:value={typed} inputMethod={own ? undefined : practice.method} label="{say(labels.write)}: {word}"
        placeholder={say(labels.typeHere)} spellcheck={false} autocomplete="off" autocapitalize="off" autocorrect="off"
        inputmode={practice.touch && !own ? 'none' : undefined} onenter={entered} onexit={() => (editing = false)} />
      <p class="status" role="status" class:wrong={message && !message.right}>{message?.text ?? ''}</p>
      {#if hint}
        <p class="hint">{#each breakdown as part, at}{at ? '  |  ' : ''}{part.slice(0, 3).join(' · ')} · {vietnamese(part[3])}{/each} → <b lang="vi-x-sieuviet">{toSieuviet(word)}</b></p>
      {/if}
      <div class="actions" data-keyflow-textbox-keep-open>
        {@render action(() => (hint = !hint), `${hint ? '✓ ' : ''}${say(labels.hint)}`)}
        {@render action(() => advance(false), say(labels.skip))}
        {#if !phone}{@render action(() => practice.setOwn(!practice.own), `⌨ ${say(own ? labels.ownKeys : labels.soundKeys)}`)}{/if}
        {#if editing}{@render action(() => void box?.exit(), `${t('exit')} esc`)}{/if}
      </div>
      {#if phone || (editing && !own)}
        <div class="keyboard" class:dock={practice.touch && !phone} class:phone data-keyflow-textbox-keep-open>
          <TouchKeyboard core={practice.core} send={(action, argument, text) => practice.send(box, action, argument, text)}
            pressed={editing ? held.keys : undefined} computer={!practice.touch && !phone} />
        </div>
      {/if}
    {/if}
  </div>
</div>

<style>
  .exercise { margin: 1rem 0 0; padding: .75rem; border: 1px solid color-mix(in srgb, var(--primary) 45%, transparent); border-radius: 6px; }
  .heading { margin: 0; font-weight: 700; }
  .words { list-style: none; margin: .5rem 0; padding: 0; display: flex; flex-wrap: wrap; gap: .25rem 1rem; }
  .words li { opacity: .6; }
  .words li.now { opacity: 1; font-weight: 700; text-decoration: underline; text-underline-offset: .25em; }
  .words li.done { opacity: .85; }
  .blank { display: none; }
  /* On a phone the keyboard covers the lower half: the word goes right under the navigation. */
  .work { scroll-margin-top: calc(var(--min-box) + .5rem); }
  .target { margin: .5rem 0 .25rem; font-size: 1.8em; line-height: 1.3; }
  .target .hit { text-decoration: underline; text-underline-offset: .2em; }
  .work :global(.single-line) { --textbox-width: min(100%, 24ch); display: block; font-size: 1.3em; }
  .work :global(.single-line textarea) { width: min(100%, 24ch); }
  .work :global(.text-entry) { min-width: min(100%, 24ch); }
  .status { margin: .35rem 0; min-height: 1.4em; }
  .status.wrong { font-weight: 700; }
  .hint { margin: .35rem 0; white-space: pre-wrap; }
  .plain { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .3em; }
  .keyboard { max-width: 40rem; margin-top: .5rem; }
  .keyboard.phone { max-width: 24rem; }
  .keyboard.phone :global(.key) { font-size: 13px; }
  @media (max-width: 540px) { .exercise { padding: .5rem; } .keyboard.phone { margin-inline: -.5rem; } }
  .keyboard.dock { position: fixed; z-index: 20; inset: auto 0 0; max-width: none; margin: 0; background: var(--background);
    border-top: 1px solid color-mix(in srgb, var(--primary) 25%, transparent); padding-bottom: env(safe-area-inset-bottom, 0); }
  @media print {
    .exercise { break-inside: avoid; }
    .work, .answer { display: none; }
    .words { display: grid; grid-template-columns: repeat(2, 1fr); gap: .9em 2em; }
    .words li, .words li.now, .words li.done { opacity: 1; font-weight: 400; text-decoration: none; display: flex; align-items: flex-end; gap: .75em; }
    .blank { display: block; flex: 1; border-bottom: 1px solid currentColor; min-height: 1.6em; }
  }
</style>
