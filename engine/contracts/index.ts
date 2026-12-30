import { z } from 'zod';
export const id = z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
const numeric = '(?:0|[1-9]\\d*)';
const part = '(?:0|[1-9]\\d*|[0-9A-Za-z-]*[A-Za-z-][0-9A-Za-z-]*)';
const sem =
  numeric +
  '\\.' +
  numeric +
  '\\.' +
  numeric +
  '(?:-' +
  part +
  '(?:\\.' +
  part +
  ')*)?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?';
export const version = z.string().regex(new RegExp('^' + sem + '$'));
export const ref = z.string().refine((s) => {
  const [a, b, ...rest] = s.split('@');
  return (
    !rest.length && id.safeParse(a).success && version.safeParse(b).success
  );
}, 'expected id@semver');
export const format = z.enum(['landscape', 'portrait']);
export const variant = z.enum(['styled', 'geometric']);
const scripts = z.array(z.enum(['latin', 'cjk']));
const roles = z.enum(['display', 'heading', 'body', 'numeric']);
export const params = z.record(z.string(), z.unknown());
const base = {
  name: z.string().trim().min(1).optional(),
  category: id.optional(),
  tags: z.array(z.string().min(1)).optional(),
  id,
  version,
  dependencies: z.strictObject({
    npm: z.record(z.string(), version),
    assets: z.array(ref),
  }),
  params,
  usage: z.string().min(1),
  changelog: z.array(z.string()).min(1),
};
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
const typography = z.strictObject({
  fontId: ref,
  fallbackFontId: ref.optional(),
  weight: z.number().int().min(1).max(1000),
  letterSpacing: z.number(),
  lineHeight: z.number().positive(),
  textTransform: z.enum(['none', 'uppercase', 'lowercase', 'capitalize']),
});
export const StyleTokens = z.strictObject({
  palette: z.strictObject({
    background: hex,
    surface: hex,
    primary: hex,
    secondary: hex,
    accent: hex,
    text: hex,
    textMuted: hex,
    series: z.array(hex).min(1),
  }),
  typography: z.record(roles, typography),
  titleOutline: z
    .strictObject({
      widthEm: z.number().positive().max(0.15),
      split: z.enum(['first-space', 'none']),
      shadowEm: z
        .tuple([z.number().min(-0.2).max(0.2), z.number().min(-0.2).max(0.2)])
        .optional(),
    })
    .optional(),
  material: z.strictObject({
    fill: z.enum(['solid', 'linearGradient', 'radialGradient', 'glass']),
    stroke: z.string(),
    radius: z.number().nonnegative(),
    shadow: z.string(),
    glow: z.string(),
    finishes: z.record(id, z.string()).optional(),
    grain: z.number().min(0).max(1),
    blur: z.number().nonnegative(),
  }),
  decorations: z.record(id, id),
  background: ref,
});
export const TemplateManifest = z.strictObject({
  ...base,
  type: z.literal('template'),
  category: id,
  previewStyle: ref.optional(),
  prompt: z.string().min(1).optional(),
  tags: z.array(z.string()),
  variants: z.union([
    z.tuple([z.literal('styled')]),
    z.tuple([z.literal('styled'), z.literal('geometric')]),
  ]),
  formats: z.array(format).min(1),
  durationInFrames: z.number().int().positive(),
  capacity: z.record(
    format,
    z.record(z.string(), z.number().int().nonnegative()),
  ),
  styleRequirements: z.strictObject({
    slots: z.array(z.string()),
    typography: z.array(roles),
    decorationAnchors: z.array(id),
    minContrast: z.number().min(1).max(21),
    cjk: z.boolean(),
  }),
});
export const StyleManifest = z.strictObject({
  ...base,
  type: z.literal('style'),
  tags: z.array(z.string()),
  tokens: StyleTokens,
  provides: z.strictObject({
    slots: z.array(z.string()),
    typography: z.array(roles),
    decorationAnchors: z.array(id),
    scripts,
  }),
});
const file = z
  .string()
  .regex(/^[a-zA-Z0-9_.-]+$/)
  .refine((v) => v !== '.' && v !== '..');
export const FontManifest = z.strictObject({
  ...base,
  type: z.literal('font'),
  coverage: z.record(z.string(), z.string()).optional(),
  source: z.url(),
  license: z.string(),
  scripts,
  faces: z
    .array(
      z.strictObject({
        file,
        weight: z.number().int().positive(),
        unicodeRange: z.string().optional(),
      }),
    )
    .min(1),
});
export const BackgroundManifest = z.strictObject({
  ...base,
  type: z.literal('background'),
  tags: z.array(z.string()),
  media: file.optional(),
});
export const manifests = {
  template: TemplateManifest,
  style: StyleManifest,
  font: FontManifest,
  background: BackgroundManifest,
};
export type Kind = keyof typeof manifests;
export type TemplateManifest = z.infer<typeof TemplateManifest>;
export type StyleManifest = z.infer<typeof StyleManifest>;
export type StyleTokens = z.infer<typeof StyleTokens>;
export type FontManifest = z.infer<typeof FontManifest>;
export type BackgroundManifest = z.infer<typeof BackgroundManifest>;
export type Manifest =
  TemplateManifest | StyleManifest | FontManifest | BackgroundManifest;
export const CallConfig = z.strictObject({
  template: ref,
  variant,
  style: ref,
  background: ref,
  format,
  fps: z.number().int().positive(),
  durationInFrames: z.number().int().positive().nullable(),
  params,
});
export type CallConfig = z.infer<typeof CallConfig>;
export const JobSpec = z
  .strictObject({
    audio: z.string().optional(),
    format,
    style: ref,
    fps: z.number().int().positive().default(30),
    segments: z
      .array(
        z.strictObject({
          start: z.number().nonnegative(),
          end: z.number().positive(),
          text: z.string(),
          template: ref,
          params,
          transition: z.enum(['cut', 'fade']).default('cut'),
        }),
      )
      .min(1),
  })
  .superRefine((j, c) => {
    let last = 0;
    for (const [i, s] of j.segments.entries()) {
      if (
        Math.round(s.start * j.fps) < last ||
        Math.round(s.end * j.fps) <= Math.round(s.start * j.fps)
      )
        c.addIssue({
          code: 'custom',
          path: ['segments', i],
          message: 'empty or overlapping frame interval',
        });
      last = Math.round(s.end * j.fps);
    }
  });
export type JobSpec = z.infer<typeof JobSpec>;
