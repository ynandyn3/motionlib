import { z } from 'zod';
import manifest from '../template.json';
import { mediaPath, shortText } from '@engine/runtime/fields';
export const capacity = manifest.capacity;
const card = shortText.max(8);
const fields = z
  .strictObject({
    context: z.boolean(),
    subject: mediaPath,
    screen: mediaPath,
    text: shortText.max(14),
    card1: card,
    card2: card,
    card3: card,
    card4: card,
    start: z.number().nonnegative(),
    settle: z.number().positive(),
    angle: z.number().min(-45).max(45),
    window: z.number().min(0.25).max(0.65),
    push: z.number().min(1).max(2),
    inset: z.number().min(0).max(0.15),
  })
  .refine((p) => p.settle - p.start >= 0.45, '旋落时长至少为 0.45 秒');
export const schema = z.preprocess(
  (p) =>
    p && typeof p === 'object' && !Array.isArray(p)
      ? { ...manifest.params, ...p }
      : p,
  fields,
);
export type Props = z.infer<typeof fields>;
