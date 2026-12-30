import { Player, Thumbnail } from '@remotion/player';
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from 'remotion';
import { registry } from '../generated/registry';
import { Scene } from '../remotion/Root';
import { FontSheet, StyleProvider } from '../engine/runtime/style';
import { asset } from '../engine/runtime/resolve';
import { sizes } from '../engine/runtime/layout';
import type { Manifest, CallConfig, StyleManifest } from '../engine/contracts';
import { pin } from '../engine/registry/catalog';
import { published, styles } from './bindings';

function Art({ m }: { m: StyleManifest }) {
  const p = m.tokens.palette;
  const shade = [p.surface, p.secondary, p.accent, p.primary, p.text];
  const rose = m.id === 'annotation-rose',
    neutral = m.id === 'geometric';
  return (
    <div className="art" style={{ background: p.background }}>
      <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={m.id + '-color'} x1="0" x2=".85" y1=".1" y2="1">
            {[p.text, p.primary, p.accent, p.secondary, p.background].map(
              (v, i) => (
                <stop key={i} offset={i * 0.25} stopColor={v} />
              ),
            )}
          </linearGradient>
        </defs>
        {rose ? (
          Array.from({ length: 21 }, (_, i) => (
            <ellipse
              key={i}
              cx={112 + i * 9}
              cy={102 + 18 * Math.sin(i * 0.28)}
              rx="49"
              ry="89"
              transform={
                'rotate(' +
                (i * 5 - 43) +
                ' ' +
                (112 + i * 9) +
                ' ' +
                (102 + 18 * Math.sin(i * 0.28)) +
                ')'
              }
              fill={'url(#' + m.id + '-color)'}
              stroke={p.primary}
              strokeWidth=".65"
            />
          ))
        ) : neutral ? (
          <g>
            <circle cx="130" cy="100" r="59" fill={p.primary} />
            <path d="M151 159L211 41L271 159Z" fill={p.secondary} />
            <rect x="246" y="41" width="86" height="118" fill={p.surface} />
          </g>
        ) : (
          Array.from({ length: 22 }, (_, i) => (
            <rect
              key={i}
              x="114"
              y="25"
              width="172"
              height="137"
              rx="15"
              transform={
                'translate(' +
                (i * 4.4 - 46) +
                ' 0) rotate(' +
                (i * 5 - 50) +
                ' 200 94)'
              }
              fill={'url(#' + m.id + '-color)'}
              stroke={p.primary}
              strokeWidth=".85"
            />
          ))
        )}
      </svg>
      <div className="swatches">
        {shade.map((color, i) => (
          <i key={i} title={color} style={{ background: color }} />
        ))}
      </div>
    </div>
  );
}
function Backdrop({
  m,
  style,
}: {
  m: Extract<Manifest, { type: 'background' }>;
  style?: string;
}) {
  const a = asset(registry, 'background', published(m) ? pin(m) : m.id);
  const s = style
    ? asset(registry, 'style', style).manifest
    : (styles.find((s) => s.id !== 'geometric') ?? styles[0]);
  const Bg = a.Background;
  const media = staticFile(a.base + '/media/' + m.media);
  return (
    <StyleProvider
      value={{
        tokens: s.tokens,
        geometric: false,
        decorations: {},
        anchors: [],
      }}
    >
      <AbsoluteFill>
        {Bg ? (
          <Bg params={m.params} />
        ) : /\.(mp4|mov|webm)$/i.test(media) ? (
          <OffthreadVideo
            muted
            src={media}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <Img
            src={media}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
      </AbsoluteFill>
    </StyleProvider>
  );
}
function Draw({ m, c, solo }: { m: Manifest; c?: CallConfig; solo: boolean }) {
  if (m.type === 'background' && (!c || solo))
    return <Backdrop m={m} style={c?.style} />;
  return c ? <Scene r={registry} c={c} /> : null;
}
export function Preview({
  m,
  c,
  large = false,
  solo = true,
}: {
  m: Manifest;
  c?: CallConfig;
  large?: boolean;
  solo?: boolean;
}) {
  if (m.type === 'style' && (!c || (!large && !m.tokens.titleOutline)))
    return <Art m={m} />;
  if (m.type === 'font' && (!large || !c || solo)) {
    const a = asset(registry, 'font', published(m) ? pin(m) : m.id);
    const sample = typeof m.params.sample === 'string' ? m.params.sample : '';
    return (
      <div className={'fontsheet ' + (m.faces[0].weight >= 600 ? 'heavy' : '')}>
        <FontSheet fonts={[a]} />
        <div
          style={{
            fontFamily: JSON.stringify(pin(m)),
            fontWeight: m.faces[0].weight,
            ...(sample ? { letterSpacing: 0, whiteSpace: 'pre' } : {}),
            ...(sample.includes('\n')
              ? { fontSize: '12.5cqw', lineHeight: 1.3 }
              : {}),
          }}
        >
          <div>
            {sample || (m.scripts.includes('cjk') ? '字形 Aa' : 'Type Aa')}
          </div>
          {!sample && (
            <small>
              {m.scripts.includes('cjk') ? '动效素材库　' : ''}0123456789
            </small>
          )}
        </div>
      </div>
    );
  }
  if (!c && m.type !== 'background') return <span>尚无兼容的已发布配置</span>;
  const { width, height } = sizes[c?.format ?? 'landscape'];
  const t = c ? asset(registry, 'template', c.template) : undefined;
  const durationInFrames =
    t?.manifest.type === 'template' ? t.manifest.durationInFrames : 150;
  const frame =
    t?.timeline?.find((s) => s.phase === 'hold')?.start ??
    Math.floor(durationInFrames * 0.62);
  const props = {
    component: Draw,
    inputProps: { m, c, solo },
    fps: c?.fps ?? 30,
    compositionWidth: width,
    compositionHeight: height,
    durationInFrames,
  };
  return large ? (
    <Player
      key={JSON.stringify(c) + solo}
      {...props}
      controls
      loop
      autoPlay
      initiallyMuted
      showVolumeControls={false}
      style={{ width: '100%', height: '100%' }}
    />
  ) : (
    <Thumbnail
      {...props}
      frameToDisplay={frame}
      style={{ width: '100%', height: '100%' }}
    />
  );
}
