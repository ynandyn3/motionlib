import {
  CallConfig,
  type Kind,
  type Manifest,
  type JobSpec,
} from '../contracts';
import type { Asset, Registry } from '../registry/types';
import { checkCompat } from './compat';
export function asset<K extends Kind>(r: Registry, k: K, key: string) {
  const a = r[k + ':' + key];
  if (!a || a.manifest.type !== k) throw Error('Unknown ' + k + ' ' + key);
  return a as Asset & { manifest: Extract<Manifest, { type: K }> };
}
export function resolve(r: Registry, input: CallConfig) {
  const c = CallConfig.parse(input),
    template = asset(r, 'template', c.template),
    style = asset(r, 'style', c.style),
    bg = asset(r, 'background', c.background);
  if (!template.manifest.variants.some((v) => v === c.variant))
    throw Error('Template does not provide variant ' + c.variant);
  if (c.variant === 'geometric' && style.manifest.id !== 'geometric')
    throw Error('Geometric mode requires geometric style');
  if (c.variant === 'styled' && style.manifest.id === 'geometric')
    throw Error('Select a styled asset for styled mode');
  const fonts = [
    ...new Set(
      Object.values(style.manifest.tokens.typography).flatMap((f) =>
        f.fallbackFontId ? [f.fontId, f.fallbackFontId] : [f.fontId],
      ),
    ),
  ].map((f) => asset(r, 'font', f));
  const params = template.schema!.parse(c.params);
  const compat = checkCompat(
    template.manifest,
    style.manifest,
    fonts.map((f) => f.manifest),
    params,
    c.format,
  );
  return { template, style, bg, fonts, params, compat };
}
export function segmentCall(
  r: Registry,
  j: JobSpec,
  s: JobSpec['segments'][number],
): CallConfig {
  const style = asset(r, 'style', j.style).manifest;
  return {
    template: s.template,
    variant: style.id === 'geometric' ? 'geometric' : 'styled',
    style: j.style,
    background: style.tokens.background,
    format: j.format,
    fps: j.fps,
    durationInFrames: Math.round(s.end * j.fps) - Math.round(s.start * j.fps),
    params: { text: s.text, ...s.params },
  };
}
