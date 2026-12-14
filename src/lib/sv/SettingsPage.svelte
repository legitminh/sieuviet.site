<script lang="ts">
  // App settings: interface language, color theme, keypath display and box size.
  // The theme, keypath and box-size controls are Keyflow's required implementer settings.
  import { Button, LineText, SubKeyframe, type SubKeyframeItem, keypath_visibility, min_box, set_theme_id, state_theme, themes,
    type ThemeId } from '@legitminh/keyflow';
  import { t, ui, languages, languageNames } from './copy.svelte';
  import { keyboards, stylePlatforms } from './keyboards.svelte';
  import AccountSection from './AccountSection.svelte';
  import Tutorial from './tutorials/Tutorial.svelte';
  import SettingsDemo from './tutorials/SettingsDemo.svelte';
  import { tt } from './tutorials/copy';
  let languageItems = $derived<SubKeyframeItem[]>(languages.map((language) => ({
    id: language, label: `${ui.language === language ? '✓ ' : ''}${languageNames[language]}`,
    on_select: () => keyboards.setInterfaceLanguage(language)
  })));

  const defaultBox = 48;
  // Box size steps multiply the current value, so each press feels the same at any size.
  const boxRange = [12, 192] as const;
  const setBox = (value: number) => min_box.set(Math.min(boxRange[1], Math.max(boxRange[0], Math.round(value))));
  const themeName = (id: ThemeId) => id === 'system' ? t('themeSystem')
    : themes[id].colorScheme === 'dark' ? t('themeDark') : themes[id].colorScheme === 'light' ? t('themeLight') : themes[id].name;
  let themeIds = $derived<ThemeId[]>([...themes.map((_, index) => index), 'system']);
</script>

<section class="settings">
  <LineText><h1>{t('settings')}</h1></LineText>

  <AccountSection />

  <div class="field" role="group" aria-label={t('language')}>
    <span class="label">{t('language')}</span>
    <SubKeyframe label={t('language')} items={languageItems} backLabel={t('back')} presentation="overlay">
      {#snippet triggerContent()}<span class="chosen">{languageNames[ui.language]}</span> ▾{/snippet}
    </SubKeyframe>
  </div>

  {#if stylePlatforms.includes(keyboards.platform)}
    <div class="field" role="group" aria-label={t('keyboardStyle')}>
      <span class="label">{t('keyboardStyle')}</span>
      <Button on_close={() => { location.hash = 'style'; }}>{t('customizeStyle')} →</Button>
    </div>
  {/if}

  <div class="field" role="group" aria-label={t('theme')}>
    <span class="label">{t('theme')}</span>
    {#each themeIds as id}
      <Button on_close={() => set_theme_id(id)}><span class:chosen={state_theme.theme_id === id}>{themeName(id)}</span></Button>
    {/each}
  </div>

  <div class="field" role="group" aria-label={t('keypaths')}>
    <span class="label">{t('keypaths')}</span>
    <Tutorial name={t('keypaths')} lines={[tt('keypathLines')]}>{#snippet demo()}<SettingsDemo kind="keypaths" />{/snippet}</Tutorial>
    <Button on_close={() => keypath_visibility.set(true)}><span class:chosen={keypath_visibility.visible}>{t('keypathsShown')}</span></Button>
    <Button on_close={() => keypath_visibility.set(false)}><span class:chosen={!keypath_visibility.visible}>{t('keypathsHidden')}</span></Button>
  </div>

  <div class="field" role="group" aria-label={t('boxSize')}>
    <span class="label">{t('boxSize')}</span>
    <Tutorial name={t('boxSize')} lines={[tt('boxLines', { size: String(defaultBox) })]}>{#snippet demo()}<SettingsDemo kind="boxSize" />{/snippet}</Tutorial>
    <Button on_close={() => setBox(min_box.value * 0.75)}>× 0.75</Button>
    <span class="value" aria-live="polite">{min_box.value} px</span>
    <Button on_close={() => setBox(min_box.value * 1.25)}>× 1.25</Button>
    <Button on_close={() => setBox(defaultBox)}>{t('reset')}</Button>
  </div>
</section>

<style>
  .settings { width: min(100%, 46rem); margin: 0 auto; padding: 0 calc(var(--min-box) / 2) calc(var(--min-box) * 2); box-sizing: border-box; }
  .field { display: flex; flex-wrap: wrap; align-items: center; gap: 0 .5rem; min-height: var(--min-box); }
  .label { min-width: 14ch; font-size: .8em; opacity: .65; }
  .value { min-width: 6ch; text-align: center; }
  .chosen { font-weight: 700; text-decoration: underline; text-underline-offset: .2em; }
</style>
