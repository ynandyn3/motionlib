import { z } from 'zod';
const frames = z.number().int().nonnegative();
export const MotionSpec = z.object({
  timeline: z
    .array(
      z.strictObject({ phase: z.string().min(1), start: frames, end: frames }),
    )
    .min(1),
  curve: z.tuple([
    z.number().min(0).max(1),
    z.number(),
    z.number().min(0).max(1),
    z.number(),
  ]),
  spring: z.object({
    damping: z.number().positive(),
    stiffness: z.number().positive(),
  }),
  stagger: frames,
  camera: z
    .array(
      z.object({
        frame: frames,
        scale: z.number().positive().optional(),
        x: z.number().optional(),
        y: z.number().optional(),
        rotation: z.number().optional(),
        depth: z.number().optional(),
      }),
    )
    .min(1),
  transition: z.object({
    frames,
    in: z.string(),
    out: z.string(),
    next: z.string(),
  }),
  motionBlur: z.object({
    shutterAngle: z.number().min(0).max(360),
    samples: z.number().int().positive(),
  }),
});
