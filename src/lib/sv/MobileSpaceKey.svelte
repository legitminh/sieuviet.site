<script lang="ts">
  let { onpress, ondragstart, onmove, onlines, ondragend, pressed = false, label = "space", name = null }: {
    label?: string;
    /** The keyboard just switched to; the space bar names it for a moment, then fades back. */
    name?: { text: string } | null;
    onpress: () => void;
    ondragstart: () => void;
    /** Horizontal drag: move the caret by characters. */
    onmove: (steps: number) => void;
    /** Vertical drag: move the caret by lines. */
    onlines?: (lines: number) => void;
    ondragend?: () => void;
    pressed?: boolean;
  } = $props();

  let timer: ReturnType<typeof setTimeout> | undefined;
  let dragging = $state(false);
  let lastX = 0;
  let lastY = 0;
  let remainder = 0;
  let vertical = 0;
  let pointer = -1;
  let shownName = $state('');
  let showing = $state(false);
  let fade: ReturnType<typeof setTimeout> | undefined;

  // A new object each switch, so switching back to the same keyboard shows it again.
  $effect(() => {
    if (!name) return;
    shownName = name.text;
    showing = true;
    clearTimeout(fade);
    fade = setTimeout(() => { showing = false; }, 1200);
    return () => clearTimeout(fade);
  });

  function reset() {
    if (timer) clearTimeout(timer);
    timer = undefined;
    if (dragging) ondragend?.();
    dragging = false;
    remainder = 0;
    vertical = 0;
    pointer = -1;
  }

  function down(event: PointerEvent) {
    event.preventDefault();
    showing = false;
    pointer = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    remainder = 0;
    vertical = 0;
    event.currentTarget instanceof HTMLElement && event.currentTarget.setPointerCapture(pointer);
    timer = setTimeout(() => {
      dragging = true;
      ondragstart();
    }, 350);
  }

  function move(event: PointerEvent) {
    if (!dragging || event.pointerId !== pointer) return;
    remainder += event.clientX - lastX;
    lastX = event.clientX;
    const steps = Math.trunc(remainder / 12);
    if (steps) {
      remainder -= steps * 12;
      onmove(steps);
    }
    vertical += event.clientY - lastY;
    lastY = event.clientY;
    const lines = Math.trunc(vertical / 24);
    if (lines && onlines) {
      vertical -= lines * 24;
      onlines(lines);
    }
  }

  function up(event: PointerEvent) {
    if (event.pointerId !== pointer) return;
    const wasDragging = dragging;
    reset();
    if (!wasDragging) onpress();
  }
</script>

<button
  type="button"
  class:pressed={pressed || dragging}
  aria-label={label}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={reset}
><span class="name" class:showing aria-hidden="true">{shownName}</span></button>

<style>
  /* Two units of the touch keyboard's 10-unit rows. */
  button {
    grid-column: span 2;
    flex: 2 1 0;
    min-width: 0;
    min-height: var(--keyboard-key-height, 42px);
    padding: 0;
    border: 1px solid var(--space-color, color-mix(in srgb, hsl(5.625 65% 55%) 60%, var(--primary, #fff)));
    border-radius: 4px;
    color: var(--space-color, currentColor);
    background: var(--keyboard-key-background, transparent);
    touch-action: none;
  }
  .name {
    display: block; overflow: hidden; padding: 0 6px; font-size: 13px; text-overflow: ellipsis; white-space: nowrap;
    opacity: 0; transition: opacity .4s ease;
  }
  .name.showing { opacity: 1; transition: none; }
  button:active, button.pressed {
    background: var(--space-color, currentColor);
  }
</style>
