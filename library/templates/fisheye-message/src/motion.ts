import { clamp, ease, mix } from '@engine/runtime/model';
import type { Props } from './schema';
export const timeline = [
  { phase: 'drift', start: 0, end: 31 },
  { phase: 'wipe', start: 31, end: 41 },
  { phase: 'hold', start: 41, end: 61 },
];
export const motion = {
  timeline,
  curve: [0.27, 0.18, 0.31, 1],
  spring: { damping: 32, stiffness: 150 },
  stagger: 31,
  camera: [
    { frame: 0, scale: 1, rotation: -1 },
    { frame: 35, scale: 1.035, rotation: 3.8 },
  ],
  transition: { frames: 10, in: 'drift', out: 'hold', next: 'cut' },
  motionBlur: { shutterAngle: 72, samples: 2 },
} as const;
export function pose(f: number, p: Props) {
  const [a, b] = motion.camera;
  const travel = ease(motion, f / b.frame);
  return {
    x: mix(0.005, 0.033, travel),
    y: mix(0.02, -0.018, travel),
    roll: mix(a.rotation, b.rotation, travel),
    zoom: mix(a.scale, b.scale, travel),
    axis: mix(0, 0.19, travel),
    reveal: clamp((f / 30 - p.at) / p.wipe),
  };
}
// Inverse radial sampling. A smaller central derivative expands the focal area.
export function displacement(u: number, v: number, media = false) {
  const r = u * u + v * v;
  const k = media ? -0.32 * (1 - r / 2) : (0.59 * r) / (1 + 0.48 * r) - 0.285;
  return [u * k, v * k];
}
