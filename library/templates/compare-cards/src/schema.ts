import { z } from 'zod';
import manifest from '../template.json';
import { mediaPath, shortText, seconds } from '@engine/runtime/fields';
export const capacity = manifest.capacity;
const index = z.number().int().min(1).max(4);
const fields = z.strictObject({
  context: z.boolean(),
  text: shortText,
  title2: shortText,
  title3: shortText,
  title4: shortText,
  detail1: shortText,
  detail2: shortText,
  detail3: shortText,
  detail4: shortText,
  order: z
    .array(index)
    .length(4)
    .refine((a) => new Set(a).size === 4),
  times: z
    .array(seconds)
    .length(4)
    .refine((a) => a.every((v, i) => !i || v > a[i - 1])),
  mutedOpacity: z.number().min(0).max(0.75),
  selected: z.array(index),
});
export const schema = z.preprocess(
  (p) =>
    p && typeof p === 'object' && !Array.isArray(p)
      ? { ...manifest.params, ...p }
      : p,
  fields,
);
export type Props = z.infer<typeof fields>;
