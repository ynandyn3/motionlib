import { clamp, mix, ease } from '@engine/runtime/model';
import type { Props } from './schema';
import type { Layout } from './layout';
export const timeline = [
  { phase: 'speaker', start: 0, end: 13 },
  { phase: 'mask', start: 13, end: 21 },
  { phase: 'arc', start: 21, end: 32 },
  { phase: 'lock', start: 32, end: 46 },
  { phase: 'push', start: 46, end: 59 },
  { phase: 'hold', start: 59, end: 92 },
];
export const motion = {
  timeline,
  curve: [0.38, 0, 0.32, 1],
  spring: { damping: 26, stiffness: 170 },
  stagger: 21,
  camera: [
    { frame: 0, scale: 1 },
    { frame: 33, scale: 1 },
    { frame: 53, scale: 1.7 },
    { frame: 91, scale: 1.72 },
  ],
  transition: { frames: 33, in: 'mask', out: 'lock', next: 'cut' },
  motionBlur: { shutterAngle: 150, samples: 3 },
} as const;
// Cubic Hermite curves through measured points; slopes are in normalized time.
function track(t: number, keys: number[][]) {
  for (let i = 1; i < keys.length; i++) {
    const [a, y, m] = keys[i - 1],
      [b, z, n] = keys[i];
    if (t > b) continue;
    const k = (t - a) / (b - a);
    return (
      mix(y, z, k * k * (3 - 2 * k)) +
      (b - a) * k * (1 - k) * (m * (1 - k) - n * k)
    );
  }
  return keys[keys.length - 1][1];
}
export function pose(f: number, p: Props, b: Layout) {
  const { w, h } = b,
    short = Math.min(w, h),
    size = short * p.window;
  const t = clamp((f / 30 - p.start) / (p.settle - p.start));
  const shrink = track(t, [
    [0, 0, 0],
    [0.255, 0.85, 1.1],
    [0.53, 0.958, 0.19],
    [1, 1, 0],
  ]);
  const dx = track(t, [
    [0, 0, 0],
    [0.25, 0.03, 0.72],
    [0.53, 0.72, 1.47],
    [0.8, 0.95, 0.42],
    [1, 1, 0],
  ]);
  const dy = track(t, [
    [0, 0, 0],
    [0.22, -0.45, 0],
    [0.53, 0.68, 2.4],
    [0.81, 0.95, 0.45],
    [1, 1, 0],
  ]);
  const spin = track(t, [
    [0, 0, 0],
    [0.25, 0.33, 2.6],
    [0.45, 1, 0],
    [0.55, 0.77, -2.7],
    [0.8, 0.15, -1.4],
    [1, 0, 0],
  ]);
  const pan = clamp((t - 0.04) / 0.24),
    shift = pan * pan * (3 - 2 * pan);
  const pushTime = (f / 30 - p.start) / (p.settle - p.start);
  const zoom = ease(motion, (pushTime - 0.62) / 0.69);
  const drift = ease(motion, (pushTime - 1.19) / 1.15);
  const factor = zoom * 0.96 + drift * 0.04;
  return {
    width: mix(w, size, shrink),
    height: mix(h, size, shrink),
    x: w / 2 + dx * ((w - size) / 2 - short * p.inset),
    y:
      h / 2 +
      (dy < 0 ? dy * short * 0.27 : dy * ((h - size) / 2 - short * p.inset)),
    angle: p.angle * spin,
    radius: size * 0.2 * shift,
    follow: shift,
    zoom: mix(1, p.push, factor),
    foregroundScale: mix(1, 0.88, ease(motion, (t - 0.24) / 0.76)),
    defocus:
      Math.sin(Math.PI * clamp((pushTime - 0.62) / 0.88)) *
      Math.min(1, (p.push - 1) * 2),
  };
}
