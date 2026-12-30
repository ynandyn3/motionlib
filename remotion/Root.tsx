import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { type CallConfig, type JobSpec } from '../engine/contracts';
import { registry } from '../generated/registry';
import type { Registry } from '../engine/registry/types';
import {
  ClockProvider,
  FontSheet,
  StyleProvider,
} from '../engine/runtime/style';
import { phaseAt, sizes } from '../engine/runtime/layout';
import { asset, resolve, segmentCall } from '../engine/runtime/resolve';
export const compositionId = (
  template: string,
  variant: string,
  format: string,
) => [template, variant, format].join('-');
export function Scene({ r, c }: { r: Registry; c: CallConfig }) {
  const frame = useCurrentFrame(),
    { template, style, bg, fonts, params, compat } = React.useMemo(
      () => resolve(r, c),
      [r, c],
    );
  if (!compat.ok) throw Error(JSON.stringify(compat.issues));
  const Template = template.Template!,
    Background = bg.Background,
    tokens = style.manifest.tokens;
  const media =
    bg.manifest.media && staticFile(bg.base + '/media/' + bg.manifest.media);
  return (
    <StyleProvider
      value={{
        tokens,
        geometric: c.variant === 'geometric',
        decorations: style.decorations ?? {},
        anchors: template.manifest.styleRequirements.decorationAnchors.filter(
          (name) => style.manifest.provides.decorationAnchors.includes(name),
        ),
      }}
    >
      <ClockProvider value={phaseAt(frame, template.timeline!)}>
        <AbsoluteFill>
          {c.variant === 'styled' && <FontSheet fonts={fonts} />}
          {Background ? (
            <Background params={bg.manifest.params} />
          ) : (
            media &&
            (/\.(mp4|webm|mov)$/i.test(media) ? (
              <OffthreadVideo
                src={media}
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <Img
                src={media}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ))
          )}
          <Template params={params} format={c.format} />
        </AbsoluteFill>
      </ClockProvider>
    </StyleProvider>
  );
}
function Segment({
  r,
  c,
  fade,
}: {
  r: Registry;
  c: CallConfig;
  fade: boolean;
}) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: fade
          ? Math.min(
              1,
              (f + 1) /
                Math.max(
                  1,
                  Math.min(
                    asset(r, 'template', c.template).transition!.frames,
                    c.durationInFrames!,
                  ),
                ),
            )
          : 1,
      }}
    >
      <Scene r={r} c={c} />
    </AbsoluteFill>
  );
}
export function makeRoot(r: Registry) {
  const Single = ({ call }: { call: CallConfig }) =>
    call.variant === 'styled' && call.style.startsWith('geometric@') ? (
      <AbsoluteFill>请选择已发布且兼容的外观风格</AbsoluteFill>
    ) : (
      <Scene r={r} c={call} />
    );
  const Job = ({ job }: { job: JobSpec }) => (
    <AbsoluteFill>
      {job.audio && <Audio src={staticFile(job.audio)} />}
      {job.segments.map((s, i) => {
        const c = segmentCall(r, job, s);
        return (
          <Sequence
            key={i}
            from={Math.round(s.start * job.fps)}
            durationInFrames={c.durationInFrames!}
          >
            <Segment r={r} c={c} fade={s.transition === 'fade'} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
  return function Root() {
    const comps = Object.entries(r).flatMap(([key, a]) => {
      const t = a.manifest;
      if (t.type !== 'template' || key.includes('@')) return [];
      return t.variants.flatMap((v) =>
        t.formats.map((f) => {
          const style =
            (v === 'styled' && t.previewStyle ? asset(r, 'style', t.previewStyle).manifest : undefined) ??
            Object.values(r).find(
              (x) =>
                x.manifest.type === 'style' &&
                (v === 'geometric'
                  ? x.manifest.id === 'geometric'
                  : x.manifest.id !== 'geometric'),
            )?.manifest ?? asset(r, 'style', 'geometric').manifest;
          if (style.type !== 'style') throw Error('Expected style');
          const call: CallConfig = {
            template: t.id + '@' + t.version,
            variant: v,
            style: style.id + '@' + style.version,
            background: style.tokens.background,
            format: f,
            fps: 30,
            durationInFrames: null,
            params: t.params,
          };
          const id = compositionId(t.id, v, f);
          return (
            <Composition
              key={id}
              id={id}
              component={Single}
              defaultProps={{ call }}
              {...sizes[f]}
              fps={30}
              durationInFrames={t.durationInFrames}
              calculateMetadata={({ props }) => ({
                fps: props.call.fps,
                ...sizes[props.call.format],
                durationInFrames:
                  props.call.durationInFrames ??
                  asset(r, 'template', props.call.template).manifest
                    .durationInFrames,
              })}
            />
          );
        }),
      );
    });
    const pinnedDefault: CallConfig = {
      template: 'unselected@0.0.0',
      variant: 'geometric',
      style: 'geometric@1.0.0',
      background: 'solid@1.0.0',
      format: 'landscape',
      fps: 30,
      durationInFrames: null,
      params: {},
    };
    const job: JobSpec = {
      format: 'landscape',
      fps: 30,
      style: 'geometric@1.0.0',
      segments: [],
    };
    return (
      <>
        {comps}
        <Composition
          id="PinnedCall"
          component={({ call }: { call: CallConfig }) =>
            call.template === pinnedDefault.template ? null : (
              <Single call={call} />
            )
          }
          defaultProps={{ call: pinnedDefault }}
          {...sizes.landscape}
          fps={30}
          durationInFrames={1}
          calculateMetadata={({ props: { call: c } }) => ({
            ...sizes[c.format],
            fps: c.fps,
            durationInFrames:
              c.durationInFrames ??
              (r['template:' + c.template]?.manifest.type === 'template'
                ? asset(r, 'template', c.template).manifest.durationInFrames
                : 1),
          })}
        />
        <Composition
          id="Job"
          component={Job}
          defaultProps={{ job }}
          {...sizes.landscape}
          fps={30}
          durationInFrames={1}
          calculateMetadata={({ props: { job: j } }) => ({
            ...sizes[j.format],
            fps: j.fps,
            durationInFrames: Math.max(
              1,
              ...j.segments.map((s) => Math.round(s.end * j.fps)),
            ),
          })}
        />
      </>
    );
  };
}
export const Root = makeRoot(registry);
