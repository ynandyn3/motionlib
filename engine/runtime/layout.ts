import type { CallConfig } from '../contracts';
export const sizes = {
  landscape: { width: 1920, height: 1080 },
  portrait: { width: 1080, height: 1920 },
} as const;
export type Format = CallConfig['format'];
export type Box = { x: number; y: number; width: number; height: number };
export type Timeline = ReadonlyArray<{
  phase: string;
  start: number;
  end: number;
}>;
export function phaseAt(frame: number, timeline: Timeline) {
  const stage =
    timeline.find((s) => frame < s.end) ?? timeline[timeline.length - 1];
  return {
    phase: stage.phase,
    progress: Math.min(
      1,
      Math.max(
        0,
        (frame - stage.start) / Math.max(1, stage.end - stage.start - 1),
      ),
    ),
  };
}
