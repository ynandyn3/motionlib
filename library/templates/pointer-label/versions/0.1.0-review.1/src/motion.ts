export const timeline = [
  { phase: 'approach', start: 0, end: 14 },
  { phase: 'click', start: 14, end: 31 },
  { phase: 'hold', start: 31, end: 61 },
  { phase: 'move', start: 61, end: 76 },
  { phase: 'switch', start: 76, end: 114 },
  { phase: 'exit', start: 114, end: 126 },
];
export const motion = {
  timeline,
  curve: [0.2, 0.84, 0.25, 1],
  spring: { damping: 20, stiffness: 220 },
  stagger: 0,
  camera: [{ frame: 0, scale: 1 }],
  transition: { frames: 12, in: 'click', out: 'fade', next: 'cut' },
  motionBlur: { shutterAngle: 100, samples: 2 },
} as const;
import { clamp, ease, recoil } from '@engine/runtime/model';
import type { Props } from './schema';
export function pose(f: number, end: number, p: Props) {
  const [a, b] = p.times.map((t) => t * 30),
    second = !!p.next && f >= b;
  const local = f - (second ? b : a),
    switching = p.next ? ease(motion, (f - b + 14) / 14) : 0;
  const out = clamp(
    (f - end + motion.transition.frames) / motion.transition.frames,
  );
  const reveal = ease(motion, (local - 2) / 7);
  const hidden = !second && p.next ? clamp((f - b + 5) / 5) : 0;
  return {
    second,
    local,
    switching,
    out,
    opacity: reveal * (1 - hidden) * (1 - out),
    pop: 0.94 + 0.06 * recoil(motion, local - 2),
    press: 1 - 0.17 * Math.sin(Math.PI * clamp((local + 2) / 7)),
    approach: 1 - ease(motion, (f - a + 14) / 14),
  };
}
