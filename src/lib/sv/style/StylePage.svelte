<script lang="ts">
  // Settings › keyboard style. The settings scroll in the upper part; the lower part stays fixed and shows
  // the keyboard as it will look on this device (the phone keyboard, or the Mac's guide panel).
  import { Button, LineText } from '@legitminh/keyflow';
  import { t } from '../copy.svelte';
  import { keyboards } from '../keyboards.svelte';
  import { compressImage, styleRanges, stylePresets, type ColorField, type NumberField, type StylePreset } from '../keyboard-style';
  import StyleStepper from './StyleStepper.svelte';
  import ColorPicker from './ColorPicker.svelte';
  import KeyboardStylePreview from './KeyboardStylePreview.svelte';

  let { nav }: { nav: import('svelte').Snippet<[(() => void)?]> } = $props();
  let style = $derived(keyboards.state.keyboardStyle);
  const systemDark = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: dark)') : null;
  /** Which colors are edited and previewed while the style follows light/dark mode. */
  let editingDark = $state(systemDark?.matches ?? false);
  let dark = $derived(style.followAppearance && editingDark);
  let mode = $derived<'light' | 'dark'>(dark ? 'dark' : 'light');
  /** The Mac shows its guide panel; phones their keyboard; the web demo can show either. */
  let previewKind = $state<'phone' | 'guide'>(keyboards.platform === 'macos' ? 'guide' : 'phone');
  let error = $state('');
  let fileInput = $state<HTMLInputElement>();

  const presetName = (preset: StylePreset) => preset === 'sieuviet' ? 'siêw việt' : preset === 'ios' ? 'iOS'
    : preset === 'android' ? 'Android' : t('presetCustom');
  const setNumber = (name: NumberField, value: number) => keyboards.updateStyle((s) => { s[name] = value; });
  const setColor = (field: ColorField, hex: string) => keyboards.updateStyle((s) => { s[mode][field] = hex; });
  const px = (value: number) => `${value} pt`;
  const numberRows: { name: NumberField; label: () => string; format?: (value: number) => string }[] = [
    { name: 'keyGapX', label: () => t('keyGapX'), format: px },
    { name: 'keyGapY', label: () => t('keyGapY'), format: px },
    { name: 'margin', label: () => t('keyboardMargin'), format: px },
    { name: 'keyRadius', label: () => t('keyRadius'), format: px },
    { name: 'fontSize', label: () => t('fontSize'), format: px }
  ];
  const colorRows: { field: ColorField; label: () => string }[] = [
    { field: 'key', label: () => t('keyColor') },
    { field: 'pressed', label: () => t('keyPressedColor') },
    { field: 'text', label: () => t('keyTextColor') },
    { field: 'pressedText', label: () => t('keyPressedTextColor') }
  ];

  async function pick(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try { error = ''; keyboards.setStyleImage(await compressImage(file)); }
    catch { error = t('pickImage') + ': ✕'; }
  }
  const setImage = (key: 'x' | 'y' | 'scale' | 'rotation', value: number) => keyboards.updateStyle((s) => { s.image[key] = value; });
</script>

<div class="style-page">
  {@render nav()}
  <div class="scroll">
    <section class="settings" aria-label={t('keyboardStyle')}>
      <LineText><h1>{t('keyboardStyle')}</h1></LineText>
      <LineText><p class="muted">{t('keyboardStyleHelp')}</p></LineText>

      <div class="field" role="group" aria-label={t('stylePreset')}>
        <span class="label">{t('stylePreset')}</span>
        {#each stylePresets as preset}
          <Button on_close={() => keyboards.setStylePreset(preset)}><span class:chosen={style.preset === preset}>{presetName(preset)}</span></Button>
        {/each}
      </div>
      <div class="field" role="group" aria-label={t('followAppearance')}>
        <span class="label">{t('followAppearance')}</span>
        <Button on_close={() => keyboards.updateStyle((s) => { s.followAppearance = !s.followAppearance; })}>
          <span class:chosen={style.followAppearance}>{style.followAppearance ? `✓ ${t('on')}` : `○ ${t('off')}`}</span>
        </Button>
      </div>
      {#if style.followAppearance}
        <div class="field" role="group" aria-label={t('editingColors')}>
          <span class="label">{t('editingColors')}</span>
          <Button on_close={() => (editingDark = false)}><span class:chosen={!editingDark}>{t('themeLight')}</span></Button>
          <Button on_close={() => (editingDark = true)}><span class:chosen={editingDark}>{t('themeDark')}</span></Button>
        </div>
      {/if}

      <LineText><h2>{t('styleBackground')}</h2></LineText>
      <div class="field" role="group" aria-label={t('styleBackground')}>
        <span class="label">{t('styleBackground')}</span>
        <Button on_close={() => keyboards.updateStyle((s) => { s.background = 'color'; })}>
          <span class:chosen={style.background === 'color'}>{t('backgroundFlat')}</span></Button>
        <Button on_close={() => keyboards.styleImage ? keyboards.updateStyle((s) => { s.background = 'image'; }) : fileInput?.click()}>
          <span class:chosen={style.background === 'image'}>{t('backgroundImage')}</span></Button>
      </div>
      <div class="field"><span class="label">{t('backgroundColor')}</span>
        <ColorPicker label={t('backgroundColor')} value={style[mode].background} onchange={(hex) => setColor('background', hex)} /></div>
      {#if style.background === 'image'}
        <div class="field" role="group" aria-label={t('backgroundImage')}>
          <span class="label">{t('backgroundImage')}</span>
          <Button on_close={() => fileInput?.click()}>{t('pickImage')}</Button>
          {#if keyboards.styleImage}<Button on_close={() => keyboards.setStyleImage(null)}>{t('removeImage')}</Button>{/if}
          {#if error}<span class="error">{error}</span>{/if}
        </div>
        {#if keyboards.styleImage}
          <LineText><p class="muted">{t('imageHelp')}</p></LineText>
          <div class="field"><span class="label">{t('imageX')}</span>
            <StyleStepper label={t('imageX')} value={Math.round(style.image.x * 100)} min={styleRanges.imageX[0] * 100} max={styleRanges.imageX[1] * 100}
              step={1} format={(v) => `${v}%`} onchange={(v) => setImage('x', v / 100)} /></div>
          <div class="field"><span class="label">{t('imageY')}</span>
            <StyleStepper label={t('imageY')} value={Math.round(style.image.y * 100)} min={styleRanges.imageY[0] * 100} max={styleRanges.imageY[1] * 100}
              step={1} format={(v) => `${v}%`} onchange={(v) => setImage('y', v / 100)} /></div>
          <div class="field"><span class="label">{t('imageScale')}</span>
            <StyleStepper label={t('imageScale')} value={Math.round(style.image.scale * 100)} min={styleRanges.imageScale[0] * 100}
              max={styleRanges.imageScale[1] * 100} step={5} format={(v) => `${v}%`} onchange={(v) => setImage('scale', v / 100)} /></div>
          <div class="field"><span class="label">{t('imageRotation')}</span>
            <StyleStepper label={t('imageRotation')} value={Math.round(style.image.rotation)} min={styleRanges.imageRotation[0]}
              max={styleRanges.imageRotation[1]} step={1} format={(v) => `${v}°`} onchange={(v) => setImage('rotation', v)} /></div>
        {/if}
      {/if}
      <div class="field"><span class="label">{t('overlayColor')}</span>
        <ColorPicker label={t('overlayColor')} value={style[mode].overlay} onchange={(hex) => setColor('overlay', hex)} /></div>

      <LineText><h2>{t('styleKeys')}</h2></LineText>
      {#each numberRows as row}
        <div class="field"><span class="label">{row.label()}</span>
          <StyleStepper label={row.label()} value={style[row.name]} min={styleRanges[row.name][0]} max={styleRanges[row.name][1]}
            step={styleRanges[row.name][2]} format={row.format} onchange={(v) => setNumber(row.name, v)} /></div>
      {/each}
      <div class="field" role="group" aria-label={t('keyFont')}>
        <span class="label">{t('keyFont')}</span>
        <Button on_close={() => keyboards.updateStyle((s) => { s.font = 'mono'; })}><span class:chosen={style.font === 'mono'}>{t('fontMono')}</span></Button>
        <Button on_close={() => keyboards.updateStyle((s) => { s.font = 'system'; })}><span class:chosen={style.font === 'system'}>{t('fontSystem')}</span></Button>
      </div>
      {#each colorRows as row}
        <div class="field"><span class="label">{row.label()}</span>
          <ColorPicker label={row.label()} value={style[mode][row.field]} onchange={(hex) => setColor(row.field, hex)} /></div>
      {/each}

      <LineText><h2>{t('keyBorder')}</h2></LineText>
      <div class="field"><span class="label">{t('styleWeight')}</span>
        <StyleStepper label={`${t('keyBorder')}: ${t('styleWeight')}`} value={style.borderWidth} min={styleRanges.borderWidth[0]}
          max={styleRanges.borderWidth[1]} step={styleRanges.borderWidth[2]} format={px} onchange={(v) => setNumber('borderWidth', v)} /></div>
      <div class="field"><span class="label">{t('styleColor')}</span>
        <ColorPicker label={t('keyBorder')} value={style[mode].border} onchange={(hex) => setColor('border', hex)} /></div>

      <LineText><h2>{t('textStroke')}</h2></LineText>
      <div class="field"><span class="label">{t('styleWeight')}</span>
        <StyleStepper label={`${t('textStroke')}: ${t('styleWeight')}`} value={style.textStrokeWidth} min={styleRanges.textStrokeWidth[0]}
          max={styleRanges.textStrokeWidth[1]} step={styleRanges.textStrokeWidth[2]} format={px} onchange={(v) => setNumber('textStrokeWidth', v)} /></div>
      <div class="field"><span class="label">{t('styleColor')}</span>
        <ColorPicker label={t('textStroke')} value={style[mode].textStroke} onchange={(hex) => setColor('textStroke', hex)} /></div>

      <LineText><h2>{t('keyShadow')}</h2></LineText>
      <div class="field"><span class="label">{t('shadowBlur')}</span>
        <StyleStepper label={t('shadowBlur')} value={style.shadowRadius} min={styleRanges.shadowRadius[0]} max={styleRanges.shadowRadius[1]}
          step={styleRanges.shadowRadius[2]} format={px} onchange={(v) => setNumber('shadowRadius', v)} /></div>
      <div class="field"><span class="label">{t('shadowOffset')}</span>
        <StyleStepper label={t('shadowOffset')} value={style.shadowOffsetY} min={styleRanges.shadowOffsetY[0]} max={styleRanges.shadowOffsetY[1]}
          step={styleRanges.shadowOffsetY[2]} format={px} onchange={(v) => setNumber('shadowOffsetY', v)} /></div>
      <div class="field"><span class="label">{t('styleColor')}</span>
        <ColorPicker label={t('keyShadow')} value={style[mode].shadow} onchange={(hex) => setColor('shadow', hex)} /></div>
    </section>
  </div>

  <div class="dock" aria-label={t('stylePreview')}>
    {#if keyboards.platform === 'web'}
      <div class="preview-kind" role="group" aria-label={t('stylePreview')}>
        <Button on_close={() => (previewKind = 'phone')}><span class:chosen={previewKind === 'phone'}>{t('previewPhone')}</span></Button>
        <Button on_close={() => (previewKind = 'guide')}><span class:chosen={previewKind === 'guide'}>{t('previewGuide')}</span></Button>
      </div>
    {/if}
    <KeyboardStylePreview {style} image={keyboards.styleImage} {dark} kind={previewKind}
      onimage={(transform) => keyboards.updateStyle((s) => { s.image = transform; })} />
  </div>
  <input bind:this={fileInput} class="file" type="file" accept="image/*" onchange={pick} tabindex="-1" aria-hidden="true" />
</div>

<style>
  .style-page { position: fixed; inset: 0; z-index: 10; display: flex; flex-direction: column; height: 100dvh; overflow: hidden;
    background: var(--background); color: var(--primary); }
  .scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
  .settings { width: min(100%, 46rem); margin: 0 auto; padding: 0 calc(var(--min-box) / 2) var(--min-box); box-sizing: border-box; }
  .field { display: flex; flex-wrap: wrap; align-items: center; gap: 0 .5rem; min-height: var(--min-box); }
  .label { flex: 0 0 16ch; font-size: .8em; opacity: .65; }
  .muted { opacity: .65; font-size: .9em; }
  .chosen { font-weight: 700; text-decoration: underline; text-underline-offset: .2em; }
  .error { color: #c33; font-size: .85em; }
  h2 { font-size: 1.05em; margin: .8rem 0 .2rem; }
  .dock { flex: 0 0 auto; border-top: 1px solid color-mix(in srgb, var(--primary) 25%, transparent);
    padding: .25rem 0 env(safe-area-inset-bottom, 0); }
  /* Small, like the nav, so the settings keep most of the height. */
  .preview-kind { display: flex; justify-content: center; gap: .75rem; font-size: 13px; line-height: 1.2; }
  .preview-kind :global(*) { font-size: inherit; }
  .file { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
</style>
