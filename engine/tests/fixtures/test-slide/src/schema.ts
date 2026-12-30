import { z } from 'zod';
import manifest from '../template.json';
export const schema = z.strictObject({
  text: z.string().default(manifest.params.text),
});
export const capacity = manifest.capacity;
