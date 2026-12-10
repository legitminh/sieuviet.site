<script lang="ts">
  // A number between two arrows: ◀ steps down, ▶ steps up, and the number itself can be typed.
  import { Button, NumberBox } from '@legitminh/keyflow';
  import { t } from '../copy.svelte';
  let { label, value, min, max, step, format, onchange }: {
    label: string; value: number; min: number; max: number; step: number;
    format?: (value: number) => string; onchange: (value: number) => void;
  } = $props();
  let current = $state(0);
  $effect(() => { current = value; });
  const digits = $derived(String(step).includes('.') ? String(step).split('.')[1].length : 0);
  const set = (next: number) => {
    const snapped = +(Math.round(next / step) * step).toFixed(digits);
    const clamped = Math.min(max, Math.max(min, snapped));
    current = clamped;
    if (clamped !== value) onchange(clamped);
  };
</script>

<span class="stepper" role="group" aria-label={label}>
  <Button on_close={() => set(value - step)} disabled={value <= min}><span aria-label={`${t('decrease')} ${label}`}>◀</span></Button>
  <NumberBox bind:value={current} {min} {max} {step} {label} {format} width="7ch" onchange={(next) => set(next)} />
  <Button on_close={() => set(value + step)} disabled={value >= max}><span aria-label={`${t('increase')} ${label}`}>▶</span></Button>
</span>

<style>
  .stepper { display: inline-flex; align-items: center; gap: .25rem; }
</style>
