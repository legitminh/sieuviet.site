<script lang="ts">
  // Play/pause and restart for a demo, as Keyflow buttons in the tutorial's frame.
  import { Button } from '@legitminh/keyflow';
  import { tt } from './copy';
  let { playing, toggle, restart, step }: { playing: boolean; toggle: () => void; restart: () => void; step?: () => void } = $props();
</script>

<div class="controls">
  <Button on_close={toggle}>{playing ? `❚❚ ${tt('pause')}` : `▶ ${tt('play')}`}</Button>
  <Button on_close={restart}>↺ {tt('restart')}</Button>
  {#if step && !playing}<Button on_close={step}>→ {tt('step')}</Button>{/if}
</div>

<style>
  .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 0 .75rem; min-height: var(--min-box); font-size: .9em; }
</style>
