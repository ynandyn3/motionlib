import { z } from 'zod';
import manifest from '../template.json';
import { mediaPath, shortText, seconds } from '@engine/runtime/fields';
export const capacity = manifest.capacity;
const fields = z.strictObject({
  context: z.boolean(),
  text: shortText,
  subject: mediaPath,
  images: z.array(mediaPath).length(12),
  cues: z
    .array(
      z.strictObject({
        at: seconds,
        item: z.number().int().min(1).max(12),
        hold: z.number().min(0.1).max(60),
        label: z.string().max(20).optional(),
      }),
    )
    .refine(
      (list) =>
        list.every(
          (c, i) => !i || c.at >= list[i - 1].at + list[i - 1].hold + 0.8,
        ),
      '相邻聚焦需留出进退场时间',
    ),
  turns: z.number().min(-3).max(3),
  zoom: z.number().min(0.7).max(1.15),
});
export const schema = z.preprocess(
  (p) =>
    p && typeof p === 'object' && !Array.isArray(p)
      ? { ...manifest.params, ...p }
      : p,
  fields,
);
export type Props = z.infer<typeof fields>;
