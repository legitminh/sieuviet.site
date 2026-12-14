// The keyboard style shared by the iOS and Android keyboards and the Mac guide panel.
// Presets and limits come from vietmoi Design/keyboard-styles.json (copied here); the native
// apps read the same JSON (KeyboardStyle in Sources/Core and the Android app). Colors are #RRGGBBAA.
import catalog from './keyboard-styles.json';

export type StylePreset = 'sieuviet' | 'ios' | 'android' | 'custom';
export const stylePresets: StylePreset[] = ['sieuviet', 'ios', 'android', 'custom'];
export type ColorField = 'background' | 'overlay' | 'key' | 'border' | 'text' | 'textStroke' | 'shadow' | 'pressed' | 'pressedText';
export const colorFields: ColorField[] = ['background', 'overlay', 'key', 'border', 'text', 'textStroke', 'shadow', 'pressed', 'pressedText'];
export type NumberField = 'keyGapX' | 'keyGapY' | 'margin' | 'keyRadius' | 'borderWidth' | 'textStrokeWidth' | 'fontSize' | 'shadowRadius' | 'shadowOffsetY';
export const numberFields: NumberField[] = ['keyGapX', 'keyGapY', 'margin', 'keyRadius', 'borderWidth', 'textStrokeWidth', 'fontSize', 'shadowRadius', 'shadowOffsetY'];
export type Palette = Record<ColorField, string>;
export interface ImageTransform { x: number; y: number; scale: number; rotation: number }
export interface KeyboardStyle extends Record<NumberField, number> {
  preset: StylePreset;
  /** Use the dark palette in dark mode; when off, the light palette is used always. */
  followAppearance: boolean;
  font: 'mono' | 'system';
  /** A flat background color, or the picture (placed by `image`) over it. */
  background: 'color' | 'image';
  image: ImageTransform;
  light: Palette;
  dark: Palette;
}
/** [lowest, highest, step] of each number; image fields are imageX, imageY, imageScale and imageRotation. */
export const styleRanges = catalog.ranges as Record<NumberField | 'imageX' | 'imageY' | 'imageScale' | 'imageRotation', [number, number, number]>;
type Range = keyof typeof styleRanges;

export function clampStyle(name: Range, value: number) {
  const [low, high] = styleRanges[name];
  return Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : low;
}

/** "#RGB", "#RGBA", "#RRGGBB" or "#RRGGBBAA" → "#RRGGBBAA", or null. */
export function normalizeHex(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  let hex = value.trim().replace(/^#/, '');
  if (hex.length === 3 || hex.length === 4) hex = [...hex].map((c) => c + c).join('');
  if (hex.length === 6) hex += 'FF';
  return /^[0-9a-fA-F]{8}$/.test(hex) ? `#${hex.toUpperCase()}` : null;
}
export interface RGBA { r: number; g: number; b: number; a: number }
export function parseHex(value: string): RGBA {
  const hex = (normalizeHex(value) ?? '#00000000').slice(1);
  const part = (index: number) => parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  return { r: part(0), g: part(1), b: part(2), a: part(3) / 255 };
}
export function toHex({ r, g, b, a }: RGBA) {
  const byte = (value: number) => Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, '0');
  return `#${byte(r)}${byte(g)}${byte(b)}${byte(a * 255)}`.toUpperCase();
}
export const cssColor = (value: string) => { const { r, g, b, a } = parseHex(value); return `rgba(${r}, ${g}, ${b}, ${+a.toFixed(3)})`; };

/** Hue 0–360, saturation and value 0–100. */
export interface HSV { h: number; s: number; v: number }
export function rgbToHsv({ r, g, b }: RGBA): HSV {
  const [red, green, blue] = [r / 255, g / 255, b / 255];
  const max = Math.max(red, green, blue), min = Math.min(red, green, blue), delta = max - min;
  let h = 0;
  if (delta) {
    if (max === red) h = ((green - blue) / delta) % 6;
    else if (max === green) h = (blue - red) / delta + 2;
    else h = (red - green) / delta + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: max ? (delta / max) * 100 : 0, v: max * 100 };
}
export function hsvToRgb({ h, s, v }: HSV, a = 1): RGBA {
  const saturation = s / 100, value = v / 100;
  const chroma = value * saturation, x = chroma * (1 - Math.abs(((h / 60) % 2) - 1)), m = value - chroma;
  const [red, green, blue] = h < 60 ? [chroma, x, 0] : h < 120 ? [x, chroma, 0] : h < 180 ? [0, chroma, x]
    : h < 240 ? [0, x, chroma] : h < 300 ? [x, 0, chroma] : [chroma, 0, x];
  return { r: (red + m) * 255, g: (green + m) * 255, b: (blue + m) * 255, a };
}

const presets = catalog.presets as Record<Exclude<StylePreset, 'custom'>, Partial<KeyboardStyle>>;
const fallback: KeyboardStyle = {
  preset: 'sieuviet', followAppearance: true, font: 'mono', background: 'color', image: { x: 0, y: 0, scale: 1, rotation: 0 },
  keyGapX: 4, keyGapY: 6, margin: 5, keyRadius: 4, borderWidth: 1, textStrokeWidth: 0, fontSize: 19, shadowRadius: 0, shadowOffsetY: 0,
  light: { background: '#FFFFFFFF', overlay: '#00000000', key: '#FFFFFFFF', border: '#333333FF', text: '#333333FF',
    textStroke: '#00000000', shadow: '#00000000', pressed: '#333333FF', pressedText: '#FFFFFFFF' },
  dark: { background: '#000000FF', overlay: '#00000000', key: '#000000FF', border: '#CCCCCCFF', text: '#CCCCCCFF',
    textStroke: '#00000000', shadow: '#00000000', pressed: '#CCCCCCFF', pressedText: '#000000FF' }
};

/** Fields of `value` over `base`; invalid fields keep the base's. */
function merge(base: KeyboardStyle, value: Record<string, unknown>): KeyboardStyle {
  const style: KeyboardStyle = structuredClone(base);
  if (typeof value.followAppearance === 'boolean') style.followAppearance = value.followAppearance;
  if (value.font === 'mono' || value.font === 'system') style.font = value.font;
  if (value.background === 'color' || value.background === 'image') style.background = value.background;
  for (const name of numberFields) if (typeof value[name] === 'number') style[name] = clampStyle(name, value[name] as number);
  const image = value.image as Record<string, unknown> | undefined;
  if (image && typeof image === 'object') {
    for (const [key, range] of [['x', 'imageX'], ['y', 'imageY'], ['scale', 'imageScale'], ['rotation', 'imageRotation']] as const) {
      if (typeof image[key] === 'number') style.image[key] = clampStyle(range, image[key] as number);
    }
  }
  for (const mode of ['light', 'dark'] as const) {
    const colors = value[mode] as Record<string, unknown> | undefined;
    if (!colors || typeof colors !== 'object') continue;
    for (const field of colorFields) { const hex = normalizeHex(colors[field]); if (hex) style[mode][field] = hex; }
  }
  return style;
}

export function presetStyle(preset: StylePreset): KeyboardStyle {
  const style = merge(fallback, (presets[preset === 'custom' ? 'sieuviet' : preset] ?? {}) as Record<string, unknown>);
  style.preset = preset;
  return style;
}
/** The style a fresh install starts with: iOS and the Mac take the iOS look, Android its own, others siêw việt's. */
export function platformStyle(platform: string): KeyboardStyle {
  const defaults = catalog.platformDefaults as Record<string, StylePreset>;
  return presetStyle(defaults[platform] ?? defaults.default ?? 'sieuviet');
}
/** The web demo's platform for defaults: the browser's operating system. */
export function browserPlatform(): string {
  if (typeof navigator === 'undefined') return 'default';
  const agent = navigator.userAgent;
  if (/Android/i.test(agent)) return 'android';
  if (/iPhone|iPad|iPod/i.test(agent)) return 'ios';
  if (/Macintosh/i.test(agent)) return navigator.maxTouchPoints > 1 ? 'ios' : 'macos';
  return 'default';
}
/** Repairs a stored or native style; the named preset (else the platform's) fills anything missing. */
export function normalizeStyle(value: unknown, platform: string): KeyboardStyle {
  if (!value || typeof value !== 'object') return platformStyle(platform);
  const record = value as Record<string, unknown>;
  const preset = stylePresets.includes(record.preset as StylePreset) ? record.preset as StylePreset : null;
  const style = merge(preset ? presetStyle(preset) : platformStyle(platform), record);
  if (preset) style.preset = preset;
  return style;
}
export function palette(style: KeyboardStyle, dark: boolean): Palette { return style.followAppearance && dark ? style.dark : style.light; }

/** Where the picture is drawn in a keyboard of width × height: its center, its size (scale 1 just covers
 *  the keyboard) and its rotation in degrees. The native renderers use the same rule. */
export function imagePlacement(style: KeyboardStyle, imageWidth: number, imageHeight: number, width: number, height: number) {
  if (imageWidth <= 0 || imageHeight <= 0) return { x: width / 2, y: height / 2, width: 0, height: 0, rotation: 0 };
  const cover = Math.max(width / imageWidth, height / imageHeight) * style.image.scale;
  return { x: width / 2 + style.image.x * width, y: height / 2 + style.image.y * height,
    width: imageWidth * cover, height: imageHeight * cover, rotation: style.image.rotation };
}

/** Shrinks a picked picture to at most `limit` pixels on its longer side, as a JPEG data URL. */
export async function compressImage(file: Blob, limit = 1600, quality = 0.85): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, limit / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  } finally { URL.revokeObjectURL(url); }
}
