import { z } from 'zod';
export const mediaPath = z
  .string()
  .refine(
    (s) =>
      !s ||
      (!s.startsWith('/') &&
        !s.includes('..') &&
        !/[:?#\\]/.test(s) &&
        /\.(png|webp|jpe?g|mp4|mov|webm)$/i.test(s)),
    '请填写 library 内相对路径',
  );
export const shortText = z.string().trim().min(1).max(42);
export const seconds = z.number().min(0).max(3600);
