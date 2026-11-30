// The clock behind every tutorial animation: a looping time in seconds that the
// demos turn into positions. It starts playing unless the reader asked for reduced
// motion; then it waits, paused on a useful frame, for Play or a step.

export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Loop {
  /** Seconds into the current pass, 0 ≤ time < duration. */
  time = $state(0);
  playing = $state(false);
  private frame = 0;
  private last = 0;
  private duration: number;
  private paused: number;

  /** `pausedAt` is the frame shown when motion is reduced or before the first play. */
  constructor(duration: number, pausedAt = 0) {
    this.duration = duration;
    this.paused = pausedAt;
    this.time = pausedAt;
  }
  /** Begin on mount; returns the cleanup for an $effect or onMount. */
  start() {
    // Played from the start; the paused frame is only for readers who asked for reduced motion.
    if (!prefersReducedMotion()) { this.time = 0; this.play(); }
    return () => this.pause();
  }
  play() {
    if (this.playing || typeof requestAnimationFrame === 'undefined') return;
    this.playing = true;
    this.last = performance.now();
    const tick = (now: number) => {
      if (!this.playing) return;
      this.time = (this.time + (now - this.last) / 1000) % this.duration;
      this.last = now;
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }
  pause() {
    this.playing = false;
    if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.frame);
  }
  toggle() { if (this.playing) this.pause(); else this.play(); }
  restart() { this.time = 0; if (!this.playing) this.play(); }
  /** Jump to a moment, for stepping while paused. */
  seek(time: number) { this.time = ((time % this.duration) + this.duration) % this.duration; }
  get pausedFrame() { return this.paused; }
}

/** Piecewise-linear value at `time` through [time, value] stops, eased between them. */
export function track(time: number, stops: [number, number][]) {
  if (time <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [t1, v1] = stops[i];
    const [t0, v0] = stops[i - 1];
    if (time <= t1) {
      const p = t1 === t0 ? 1 : (time - t0) / (t1 - t0);
      const eased = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      return v0 + (v1 - v0) * eased;
    }
  }
  return stops[stops.length - 1][1];
}
/** True while `time` is inside any [start, end) window. */
export const during = (time: number, ...windows: [number, number][]) => windows.some(([a, b]) => time >= a && time < b);
