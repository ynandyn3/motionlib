import React, { createContext, useContext } from 'react';
import {
  cancelRender,
  continueRender,
  delayRender,
  Img,
  staticFile,
} from 'remotion';
import type { StyleTokens, FontManifest } from '../contracts';
import { ModelSymbol, type SymbolType } from './model-symbol';
import { contrast } from './compat';
import { OffthreadVideo } from 'remotion';
import type { Box } from './layout';
export type Decoration = React.ComponentType;
type Binding = {
  tokens: StyleTokens;
  geometric: boolean;
  anchors: string[];
  decorations: Record<string, Decoration>;
};
const Style = createContext<Binding | null>(null);
const Clock = createContext({ phase: '', progress: 0 });
export const ClockProvider = Clock.Provider;
export const useTemplateClock = () => useContext(Clock);
export const StyleProvider = Style.Provider;
export function useStyle() {
  const value = useContext(Style);
  if (!value) throw Error('Missing StyleProvider');
  return value;
}
export function Anchor({ name }: { name: string }) {
  const { tokens, decorations, geometric, anchors } = useStyle();
  const Component = decorations[tokens.decorations[name]];
  return !geometric && anchors.includes(name) && Component ? (
    <Component />
  ) : null;
}
export function FontSheet({
  fonts,
}: {
  fonts: { manifest: FontManifest; base: string }[];
}) {
  const css = fonts
    .flatMap(({ manifest, base }) =>
      manifest.faces.map(
        (f) =>
          '@font-face{font-family:"' +
          manifest.id +
          '@' +
          manifest.version +
          '";font-weight:' +
          f.weight +
          ';src:url("' +
          staticFile(base + '/files/' + f.file) +
          '");' +
          (f.unicodeRange ? 'unicode-range:' + f.unicodeRange + ';' : '') +
          '}',
      ),
    )
    .join('\n');
  React.useLayoutEffect(() => {
    const handle = delayRender('Waiting for bound font faces');
    // Force style/layout before querying the active unicode-range subsets.
    document.body.getBoundingClientRect();
    let active = true;
    document.fonts.ready.then(() => {
      if (active) continueRender(handle);
    }, cancelRender);
    return () => {
      active = false;
      continueRender(handle);
    };
  }, [css]);
  return <style>{css}</style>;
}
const textRoles = {
  title: 'display',
  subtitle: 'heading',
  body: 'body',
  number: 'numeric',
} as const;
// Paint the outline behind the complete run so adjacent strokes never eat into the fill.
export function OutlinedTitle({
  tokens,
  text,
}: {
  tokens: StyleTokens;
  text: string;
}) {
  const outline = tokens.titleOutline!;
  const [first, ...rest] =
    outline.split === 'none' ? [text.trim()] : text.trim().split(/\s+/);
  const tail = rest.length ? ' ' + rest.join(' ') : '';
  const p = tokens.palette;
  return (
    <span
      style={{
        display: 'inline-block',
        position: 'relative',
        whiteSpace: 'pre',
      }}
    >
      <span
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          color: p.text,
          fontFeatureSettings: '"ss01"',
          WebkitTextStroke: 2 * outline.widthEm + 'em ' + p.text,
          filter: outline.shadowEm
            ? 'drop-shadow(' +
              outline.shadowEm.join('em ') +
              'em 0 ' +
              p.text +
              ')'
            : undefined,
        }}
      >
        {first + tail}
      </span>
      <span style={{ position: 'relative', color: p.primary }}>
        {first}
        <span style={{ color: p.accent }}>{tail}</span>
      </span>
    </span>
  );
}
type Role = keyof typeof textRoles | 'icon' | 'image' | 'shape' | 'accent';
export function Element({
  role,
  box,
  text,
  src,
  transform,
  opacity = 1,
  size,
  tone,
  align,
  flat = false,
  finish,
  symbol,
  raw = false,
  fit = 'contain',
  highlight,
}: {
  role: Role;
  box: Box;
  text?: string;
  src?: string;
  transform?: string;
  opacity?: number;
  size?: number;
  tone?: Exclude<keyof StyleTokens['palette'], 'series'>;
  align?: 'left' | 'center' | 'right';
  flat?: boolean;
  finish?: string;
  symbol?: SymbolType;
  raw?: boolean;
  fit?: 'cover' | 'contain';
  highlight?: { before: string; word: string; after: string; progress: number };
}) {
  const { tokens: t, geometric } = useStyle();
  const type = textRoles[role as keyof typeof textRoles];
  const css: React.CSSProperties = {
    position: 'absolute',
    left: box.x,
    top: box.y,
    width: box.width,
    height: box.height,
    transform,
    opacity,
    overflow: 'hidden',
    boxSizing: 'border-box',
  };
  if (geometric)
    return (
      <div
        style={{
          ...css,
          backgroundColor:
            role === 'accent' ? t.palette.accent : t.palette.primary,
          borderRadius: role === 'icon' ? '50%' : 0,
        }}
      />
    );
  if (symbol)
    return (
      <div style={css}>
        <ModelSymbol kind={symbol} tokens={t} ink={surfaceInk(t)} />
      </div>
    );
  if (raw && src) {
    const file = staticFile(src);
    const style = { ...css, objectFit: fit };
    return /\.(mp4|webm|mov)$/i.test(src) ? (
      <OffthreadVideo muted src={file} style={style} />
    ) : (
      <Img src={file} style={style} />
    );
  }
  const m = t.material;
  if (type) {
    const face = t.typography[type];
    const outlined = type === 'display' && t.titleOutline && text && !highlight;
    return (
      <div
        style={{
          ...css,
          fontFamily: [face.fontId, face.fallbackFontId]
            .filter(Boolean)
            .map((id) => JSON.stringify(id))
            .join(','),
          overflow: outlined ? 'visible' : css.overflow,
          fontSize: size,
          fontWeight: face.weight,
          letterSpacing: face.letterSpacing,
          lineHeight: face.lineHeight,
          textTransform: face.textTransform,
          color:
            t.palette[tone ?? (role === 'subtitle' ? 'textMuted' : 'text')],
          textAlign: align,
          textShadow: m.glow,
        }}
      >
        {outlined ? (
          <OutlinedTitle tokens={t} text={text!} />
        ) : highlight ? (
          <span style={{ whiteSpace: 'pre' }}>
            {highlight.before}
            <span style={{ position: 'relative', display: 'inline-block' }}>
              {highlight.word}
              <span
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: t.palette[surfaceInk(t).accent],
                  color: t.palette.surface,
                  clipPath:
                    'inset(0 ' + 100 * (1 - highlight.progress) + '% 0 0)',
                }}
              >
                {highlight.word}
              </span>
            </span>
            {highlight.after}
          </span>
        ) : (
          text
        )}
      </div>
    );
  }
  const color = t.palette[tone ?? (role === 'accent' ? 'accent' : 'surface')];
  if (flat) return <div style={{ ...css, backgroundColor: color }} />;
  const grain =
    'url("data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity="' +
        m.grain +
        '"/></svg>',
    ) +
    '")';
  const fill =
    (finish && m.finishes?.[finish]) ||
    {
      solid: color,
      glass: color + '88',
      linearGradient:
        'linear-gradient(' + color + ',' + t.palette.secondary + ')',
      radialGradient:
        'radial-gradient(' + color + ',' + t.palette.secondary + ')',
    }[m.fill];
  return (
    <div
      style={{
        ...css,
        background: m.grain ? grain + ', ' + fill : fill,
        border: m.stroke,
        borderRadius: m.radius,
        boxShadow:
          [m.shadow, m.glow].filter((v) => v !== 'none').join(', ') || 'none',
        backdropFilter: m.blur ? 'blur(' + m.blur + 'px)' : undefined,
      }}
    >
      {role === 'image' && src ? (
        <Img
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          src={staticFile(src)}
        />
      ) : (
        text
      )}
    </div>
  );
}

export function surfaceInk(tokens: StyleTokens) {
  const { palette: p } = tokens;
  const better = (
    a: 'text' | 'textMuted' | 'accent',
    b: 'background' | 'primary',
  ) =>
    contrast(p.surface, p[a]) >= 3
      ? a
      : contrast(p.surface, p[b]) > contrast(p.surface, p[a])
        ? b
        : 'text';
  return {
    main: better('text', 'background'),
    minor: better('textMuted', 'background'),
    accent: better('accent', 'background'),
  };
}
