export const timeline = [
  { phase: 'expand', start: 0, end: 52 },
  { phase: 'hold', start: 52, end: 93 },
  { phase: 'return', start: 93, end: 105 },
  { phase: 'orbit', start: 105, end: 132 },
  { phase: 'focus', start: 132, end: 191 },
  { phase: 'release', start: 191, end: 203 },
  { phase: 'settle', start: 203, end: 218 },
  { phase: 'exit', start: 218, end: 240 },
];
export const motion = {
  timeline,
  curve: [0.16, 1, 0.3, 1],
  spring: { damping: 16, stiffness: 170 },
  stagger: 1,
  camera: [{ frame: 0, scale: 1 }],
  transition: { frames: 22, in: 'expand', out: 'fade', next: 'cut' },
  motionBlur: { shutterAngle: 160, samples: 2 },
} as const;
import { clamp, mix, ease, recoil } from '@engine/runtime/model';
import type { Props } from './schema';
type OrbitBox = (typeof import('./layout').layout)['landscape'];
export function pose(f: number, end: number, i: number, p: Props, b: OrbitBox) {
  const time = f / 30;
  const intro = ease(motion, (f - i * motion.stagger * 0.22) / 28),
    exit = ease(
      motion,
      (f - end + motion.transition.frames) / motion.transition.frames,
    );
  const theta = 2 * Math.PI * (i / 12 - (time * p.turns) / 8 + 0.52);
  const depth = Math.sin(theta),
    side = Math.cos(theta);
  const spread = (0.07 + 0.93 * intro) * (1 - 0.82 * exit);
  const cue = p.cues.find(
    (c) => c.item === i + 1 && time >= c.at && time < c.at + c.hold + 0.8,
  );
  const elapsed = cue ? (time - cue.at) * 30 : 0;
  const enter = cue ? ease(motion, elapsed / 12) : 0;
  const leave = cue ? ease(motion, (elapsed - 12 - 30 * cue.hold) / 12) : 0;
  const focus = enter * (1 - leave);
  const scale = 1 + 0.25 * depth;
  const base = b.card * scale * spread;
  const size = mix(
    base,
    b.focusSize * p.zoom * (1 + 0.26 * (recoil(motion, elapsed) - 1)),
    focus,
  );
  const label = cue?.label || p.text;
  return {
    x: mix(b.cx + side * b.rx * spread, b.focusX, focus),
    y: mix(b.cy + depth * b.ry * spread, b.focusY, focus),
    depth,
    angle: side * 19 * (1 - focus) - focus * 4,
    size,
    focus,
    label,
    z: focus > 0.01 ? 100 : Math.round(40 + depth * 36),
    opacity:
      clamp(intro * 3) * (1 - exit) * (1 - 0.16 * clamp(-depth) * (1 - focus)),
  };
}
