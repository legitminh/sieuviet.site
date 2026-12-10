<script lang="ts">
  // The keyboard drawn in a style, at the size it has on screen: the phone keyboard (iOS and Android
  // lay their keys out the same way) or the Mac guide panel. Sizes and placement follow the native
  // renderers (KeyboardSurfaceView, KeyboardView, ASCIIKeyboardView). With a picture background, the
  // picture can be dragged, scrolled or pinched to resize, and twisted with two fingers to rotate.
  import { cssColor, imagePlacement, palette, clampStyle, type ImageTransform, type KeyboardStyle } from '../keyboard-style';
  import { t } from '../copy.svelte';
  let { style, image, dark, kind, onimage }: {
    style: KeyboardStyle; image: string | null; dark: boolean; kind: 'phone' | 'guide';
    onimage?: (transform: ImageTransform) => void;
  } = $props();

  type Key = { label: string; x: number; units: number; row: number; size?: number };
  // The phone's letter layer: ten-unit rows, as on iOS and Android.
  const phoneKeys: Key[] = [
    ...[...'qwertyuiop'].map((label, i) => ({ label, x: i, units: 1, row: 0 })),
    ...[...'asdfghjkl'].map((label, i) => ({ label, x: i + 0.5, units: 1, row: 1 })),
    { label: '⇧', x: 0, units: 1.25, row: 2, size: 15 },
    ...[...'zxcvbnm'].map((label, i) => ({ label, x: i + 1.5, units: 1, row: 2 })),
    { label: '⌫', x: 8.75, units: 1.25, row: 2, size: 15 },
    { label: '123', x: 0, units: 1.25, row: 3, size: 15 }, { label: '🌐', x: 1.25, units: 1.25, row: 3, size: 15 },
    { label: '', x: 2.5, units: 5, row: 3 }, { label: '⏎', x: 7.5, units: 2.5, row: 3, size: 15 }
  ];
  // The Mac guide's three rows of 48-point keys.
  const guideKeys: Key[] = ['qwertyuiop', 'asdfghjkl;', "zxcvbnm,./"].flatMap((row, r) =>
    [...row].map((label, i) => ({ label, x: i, units: 1, row: r, size: 16 })));

  let width = $state(390);
  let colors = $derived(palette(style, dark));
  // Phone: the same unit, gaps and margins as the native keyboards; 42-point rows when wider than 600.
  let phone = $derived.by(() => {
    const w = Math.min(width, 768);
    const rowHeight = w > 600 ? 42 : 48;
    const vertical = Math.max(0, style.margin - 2);
    const unit = (w - 2 * style.margin) / 10;
    return { width: w, height: 4 * rowHeight + 2 * vertical, keys: phoneKeys.map((key) => ({ ...key,
      left: style.margin + key.x * unit + style.keyGapX / 2, top: vertical + key.row * rowHeight + style.keyGapY / 2,
      w: Math.max(1, key.units * unit - style.keyGapX), h: Math.max(1, rowHeight - style.keyGapY) })) };
  });
  // Guide: 11 + margin beside the keys, 9 + margin below and 5 + margin above, as KeyboardPanel lays it out.
  let guide = $derived.by(() => {
    const side = 11 + style.margin, bottom = 9 + style.margin, top = 5 + style.margin;
    return { width: 480 + 2 * side, height: 144 + top + bottom, keys: guideKeys.map((key) => ({ ...key,
      left: side + key.x * 48 + style.keyGapX / 2, top: top + key.row * 48 + style.keyGapY / 2,
      w: Math.max(1, 48 - style.keyGapX), h: Math.max(1, 48 - style.keyGapY) })) };
  });
  let layout = $derived(kind === 'guide' ? guide : phone);
  let scale = $derived(kind === 'guide' ? Math.min(1, width / guide.width) : 1);

  let natural = $state({ width: 0, height: 0 });
  $effect(() => {
    if (!image) { natural = { width: 0, height: 0 }; return; }
    const probe = new Image();
    probe.onload = () => { natural = { width: probe.naturalWidth, height: probe.naturalHeight }; };
    probe.src = image;
  });
  let placed = $derived(imagePlacement(style, natural.width, natural.height, layout.width, layout.height));
  let showImage = $derived(style.background === 'image' && !!image && natural.width > 0);

  const family = $derived(style.font === 'system' ? 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
    : 'ui-monospace, SFMono-Regular, Menlo, "Roboto Mono", monospace');
  let pressed = $state<number | null>(null);

  // Moving the picture: one pointer drags; two pinch (size) and twist (rotation); the wheel resizes.
  const pointers = new Map<number, { x: number; y: number }>();
  let gesture: { transform: ImageTransform; points: { x: number; y: number }[] } | null = null;
  const setTransform = (next: ImageTransform) => onimage?.({ x: clampStyle('imageX', next.x), y: clampStyle('imageY', next.y),
    scale: clampStyle('imageScale', next.scale), rotation: clampStyle('imageRotation', next.rotation) });
  function begin() { gesture = { transform: { ...style.image }, points: [...pointers.values()].map((p) => ({ ...p })) }; }
  function down(event: PointerEvent) {
    if (!showImage || !onimage) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    begin();
  }
  function move(event: PointerEvent) {
    if (!gesture || !pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const now = [...pointers.values()], start = gesture.points, base = gesture.transform;
    if (now.length === 1 && start.length === 1) {
      setTransform({ ...base, x: base.x + (now[0].x - start[0].x) / scale / layout.width, y: base.y + (now[0].y - start[0].y) / scale / layout.height });
    } else if (now.length >= 2 && start.length >= 2) {
      const span = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(b.x - a.x, b.y - a.y);
      const angle = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      const ratio = span(now[0], now[1]) / Math.max(1, span(start[0], start[1]));
      let turn = angle(now[0], now[1]) - angle(start[0], start[1]);
      turn = ((turn + 540) % 360) - 180;
      const [m0, m1] = [mid(start[0], start[1]), mid(now[0], now[1])];
      setTransform({ x: base.x + (m1.x - m0.x) / scale / layout.width, y: base.y + (m1.y - m0.y) / scale / layout.height,
        scale: base.scale * ratio, rotation: ((base.rotation + turn + 540) % 360) - 180 });
    }
  }
  function up(event: PointerEvent) {
    pointers.delete(event.pointerId);
    if (pointers.size) begin(); else gesture = null;
  }
  function wheel(event: WheelEvent) {
    if (!showImage || !onimage) return;
    event.preventDefault();
    setTransform({ ...style.image, scale: style.image.scale * Math.exp(-event.deltaY / 500) });
  }
</script>

<div class="frame" bind:clientWidth={width} aria-label={t('stylePreview')} role="img">
  <div class="scaler" style:width="{layout.width * scale}px" style:height="{layout.height * scale}px">
    <div class="keyboard" role="presentation" class:guide={kind === 'guide'} class:movable={showImage && !!onimage}
      style:width="{layout.width}px" style:height="{layout.height}px" style:transform="scale({scale})"
      style:background={cssColor(colors.background)} style:font-family={family}
      onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up} onwheel={wheel}>
      {#if showImage && image}
        <img src={image} alt="" draggable="false" style:width="{placed.width}px" style:height="{placed.height}px"
          style:left="{placed.x}px" style:top="{placed.y}px" style:transform="translate(-50%, -50%) rotate({placed.rotation}deg)" />
      {/if}
      <div class="overlay" style:background={cssColor(colors.overlay)}></div>
      {#each layout.keys as key, index}
        {@const down = pressed === index}
        <span class="key" role="presentation" style:left="{key.left}px" style:top="{key.top}px" style:width="{key.w}px" style:height="{key.h}px"
          style:border-radius="{style.keyRadius}px" style:border="{style.borderWidth}px solid {cssColor(colors.border)}"
          style:background={cssColor(down ? colors.pressed : colors.key)} style:color={cssColor(down ? colors.pressedText : colors.text)}
          style:box-shadow="0 {style.shadowOffsetY}px {style.shadowRadius}px {cssColor(colors.shadow)}"
          style:font-size="{(key.size ?? 19) * style.fontSize / 19}px"
          style:-webkit-text-stroke="{style.textStrokeWidth}px {cssColor(colors.textStroke)}"
          onpointerdown={() => { if (!showImage || !onimage) pressed = index; }}
          onpointerup={() => (pressed = null)} onpointerleave={() => (pressed = null)}>{key.label}</span>
      {/each}
    </div>
  </div>
</div>

<style>
  .frame { width: 100%; display: flex; justify-content: center; overflow: hidden; }
  .scaler { position: relative; flex: 0 0 auto; }
  .keyboard { position: absolute; left: 0; top: 0; transform-origin: 0 0; overflow: hidden; touch-action: none; user-select: none; }
  .keyboard.guide { border-radius: 8px; box-shadow: 0 0 0 1px color-mix(in srgb, var(--primary) 30%, transparent); }
  .keyboard.movable { cursor: grab; }
  .keyboard.movable:active { cursor: grabbing; }
  img { position: absolute; max-width: none; pointer-events: none; }
  .overlay { position: absolute; inset: 0; pointer-events: none; }
  .key { position: absolute; box-sizing: border-box; display: flex; align-items: center; justify-content: center;
    line-height: 1; white-space: nowrap; overflow: hidden; paint-order: stroke fill; }
  .keyboard.movable .key { pointer-events: none; }
</style>
