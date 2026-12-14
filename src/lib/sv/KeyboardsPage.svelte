<script lang="ts">
  // Keyboard management, matching the Mac settings window: the list the switch key (or the globe)
  // moves through, each keyboard's language, input, arrangement and output, the switch key and its tap limit.
  import { Button, LineText, NumberBox, SubKeyframe, type SubKeyframeItem } from '@legitminh/keyflow';
  import { keyboards, stylePlatforms, paradigms, arrangements, defaultShiftTapSeconds, dragSelectionPlatforms, pickerPlatforms, shiftTapRange, defaultShiftShuffleRange, shiftShuffleLimits, type Arrangement, type InputMode, type InputType, type KeyboardLanguage, type OutputType } from './keyboards.svelte';
  import { t, ui, vietnamese } from './copy.svelte';
  import Tutorial from './tutorials/Tutorial.svelte';
  import TypingDemo from './tutorials/TypingDemo.svelte';
  import ShiftTapDemo from './tutorials/ShiftTapDemo.svelte';
  import KeyboardListDemo from './tutorials/KeyboardListDemo.svelte';
  import SuggestionsDemo from './tutorials/SuggestionsDemo.svelte';
  import GuideDemo from './tutorials/GuideDemo.svelte';
  import RangeDemo from './tutorials/RangeDemo.svelte';
  import DragPickerDemo from './tutorials/DragPickerDemo.svelte';
  import DoubleShiftDemo from './tutorials/DoubleShiftDemo.svelte';
  import SpaceCursorDemo from './tutorials/SpaceCursorDemo.svelte';
  import PinyinDemo from './tutorials/PinyinDemo.svelte';
  import SwitchKeyField from './SwitchKeyField.svelte';
  import ShortcutsField from './ShortcutsField.svelte';
  import { isMacLike, modifierOnly, switchKeyShort } from './switch-key';
  import { greeting, quoc, tired } from './tutorials/scripts';
  import { tt } from './tutorials/copy';

  const languageName = (language: KeyboardLanguage) => t(language === 'vi' ? 'vietnamese' : language === 'en' ? 'english' : 'keyboardLanguage.chinese');
  const outputName = (output: OutputType) => output === 'literal' ? t('literalOutput') : output === 'sieuviet' ? 'siêw việt'
    : output === 'Simplified Chinese' ? t('simplifiedChinese') : output === 'Traditional Chinese' ? t('traditionalChinese') : vietnamese(output);
  /** Chinese inputs are named for what they are: standard pinyin or shuangpin. */
  const inputName = (input: InputType) => input === 'Pinyin' ? t('pinyinInput') : input === 'Microsoft Shuangpin' ? t('shuangpinInput') : input;
  const modeName = (mode: InputMode) => mode === 'sieuviet' ? 'siêw việt' : mode === 'telex' ? 'Telex' : mode;
  const arrangementName = (arrangement: Arrangement) => t(arrangement === 'staggered' ? 'arrangement.staggered' : 'arrangement.ortholinear');
  /** Layout, input and output are menus too, so each can grow to any number of options. */
  const choiceItems = <T extends string>(options: readonly T[], current: T, name: (value: T) => string,
    choose: (value: T) => void): SubKeyframeItem[] => options.map((value) => ({
    id: value, label: `${current === value ? '✓ ' : ''}${name(value)}`, on_select: () => choose(value)
  }));
  /** Each keyboard's language is a dropdown of the languages this app offers. */
  const languageItems = (id: string, current: KeyboardLanguage): SubKeyframeItem[] => keyboards.languages.map((language) => ({
    id: language, label: `${current === language ? '✓ ' : ''}${languageName(language)}`,
    on_select: () => keyboards.update(id, { language })
  }));
  /** The field's label already names the setting; its button only says on or off. */
  const onOff = (value: boolean) => value ? `✓ ${t('on')}` : `○ ${t('off')}`;
  /** The Vietnamese typing tutorial says how this keyboard's layout, input and output behave. */
  const typingLines = (profile: { inputMode: string; outputType: string }) => [tt('typingFlow'), tt('layoutAscii'),
    tt(profile.inputMode === 'telex' ? 'modeTelex' : profile.inputMode === 'VNI' ? 'modeVni' : 'modeSieuviet'),
    tt(profile.outputType === 'quốc ngữ' ? 'outputQuocNgu' : 'outputSieuviet'), tt('typingEmpty')];
  let names = $derived(keyboards.state.profiles.map((profile) => keyboards.displayName(profile)));
  /** Pickers and the space bar name keyboards by language ("tiếng anh 2"); the demos do too. */
  let labels = $derived(keyboards.state.profiles.map((profile) => keyboards.languageLabel(profile)));
  let inRange = $derived(keyboards.state.profiles.map((profile) => keyboards.inShiftRange(profile)));
  let activeIndex = $derived(Math.max(0, keyboards.state.profiles.findIndex((profile) => profile.id === keyboards.state.activeID)));
  let seconds = $state(keyboards.state.shiftTapSeconds);
  $effect(() => { seconds = keyboards.state.shiftTapSeconds; });
  /** The switch key as a key cap in the demos ("⇧" by default), and whether it switches on a tap. */
  let switchCap = $derived(switchKeyShort(keyboards.state.switchKey, isMacLike(keyboards.platform)));
  let switchTaps = $derived(modifierOnly(keyboards.state.switchKey));
  /** Phones and tablets switch with the globe; only computers have a switch key. */
  const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  let computer = $derived(!['ios', 'android'].includes(keyboards.platform) && !(keyboards.platform === 'web' && coarse));
  let styleName = $derived(({ sieuviet: 'siêw việt', ios: 'iOS', android: 'Android', custom: t('presetCustom') })[keyboards.state.keyboardStyle.preset]);
  let shuffleRange = $state(keyboards.state.shiftShuffleRange);
  $effect(() => { shuffleRange = keyboards.state.shiftShuffleRange; });
</script>

<section class="keyboards" aria-label={t('keyboardsHeading')}>
  <div class="heading-row">
    <span class="title-row"><LineText><h2>{t('keyboardsHeading')}</h2></LineText>
      <Tutorial name={t('keyboardsHeading')} lines={[tt('listLines'), tt('nameFlash')]}>
        {#snippet demo()}<KeyboardListDemo {names} {labels} active={activeIndex} cap={computer ? switchCap : '🌐'} />{/snippet}
      </Tutorial></span>
    <Button on_close={() => keyboards.add()}>+ {t('addKeyboard')}</Button>
  </div>
  <LineText><p class="muted">{t('keyboardsHelp')}</p></LineText>

  <ol class="list">
    {#each keyboards.state.profiles as profile (profile.id)}
      {@const name = keyboards.displayName(profile)}
      {@const active = profile.id === keyboards.state.activeID}
      <li class="card" class:active aria-current={active ? 'true' : undefined}>
        <div class="card-head">
          <SubKeyframe label={t('languageProfile', { name })} items={languageItems(profile.id, profile.language)}
            backLabel={t('back')} presentation="overlay" class="language-menu card-title">
            {#snippet triggerContent()}<span class="chosen">{languageName(profile.language)}</span> ▾{/snippet}
          </SubKeyframe>
          {#if profile.language === 'vi'}
            <!-- How typing works on this keyboard: its own layout, input and output, typed by the real core. -->
            <Tutorial name={tt('typingTitle', { name })} lines={typingLines(profile)}>
              {#snippet demo()}<TypingDemo keyboard={profile} script={greeting(profile.inputMode)} />
                <p class="tutorial-note">{tt('typingDemoCaption')}</p>{/snippet}
            </Tutorial>
          {/if}
          <span class="actions">
            {#if active}<span class="selected">✓ {t('selected')}</span>
            {:else}<Button on_close={() => keyboards.select(profile.id)}>{t('select')}</Button>{/if}
            {#if keyboards.state.profiles.length > 1}
              <Button on_close={() => keyboards.remove(profile.id)}>− {t('removeKeyboard')}</Button>
            {/if}
          </span>
        </div>
        {#if paradigms[profile.language].inputs.length > 1}
          <div class="field" role="group" aria-label={t('inputProfile', { name })}>
            {#if profile.language === 'zh'}
              <!-- Both Chinese inputs type 中国: every letter of the pinyin, or two keys a syllable. -->
              <Tutorial name={t('inputLabel')} lines={[tt('pinyinStandard'), tt('pinyinShuangpin')]}>
                {#snippet demo()}<p class="tutorial-note">{tt('pinyinCompare')}</p>
                  <div class="tutorial-compare">
                    {#each paradigms.zh.inputs as inputType}
                      <PinyinDemo title={inputName(inputType)} shuangpin={inputType === 'Microsoft Shuangpin'} />
                    {/each}
                  </div>{/snippet}
              </Tutorial>
            {/if}
            <span class="label">{t('inputLabel')}</span>
            <SubKeyframe label={t('inputProfile', { name })} backLabel={t('back')} presentation="overlay" class="choice-menu"
              items={choiceItems(paradigms[profile.language].inputs, profile.inputType, inputName, (inputType) => keyboards.update(profile.id, { inputType }))}>
              {#snippet triggerContent()}<span class="chosen">{inputName(profile.inputType)}</span> ▾{/snippet}
            </SubKeyframe>
          </div>
        {/if}
        {#if paradigms[profile.language].modes.length > 1}
          <div class="field" role="group" aria-label={t('inputModeProfile', { name })}>
            <Tutorial name={t('inputModeLabel')} lines={[tt('modeSieuviet'), tt('modeTelex'), tt('modeVni')]}>
              {#snippet demo()}<p class="tutorial-note">{tt('modeCompare')}</p>
                <div class="tutorial-compare">
                  {#each paradigms[profile.language].modes as inputMode}
                    <TypingDemo title={modeName(inputMode)} keyboard={{ ...profile, inputMode, outputType: 'quốc ngữ' }} script={quoc(inputMode, 'quốc ngữ')} />
                  {/each}
                </div>{/snippet}
            </Tutorial>
            <span class="label">{t('inputModeLabel')}</span>
            <SubKeyframe label={t('inputModeProfile', { name })} backLabel={t('back')} presentation="overlay" class="choice-menu"
              items={choiceItems(paradigms[profile.language].modes, profile.inputMode, modeName, (inputMode) => keyboards.update(profile.id, { inputMode }))}>
              {#snippet triggerContent()}<span class="chosen">{modeName(profile.inputMode)}</span> ▾{/snippet}
            </SubKeyframe>
          </div>
        {/if}
        <!-- Every keyboard: keys in straight columns, or staggered like a regular keyboard (Apple's Telex layout on phones). -->
        <div class="field" role="group" aria-label={t('arrangementProfile', { name })}>
          <Tutorial name={t('arrangementLabel')} lines={[t('arrangementHelp'), tt('arrangementLines')]}>
            {#snippet demo()}<p class="tutorial-note">{tt('arrangementCompare')}</p>
              <div class="tutorial-compare">
                {#each arrangements as arrangement}
                  <TypingDemo title={arrangementName(arrangement)} keyboard={{ ...profile, inputType: 'ascii+',
                    inputMode: profile.language === 'vi' ? profile.inputMode : 'sieuviet', outputType: profile.language === 'vi' ? profile.outputType : 'sieuviet', arrangement }}
                    script={greeting(profile.language === 'vi' ? profile.inputMode : 'sieuviet')} />
                {/each}
              </div>{/snippet}
          </Tutorial>
          <span class="label">{t('arrangementLabel')}</span>
          <SubKeyframe label={t('arrangementProfile', { name })} backLabel={t('back')} presentation="overlay" class="choice-menu"
            items={choiceItems(arrangements, profile.arrangement, arrangementName, (arrangement) => keyboards.update(profile.id, { arrangement }))}>
            {#snippet triggerContent()}<span class="chosen">{arrangementName(profile.arrangement)}</span> ▾{/snippet}
          </SubKeyframe>
        </div>
        {#if paradigms[profile.language].outputs.length > 1}
          <div class="field" role="group" aria-label={t('outputProfile', { name })}>
            {#if profile.language === 'vi'}
              <Tutorial name={t('outputLabel')} lines={[tt('outputSieuviet'), tt('outputQuocNgu')]}>
                {#snippet demo()}<p class="tutorial-note">{tt('outputCompare')}</p>
                  <div class="tutorial-compare">
                    {#each paradigms[profile.language].outputs as outputType}
                      <TypingDemo title={outputName(outputType)} keyboard={{ ...profile, inputMode: 'sieuviet', outputType }} script={quoc('sieuviet', outputType)} />
                    {/each}
                  </div>{/snippet}
              </Tutorial>
            {/if}
            <span class="label">{t('outputLabel')}</span>
            <SubKeyframe label={t('outputProfile', { name })} backLabel={t('back')} presentation="overlay" class="choice-menu"
              items={choiceItems(paradigms[profile.language].outputs, profile.outputType, outputName, (outputType) => keyboards.update(profile.id, { outputType }))}>
              {#snippet triggerContent()}<span class="chosen">{outputName(profile.outputType)}</span> ▾{/snippet}
            </SubKeyframe>
          </div>
        {/if}
        <div class="field" role="group" aria-label={t('showProfile', { name })}>
          <Tutorial name={t('showKeyboard')} lines={[tt('guideLines'), tt('spaceLines')]}>
            {#snippet demo()}<GuideDemo />{/snippet}
            {#snippet more()}<figure class="tutorial-figure"><SpaceCursorDemo /></figure>{/snippet}
          </Tutorial>
          <span class="label">{t('showKeyboard')}</span>
          <Button on_close={() => keyboards.update(profile.id, { showVirtualKeyboard: !profile.showVirtualKeyboard })}>
            <span class:chosen={profile.showVirtualKeyboard}>{onOff(profile.showVirtualKeyboard)}</span>
          </Button>
        </div>
        {#if profile.language === 'vi'}
          <div class="field" role="group" aria-label={t('adaptivePunctuation') + ': ' + name}>
            <Tutorial name={t('adaptivePunctuation')} lines={[tt('punctuationLines'), t('adaptivePunctuationHelp')]}>
              {#snippet demo()}<div class="tutorial-compare">
                {#each [true, false] as adaptivePunctuation}
                  <TypingDemo title={onOff(adaptivePunctuation)} keyboard={{ ...profile, adaptivePunctuation }} script={tired(profile.inputMode)} />
                {/each}
              </div>{/snippet}
            </Tutorial>
            <span class="label">{t('adaptivePunctuation')}</span>
            <Button on_close={() => keyboards.update(profile.id, { adaptivePunctuation: !profile.adaptivePunctuation })}>
              <span class:chosen={profile.adaptivePunctuation}>{onOff(profile.adaptivePunctuation)}</span>
            </Button>
          </div>
        {/if}
        <div class="field" role="group" aria-label={t('suggestions') + ': ' + name}>
          <Tutorial name={t('suggestions')} lines={profile.language === 'zh' ? [tt('suggestionsLines')] : [tt('suggestionsLines'), tt('suggestionsPick')]}>
            {#snippet demo()}<SuggestionsDemo />{/snippet}
          </Tutorial>
          <span class="label">{t('suggestions')}</span>
          <Button on_close={() => keyboards.update(profile.id, { suggestionsEnabled: !profile.suggestionsEnabled })}>
            <span class:chosen={profile.suggestionsEnabled}>{onOff(profile.suggestionsEnabled)}</span>
          </Button>
          {#if profile.language !== 'zh'}
            <!-- How number keys pick suggestions on a computer, and how "-" types digits and minus signs. -->
            <SubKeyframe label={t('numberPicks')} backLabel={t('back')} presentation="overlay" class="number-picks">
              {#snippet children()}
                <LineText><p>{t('numberPicksHelp')}</p></LineText>
                <LineText><p>{t('numberPicksDigit')}</p></LineText>
                <LineText><p>{t('numberPicksMinus')}</p></LineText>
              {/snippet}
            </SubKeyframe>
          {/if}
        </div>
        <ShortcutsField {profile} {name} />
      </li>
    {/each}
  </ol>

  {#if computer}
    <div class="field" role="group" aria-label={t('switchKey')}>
      <Tutorial name={t('switchKey')} lines={[t('switchKeyHelp'), tt('shiftLines')]}>
        {#snippet demo()}<ShiftTapDemo limit={keyboards.state.shiftTapSeconds} current={names[activeIndex] ?? ''}
          next={names[(activeIndex + 1) % Math.max(1, names.length)] ?? ''} cap={switchCap} taps={switchTaps} />{/snippet}
      </Tutorial>
      <span class="label">{t('switchKey')}</span>
      <SwitchKeyField />
    </div>
  {/if}
  <div class="field" role="group" aria-label={t('shiftLimit')}>
    <Tutorial name={t('shiftLimit')} lines={[tt('shiftLines')]}>
      {#snippet demo()}<ShiftTapDemo limit={keyboards.state.shiftTapSeconds} current={names[activeIndex] ?? ''}
        next={names[(activeIndex + 1) % Math.max(1, names.length)] ?? ''} cap={switchCap} taps={switchTaps} />{/snippet}
    </Tutorial>
    <span class="label">{t('shiftLimit')}</span>
    <NumberBox bind:value={seconds} min={shiftTapRange[0]} max={shiftTapRange[1]} step={0.01} label={t('shiftLimit')}
      onchange={(value) => keyboards.setShiftTapSeconds(value)} />
    <span>{t('seconds')}</span>
    <Button on_close={() => keyboards.setShiftTapSeconds(defaultShiftTapSeconds)}>{t('reset')}</Button>
  </div>
  <div class="field" role="group" aria-label={t('shiftShuffleRange')}>
    <Tutorial name={t('shiftShuffleRange')} lines={[tt('rangeLines')]}>
      {#snippet demo()}<RangeDemo names={labels} range={keyboards.state.shiftShuffleRange} active={activeIndex} cap={computer ? switchCap : '🌐'} />{/snippet}
    </Tutorial>
    <span class="label">{t('shiftShuffleRange')}</span>
    <NumberBox bind:value={shuffleRange} min={shiftShuffleLimits[0]} max={shiftShuffleLimits[1]} step={1} label={t('shiftShuffleRange')}
      onchange={(value) => keyboards.setShiftShuffleRange(value)} />
    <Button on_close={() => keyboards.setShiftShuffleRange(defaultShiftShuffleRange)}>{t('reset')}</Button>
  </div>
  {#if dragSelectionPlatforms.includes(keyboards.platform)}
    <div class="field" role="group" aria-label={t('keyboardDragSelection')}>
      <Tutorial name={t('keyboardDragSelection')} lines={[tt('dragLines'), tt('dragStill')]}>
        {#snippet demo()}<DragPickerDemo names={labels} {inRange} active={activeIndex} />{/snippet}
      </Tutorial>
      <span class="label">{t('keyboardDragSelection')}</span>
      <Button on_close={() => keyboards.setKeyboardDragSelection(!keyboards.state.keyboardDragSelection)}>
        <span class:chosen={keyboards.state.keyboardDragSelection}>{onOff(keyboards.state.keyboardDragSelection)}</span>
      </Button>
    </div>
  {/if}
  {#if pickerPlatforms.includes(keyboards.platform)}
    <div class="field" role="group" aria-label={t('shiftPicker')}>
      <Tutorial name={t('shiftPicker')} lines={[tt('pickerLines'), tt('pickerKeys')]}>
        {#snippet demo()}<DoubleShiftDemo names={labels} {inRange} active={activeIndex} cap={switchCap} />{/snippet}
      </Tutorial>
      <span class="label">{t('shiftPicker')}</span>
      <Button on_close={() => keyboards.setShiftPicker(!keyboards.state.shiftPicker)}>
        <span class:chosen={keyboards.state.shiftPicker}>{onOff(keyboards.state.shiftPicker)}</span>
      </Button>
    </div>
  {/if}
  {#if stylePlatforms.includes(keyboards.platform)}
    <div class="field" role="group" aria-label={t('keyboardStyle')}>
      <span class="label">{t('keyboardStyle')}</span>
      <span class="selected">{styleName}</span>
      <Button on_close={() => { location.hash = 'style'; }}>{t('customizeStyle')} →</Button>
    </div>
  {/if}
</section>

<style>
  .keyboards :global(.card-title .subkeyframe-trigger) { font-weight: 700; }
  .keyboards { width: min(100%, 46rem); margin: 0 auto; padding: 0 calc(var(--min-box) / 2) calc(var(--min-box) * 2); box-sizing: border-box; }
  .muted { opacity: .65; font-size: .9em; }
  .heading-row, .card-head, .field { display: flex; flex-wrap: wrap; align-items: center; gap: 0 .5rem; min-height: var(--min-box); }
  .heading-row { justify-content: space-between; }
  .title-row { display: inline-flex; align-items: center; gap: .5rem; }
  .card-head :global(.sv-tutorial) { margin-right: auto; }
  .list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: .75rem; }
  .card { border: 1px solid color-mix(in srgb, var(--primary) 30%, transparent); border-radius: 4px; padding: 0 .75rem .25rem; }
  .card.active { border-color: var(--primary); }
  .card-head { justify-content: space-between; }
  .actions { display: inline-flex; flex-wrap: wrap; align-items: center; gap: .5rem; }
  .label { flex: 0 0 16ch; font-size: .8em; opacity: .65; }
  .chosen { font-weight: 700; text-decoration: underline; text-underline-offset: .2em; }
  .selected { font-size: .9em; }
</style>
