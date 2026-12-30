export const timeline = [
  { phase: 'lead', start: 0, end: 6 },
  { phase: 'punch', start: 6, end: 20 },
  { phase: 'hold', start: 20, end: 77 },
  { phase: 'exit', start: 77, end: 90 },
];
export const motion = {
  timeline,
  curve: [0.16, 0.86, 0.25, 1],
  spring: { damping: 17, stiffness: 250 },
  stagger: 0,
  camera: [{ frame: 0, scale: 1 }],
  transition: { frames: 13, in: 'punch', out: 'fade', next: 'cut' },
  motionBlur: { shutterAngle: 120, samples: 2 },
} as const;
import { clamp, ease, recoil } from '@engine/runtime/model';
export function pose(f: number, end: number, at: number, over: number) {
  const u = f - at * 30,
    out = clamp(
      (f - end + motion.transition.frames) / motion.transition.frames,
    );
  const pop =
    u < 6
      ? 0.38 + (0.62 + over) * ease(motion, u / 6)
      : 1 + over * (1 - recoil(motion, u - 6));
  return {
    scale: pop * (1 - 0.1 * out * out),
    opacity: clamp(u / 3) * (1 - out * out),
    dy:
      (1 - ease(motion, u / 6)) * 76 -
      over * 440 * (1 - recoil(motion, u - 6)) +
      out * out * 58,
  };
}
