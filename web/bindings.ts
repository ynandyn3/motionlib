import { registry } from '../generated/registry';
import { describe, pin } from '../engine/registry/catalog';
import { resolve, asset } from '../engine/runtime/resolve';
import type {
  Manifest,
  CallConfig,
  TemplateManifest,
} from '../engine/contracts';

export const library = Object.entries(registry)
  .filter(([k]) => !k.includes('@'))
  .map(([, a]) => a.manifest);
export const published = (m: Manifest) =>
  registry[m.type + ':' + pin(m)]?.hash === registry[m.type + ':' + m.id].hash;
const active = library.filter(published);
export const styles = active.filter((m) => m.type === 'style');
export const backgrounds = active.filter((m) => m.type === 'background');
export const templates = active.filter((m) => m.type === 'template');
export const title = (m: Manifest) => describe(m).name;
export const byRef = (id: string) => active.find((m) => pin(m) === id);
export function makeCall(
  t: TemplateManifest,
  style: string,
  format: CallConfig['format'],
  background?: string,
) {
  const s = asset(registry, 'style', style).manifest;
  const c: CallConfig = {
    template: pin(t),
    style,
    format,
    variant: s.id === 'geometric' ? 'geometric' : 'styled',
    background: background || s.tokens.background,
    fps: 30,
    durationInFrames: null,
    params: t.params,
  };
  return c;
}
export function inspect(c: CallConfig) {
  try {
    const result = resolve(registry, c);
    return {
      ok: result.compat.ok,
      issues: result.compat.issues.map((i) => i.message),
      level: result.compat.level,
    };
  } catch (e) {
    return { ok: false, issues: [(e as Error).message], level: 'incompatible' };
  }
}
export function defaultCall(m: Manifest): CallConfig | undefined {
  if (!published(m)) return;
  if (m.type === 'font' && m.params.previewStyle) {
    const demo = styles.find(
      (s) =>
        s.id === m.params.previewStyle &&
        s.tokens.typography.display.fontId === pin(m),
    );
    if (demo) return defaultCall(demo);
  }
  const preferred =
    m.type === 'style'
      ? templates.find((t) => t.id === m.params.previewTemplate)
      : undefined;
  const candidates =
    m.type === 'template'
      ? [m]
      : preferred
        ? [preferred, ...templates.filter((t) => t !== preferred)]
        : templates;
  for (const t of candidates) {
    const refs =
      m.type === 'style'
        ? [pin(m)]
        : [
            ...new Set([
              ...(t.previewStyle ? [t.previewStyle] : []),
              ...styles.map(pin),
            ]),
          ];
    for (const ref of refs) {
      try {
        const c = makeCall(
          t,
          ref,
          t.formats[0],
          m.type === 'background' ? pin(m) : undefined,
        );
        if (t === preferred && m.type === 'style') {
          const overrides = m.params.previewParams;
          if (
            overrides &&
            typeof overrides === 'object' &&
            !Array.isArray(overrides)
          )
            c.params = { ...c.params, ...overrides };
        }
        const result = resolve(registry, c);
        if (
          m.type === 'font' &&
          (c.variant === 'geometric' ||
            !result.fonts.some((f) => pin(f.manifest) === pin(m)))
        )
          continue;
        if (result.compat.ok) return c;
      } catch {
        continue;
      }
    }
  }
}
export function config(m: Manifest, c?: CallConfig) {
  if (c) return c;
  return {
    type: m.type,
    ref: pin(m),
    params: m.params,
    ...(m.type === 'font' ? { fontId: pin(m), weight: m.faces[0].weight } : {}),
  };
}
