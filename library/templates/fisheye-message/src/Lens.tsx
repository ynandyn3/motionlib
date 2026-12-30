import { useId, type ReactNode } from 'react';
import { luminance } from '@engine/runtime/compat';
import { useStyle } from '@engine/runtime/style';
import { displacement } from './motion';
import type { Props } from './schema';
import type { Layout } from './layout';
const fields = new Map<boolean, string>();
function mapUrl(media: boolean) {
  const field = fields.get(media);
  if (field || typeof document === 'undefined') return field;
  const map = document.createElement('canvas'),
    n = 512;
  map.width = map.height = n;
  const g = map.getContext('2d')!;
  const pixels = g.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [dx, dy] = displacement(
        (2 * x + 1) / n - 1,
        (2 * y + 1) / n - 1,
        media,
      );
      const i = (y * n + x) * 4;
      pixels.data[i] = 127.5 + dx * 345;
      pixels.data[i + 1] = 127.5 + dy * 345;
      pixels.data[i + 3] = 255;
    }
  g.putImageData(pixels, 0, 0);
  const url = map.toDataURL();
  fields.set(media, url);
  return url;
}
export function Lens({
  b,
  p,
  children,
}: {
  b: Layout;
  p: Props;
  children: ReactNode;
}) {
  const uid = 'lens' + useId().replace(/[^a-z0-9]/gi, '');
  const ref = (key: string) => 'url(#' + uid + key + ')';
  const { w, h } = b,
    scale = Math.min(w, h) * 0.46 * p.strength;
  const { palette } = useStyle().tokens;
  const shade =
    luminance(palette.background) < luminance(palette.text)
      ? palette.background
      : palette.text;
  const tone = palette.text;
  return (
    <>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <filter
            id={uid + 'warp'}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={mapUrl(Boolean(p.source))}
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="field"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="field"
              scale={scale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          filter: scale ? ref('warp') : undefined,
        }}
      >
        {children}
      </div>
      <svg
        width={w}
        height={h}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <radialGradient id={uid + 'falloff'}>
            <stop offset="0.34" stopColor={shade} stopOpacity={0} />
            <stop offset="1" stopColor={shade} stopOpacity={0.94} />
          </radialGradient>
          <pattern
            id={uid + 'scan'}
            width={w}
            height={8}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={'M0 0 Q' + w / 2 + ' 10 ' + w + ' 0'}
              stroke={tone}
              strokeWidth={2}
              fill={'none'}
            />
          </pattern>
          <pattern
            id={uid + 'interference'}
            width={w}
            height={8.32}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-1.2)"
          >
            <rect width={w} height={3} fill={tone} />
          </pattern>
        </defs>
        <rect
          width={w}
          height={h}
          fill={ref('scan')}
          opacity={p.moire * 0.55}
        />
        <rect
          width={w}
          height={h}
          fill={ref('interference')}
          opacity={p.moire * 0.48}
        />
        <rect width={w} height={h} fill={ref('falloff')} opacity={p.vignette} />
      </svg>
    </>
  );
}
