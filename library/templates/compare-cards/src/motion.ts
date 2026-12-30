export const timeline = [
  { phase: 'appear', start: 0, end: 11 },
  { phase: 'emphasis', start: 11, end: 242 },
  { phase: 'hold', start: 242, end: 285 },
  { phase: 'exit', start: 285, end: 300 },
];
export const motion = {
  timeline,
  curve: [0.22, 1, 0.36, 1],
  spring: { damping: 18, stiffness: 190 },
  stagger: 2,
  camera: [{ frame: 0, scale: 1 }],
  transition: { frames: 15, in: 'fade', out: 'fade', next: 'cut' },
  motionBlur: { shutterAngle: 80, samples: 2 },
} as const;
import { clamp, ease, recoil, mix } from '@engine/runtime/model';
import type { Props } from './schema';
export function pose(f: number, end: number, i: number, p: Props) {
  const tick = f - p.times[p.order.indexOf(i + 1)] * 30;
  const active = ease(motion, tick / 8);
  const show = ease(motion, (f - i * motion.stagger) / 9);
  const out = clamp(
    (f - end + motion.transition.frames + i) / motion.transition.frames,
  );
  const scale =
    1 +
    0.054 * Math.sin(Math.PI * clamp(tick / 12)) +
    0.075 * (recoil(motion, tick) - active);
  return {
    active,
    scale,
    opacity: show * (1 - out) * mix(p.mutedOpacity, 1, active),
    y: (1 - show) * 34 + out * out * 40,
  };
}
