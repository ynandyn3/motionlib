export type { SymbolType } from './model-symbol';
import { useCurrentFrame, useVideoConfig, Easing, spring } from 'remotion';
import { Element, useStyle, surfaceInk } from './style';

import { sizes, type Format } from './layout';

export const box = (x: number, y: number, width: number, height: number) => ({
  x,
  y,
  width,
  height,
});
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const fit = (text: string, max: number, width: number) =>
  Math.min(
    max,
    width /
      Math.max(
        1,
        Array.from(text).reduce(
          (n, ch) =>
            n +
            (/[A-Z]/.test(ch)
              ? 0.78
              : /[a-z0-9]/.test(ch)
                ? 0.62
                : /\s/.test(ch)
                  ? 0.34
                  : 1.02),
          0,
        ),
      ),
  );
export function useFrame30() {
  const { fps, durationInFrames } = useVideoConfig();
  return {
    f: (useCurrentFrame() * 30) / fps,
    end: (durationInFrames * 30) / fps,
  };
}
type Motion = {
  curve: readonly [number, number, number, number];
  spring: { damping: number; stiffness: number };
  motionBlur: { shutterAngle: number; samples: number };
};
export const ease = (m: Motion, t: number) =>
  Easing.bezier(...m.curve)(clamp(t));
export const recoil = (m: Motion, f: number) =>
  spring({ frame: Math.max(0, f), fps: 30, config: m.spring });
export const blur = (m: Motion, velocity: number) =>
  'blur(' +
  Math.min(
    10,
    (Math.abs(velocity) * m.motionBlur.shutterAngle) /
      360 /
      Math.max(1, m.motionBlur.samples),
  ) +
  'px)';
export function useInk() {
  return surfaceInk(useStyle().tokens);
}
export function Subject({ format, src }: { format: Format; src?: string }) {
  const { width: w, height: h } = sizes[format];
  const width = format === 'portrait' ? 1080 : 980;
  const top = format === 'portrait' ? 310 : h - width * 1.08;
  return src ? (
    <Element role="image" raw src={src} box={box(0, 0, w, h)} />
  ) : (
    <Element
      role="icon"
      symbol="subject"
      box={box((w - width) / 2, top, width, width * 1.6)}
    />
  );
}
