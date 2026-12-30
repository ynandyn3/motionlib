import { z } from 'zod';
import manifest from '../template.json';
import { mediaPath, shortText, seconds } from '@engine/runtime/fields';
export const capacity = manifest.capacity;
const fields = z.strictObject({
  context: z.boolean(),
  text: shortText,
  next: z.string().max(24),
  row: shortText,
  nextRow: shortText,
  times: z
    .array(seconds)
    .length(2)
    .refine((a) => a[1] > a[0] + 0.5),
  anchorX: z.number().min(0.08).max(0.88),
  anchorY: z.number().min(0.08).max(0.78),
  showGuide: z.boolean(),
  showCursor: z.boolean(),
});
export const schema = z.preprocess(
  (p) =>
    p && typeof p === 'object' && !Array.isArray(p)
      ? { ...manifest.params, ...p }
      : p,
  fields,
);
export type Props = z.infer<typeof fields>;
