<script lang="ts">
  // The picture of a guide section: one of the settings tutorials' demos, a chart of the keys or a table.
  import { Button } from '@legitminh/keyflow';
  import { kieu } from '../../orthography/kieu';
  import { toSieuviet, unmarked } from '../../orthography/orthography';
  import { say, t, vietnamese } from '../copy.svelte';
  import { keyboards } from '../keyboards.svelte';
  import { isMacLike, modifierOnly, switchKeyShort } from '../switch-key';
  import { cua, greeting, hello, quoc, tired, zhong } from '../tutorials/scripts';
  import { tt } from '../tutorials/copy';
  import DoubleShiftDemo from '../tutorials/DoubleShiftDemo.svelte';
  import DragPickerDemo from '../tutorials/DragPickerDemo.svelte';
  import KeyboardListDemo from '../tutorials/KeyboardListDemo.svelte';
  import PinyinDemo from '../tutorials/PinyinDemo.svelte';
  import RangeDemo from '../tutorials/RangeDemo.svelte';
  import ShiftTapDemo from '../tutorials/ShiftTapDemo.svelte';
  import SpaceCursorDemo from '../tutorials/SpaceCursorDemo.svelte';
  import SuggestionsDemo from '../tutorials/SuggestionsDemo.svelte';
  import TypingDemo from '../tutorials/TypingDemo.svelte';
  import KeyChart from './KeyChart.svelte';
  import { meanings, type DemoName, type Section } from './guides';
  import { labels } from './labels';
  import { changedWords, sounds } from './sounds';

  let { demo, sections, open }: {
    demo: DemoName;
    /** The guide's sections, for the table of changes. */
    sections: Section[];
    /** Opens a section of the same guide. */
    open: (section: string) => void;
  } = $props();

  const still: DemoName[] = ['meanings', 'combinations', 'rounds', 'changes', 'shuangpinKeys'];
  const vi = { inputType: 'ascii+', inputMode: 'sieuviet', outputType: 'sieuviet', arrangement: 'ortholinear' };
  const typed = (inputMode: string) => ({ ...vi, inputMode, outputType: 'quốc ngữ' });
  // A made-up list, so the demos read the same for a reader who has only one keyboard.
  let names = $derived([t('vietnamese'), t('english'), t('keyboardLanguage.chinese')]);
  let cap = $derived(switchKeyShort(keyboards.state.switchKey, isMacLike(keyboards.platform)));
  const share = changedWords(kieu);
  const sample = 'phở', sampleTelex = 'phowr';
</script>

<div class="figure" class:still={still.includes(demo)}>
  {#if demo === 'meanings'}
    <dl class="meanings">
      {#each meanings as { title, text }}<div><dt>{say(title)}</dt><dd>{say(text)}</dd></div>{/each}
    </dl>
  {:else if demo === 'combinations'}
    {@const rounds = sounds(sample)!}
    <table>
      <thead><tr><th scope="col">{say(labels.inputMethod)}</th><th scope="col">{say(labels.quocNgu)}</th><th scope="col">siêw việt</th></tr></thead>
      <tbody>
        <tr><th scope="row">siêw việt<br /><small>{rounds.slice(0, 3).join(' · ')} · {vietnamese(rounds[3])}</small></th><td lang="vi">{sample}</td><td lang="vi-x-sieuviet">{toSieuviet(sample)}</td></tr>
        <tr><th scope="row">telex<br /><small>{[...sampleTelex].join(' · ')}</small></th><td lang="vi">{sample}</td><td lang="vi-x-sieuviet">{toSieuviet(sample)}</td></tr>
      </tbody>
    </table>
  {:else if demo === 'changes'}
    <table class="changes">
      <thead><tr><th scope="col">{say(labels.quocNgu)}</th><th scope="col">siêw việt</th><th scope="col">{say(labels.example)}</th><th scope="col" class="go"><span class="visually-hidden">{say(labels.change)}</span></th></tr></thead>
      <tbody>
        {#each sections.filter((section) => section.rule) as section (section.id)}
          {@const example = section.samples!.find((word) => toSieuviet(word) !== word)!}
          <tr><td lang="vi">{section.rule!.from.map(unmarked).join(', ')}</td><td lang="vi-x-sieuviet"><b>{section.rule!.to}</b></td>
            <td><span lang="vi">{example}</span> → <span lang="vi-x-sieuviet">{toSieuviet(example)}</span></td>
            <td class="go"><Button on_close={() => open(section.id)}><span class="visually-hidden">{say(section.title)}</span>↓</Button></td></tr>
        {/each}
      </tbody>
    </table>
    <p>{say(labels.share, { total: String(share.total), changed: String(share.changed) })}</p>
  {:else if demo === 'rounds'}<KeyChart keyboard={vi} script={cua} captions={['phase0', 'phase1', 'phase2', 'phase3']} />
  {:else if demo === 'shuangpinKeys'}<KeyChart keyboard={{ chinese: true, inputType: 'Microsoft Shuangpin', inputMode: '', outputType: 'Simplified Chinese', arrangement: 'ortholinear' }} script={zhong} captions={['phase0', 'phase2']} />
  {:else if demo === 'greeting'}<TypingDemo keyboard={vi} script={greeting('sieuviet')} />
  {:else if demo === 'glide'}<TypingDemo keyboard={vi} script={hello} glide />
  {:else if demo === 'telex'}<TypingDemo keyboard={typed('telex')} script={quoc('telex')} />
  {:else if demo === 'vni'}<TypingDemo keyboard={typed('VNI')} script={quoc('VNI')} />
  {:else if demo === 'arrangements'}
    <div class="compare">{#each ['ortholinear', 'staggered'] as const as arrangement}
      <TypingDemo title={t(`arrangement.${arrangement}`)} keyboard={{ ...vi, arrangement }} script={hello} controls={false} />{/each}</div>
  {:else if demo === 'punctuation'}<TypingDemo keyboard={vi} script={tired('sieuviet')} />
  {:else if demo === 'space'}<SpaceCursorDemo />
  {:else if demo === 'globe'}<DragPickerDemo {names} />
  {:else if demo === 'shuangpin'}<div class="compare"><PinyinDemo title={t('shuangpinInput')} shuangpin /><PinyinDemo title={t('pinyinInput')} /></div>
  {:else if demo === 'list'}<KeyboardListDemo {names} {cap} />
  {:else if demo === 'tap'}<ShiftTapDemo limit={keyboards.state.shiftTapSeconds} current={names[0]} next={names[1]} {cap} taps={modifierOnly(keyboards.state.switchKey)} />
  {:else if demo === 'picker'}<DoubleShiftDemo {names} {cap} />
  {:else if demo === 'range'}<RangeDemo {names} range={1} {cap} />
  {:else if demo === 'suggestions'}<SuggestionsDemo />{/if}
</div>

<style>
  .figure { margin: 1rem 0; }
  .figure:not(.still) { max-width: 40rem; padding: .5rem; box-sizing: border-box; border: 1px solid color-mix(in srgb, var(--primary) 30%, transparent); border-radius: 6px; }
  .compare { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 1rem; }
  .meanings { margin: 0; display: grid; gap: 1rem; }
  .meanings div { display: grid; grid-template-columns: minmax(8rem, 1fr) 4fr; gap: .25rem 1.5rem; padding-top: .75rem; border-top: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); }
  dt { font-weight: 700; }
  dd { margin: 0; line-height: 1.5; }
  table { border-collapse: collapse; width: 100%; max-width: 40rem; }
  th, td { padding: .35rem .75rem .35rem 0; text-align: left; vertical-align: middle; border-bottom: 1px solid color-mix(in srgb, var(--primary) 25%, transparent); }
  table { break-inside: avoid; }
  small { font-weight: 400; opacity: .75; }
  .go { width: 4em; white-space: nowrap; word-break: normal; padding-right: 0; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @media (max-width: 540px) { .meanings div { grid-template-columns: 1fr; } }
  @media print { .figure:not(.still), .go { display: none; } }
</style>
