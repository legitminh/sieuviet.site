<script lang="ts">
  // A style color: the swatch opens a submenu of hue, saturation and brightness sliders. Transparency is
  // the stepper beside it (0% opaque, 100% invisible), so it can be set without opening the submenu.
  import { HorizontalSlider, SubKeyframe } from '@legitminh/keyflow';
  import { t } from '../copy.svelte';
  import { cssColor, hsvToRgb, parseHex, rgbToHsv, toHex } from '../keyboard-style';
  import StyleStepper from './StyleStepper.svelte';
  let { label, value, onchange }: { label: string; value: string; onchange: (hex: string) => void } = $props();

  // Hue and saturation are kept while the color is gray or black, where the color alone cannot say them.
  let hue = $state(0), saturation = $state(0), brightness = $state(0);
  let alpha = $derived(parseHex(value).a);
  $effect(() => {
    const next = rgbToHsv(parseHex(value));
    if (toHex(hsvToRgb({ h: hue, s: saturation, v: brightness }, alpha)) === value) return;
    if (next.v > 0 && next.s > 0) hue = next.h;
    if (next.v > 0) saturation = next.s;
    brightness = next.v;
  });
  const emit = () => onchange(toHex(hsvToRgb({ h: hue, s: saturation, v: brightness }, alpha)));
  const opaque = (h: number, s: number, v: number) => cssColor(toHex(hsvToRgb({ h, s, v })));
  const hueTrack = `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360].map((h) => opaque(h, 100, 100)).join(', ')})`;
  let saturationTrack = $derived(`linear-gradient(to right, ${opaque(hue, 0, brightness)}, ${opaque(hue, 100, brightness)})`);
  let brightnessTrack = $derived(`linear-gradient(to right, #000, ${opaque(hue, saturation, 100)})`);
</script>

<span class="color" role="group" aria-label={label}>
  <SubKeyframe label={label} presentation="inline" backLabel={t('back')} class="color-menu">
    {#snippet triggerContent()}<span class="swatch" style:--swatch={cssColor(value)} aria-hidden="true"></span>
      <span class="hex">{value.slice(0, 7)}</span> ▾{/snippet}
    <div class="sliders">
      <span class="preview" style:--swatch={cssColor(value)} aria-hidden="true"></span>
      <label class="slider"><span>{t('hue')} <b>{Math.round(hue)}°</b></span><span class="track" style:background={hueTrack}></span>
        <HorizontalSlider bind:value={hue} min={0} max={359} step={1} label={t('hue')} onchange={emit} /></label>
      <label class="slider"><span>{t('saturation')} <b>{Math.round(saturation)}%</b></span><span class="track" style:background={saturationTrack}></span>
        <HorizontalSlider bind:value={saturation} min={0} max={100} step={1} label={t('saturation')} onchange={emit} /></label>
      <label class="slider"><span>{t('brightness')} <b>{Math.round(brightness)}%</b></span><span class="track" style:background={brightnessTrack}></span>
        <HorizontalSlider bind:value={brightness} min={0} max={100} step={1} label={t('brightness')} onchange={emit} /></label>
    </div>
  </SubKeyframe>
  <span class="transparency">{t('transparency')}</span>
  <StyleStepper label={`${label}: ${t('transparency')}`} value={Math.round((1 - alpha) * 100)} min={0} max={100} step={5}
    format={(v) => `${v}%`} onchange={(v) => onchange(toHex({ ...parseHex(value), a: 1 - v / 100 }))} />
</span>

<style>
  .color { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0 .5rem; }
  .swatch, .preview { display: inline-block; width: 1.4em; height: 1.4em; vertical-align: middle; border-radius: 3px;
    border: 1px solid color-mix(in srgb, var(--primary) 40%, transparent);
    background: linear-gradient(var(--swatch), var(--swatch)), repeating-conic-gradient(#bbb 0 25%, #fff 0 50%) 0 0 / 8px 8px; }
  .preview { width: 100%; height: 1.6rem; }
  .hex { font-family: var(--font-mono, ui-monospace, monospace); font-size: .85em; }
  .transparency { font-size: .8em; opacity: .65; }
  .sliders { display: flex; flex-direction: column; gap: .35rem; padding: .4rem 0; min-width: min(22rem, 80vw); }
  .slider { display: flex; flex-direction: column; gap: .15rem; font-size: .85em; }
  .track { display: block; height: .5rem; border-radius: 3px; }
</style>
