export const timeline = [
  { phase: 'enter', start: 0, end: 30 },
  { phase: 'hold', start: 30, end: 60 },
];
export const motion = {
  timeline,
  curve: [0.22, 1, 0.36, 1] as const,
  spring: { damping: 18, stiffness: 100 },
  stagger: 0,
  camera: [{ frame: 0, scale: 1 }],
  transition: { frames: 8, in: 'slide', out: 'cut', next: 'cut' },
  motionBlur: { shutterAngle: 0, samples: 1 },
};
