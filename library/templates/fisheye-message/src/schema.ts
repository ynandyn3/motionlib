import { z } from 'zod';
import manifest from '../template.json';
import { mediaPath, shortText } from '@engine/runtime/fields';
export const capacity = manifest.capacity;
const unit = z.number().min(0).max(1);
const fields = z
  .strictObject({
    context: z.boolean(),
    source: mediaPath,
    sender: shortText.max(14),
    time: shortText.max(16),
    line1: shortText.max(18),
    line2: shortText.max(18),
    line4: z.string().max(18),
    prefix: z.string().max(10),
    text: shortText.max(8),
    suffix: z.string().max(12),
    strength: z.number().min(0).max(1.5),
    moire: unit,
    vignette: unit,
    at: z.number().min(0),
    wipe: z.number().min(0.04),
    region: z
      .tuple([unit, unit, unit, unit])
      .refine(([x, y, w, h]) => w > 0 && h > 0 && x + w <= 1 && y + h <= 1),
  })
  .refine(
    (p) => p.prefix.length + p.text.length + p.suffix.length <= 18,
    '关键词所在行最多 18 字',
  );
export const schema = z.preprocess(
  (p) =>
    p && typeof p === 'object' && !Array.isArray(p)
      ? { ...manifest.params, ...p }
      : p,
  fields,
);
export type Props = z.infer<typeof fields>;
