import { z } from 'zod';
import manifest from '../template.json';
import { mediaPath, shortText, seconds } from '@engine/runtime/fields';
export const capacity = manifest.capacity;
const fields = z.strictObject({
  context: z.boolean(),
  text: shortText,
  logo: mediaPath,
  at: seconds,
  overshoot: z.number().min(0).max(0.14),
  showLogo: z.boolean(),
});
export const schema = z.preprocess(
  (p) =>
    p && typeof p === 'object' && !Array.isArray(p)
      ? { ...manifest.params, ...p }
      : p,
  fields,
);
export type Props = z.infer<typeof fields>;
