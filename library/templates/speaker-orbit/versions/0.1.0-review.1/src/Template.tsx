import { Element } from '@engine/runtime/style';
import type { TemplateProps } from '@engine/registry/types';
import {
  Subject,
  box,
  useFrame30,
  blur,
  fit,
  useInk,
  type SymbolType,
} from '@engine/runtime/model';
import { layout } from './layout';
import { motion, pose } from './motion';
import type { Props } from './schema';
const symbols: SymbolType[] = [
  'list',
  'orbit',
  'bars',
  'tiles',
  'plot',
  'image',
  'tiles',
  'bars',
  'orbit',
  'plot',
  'list',
  'image',
];
export default function Template({ params, format }: TemplateProps) {
  const p = params as Props,
    b = layout[format],
    { f, end } = useFrame30(),
    ink = useInk();
  const items = p.images.map((src, i) => ({
    ...pose(f, end, i, p, b),
    i,
    src,
  }));
  const active = items.find((o) => o.focus > 0.01);
  return (
    <>
      {(p.context || p.subject) && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 40 }}>
          <Subject format={format} src={p.subject} />
        </div>
      )}
      {items.map(({ i, x, y, angle, opacity, src, z, size, focus }) => {
        const prev = pose(f - 1, end, i, p, b);
        const v = Math.hypot(x - prev.x, y - prev.y, size - prev.size);
        const w = [1, 1, 1.22, 1.15][i % 4] * size,
          h = [1.04, 0.95, 0.76, 0.84][i % 4] * size;
        const graphic = Math.min(w, h) * 0.73;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - w / 2,
              top: y - h / 2,
              width: w,
              height: h,
              zIndex: z,
              opacity,
              transform: 'perspective(1250px) rotateY(' + angle + 'deg)',
              filter: blur(motion, v * 0.53),
            }}
          >
            {src ? (
              <Element role="image" raw src={src} box={box(0, 0, w, h)} />
            ) : (
              <>
                <Element role="shape" box={box(0, 0, w, h)} />
                <Element
                  role="icon"
                  symbol={symbols[i]}
                  box={box(
                    (w - graphic) / 2,
                    (h - graphic) / 2,
                    graphic,
                    graphic,
                  )}
                />
                <Element
                  role="number"
                  text={String(i + 1).padStart(2, '0')}
                  align="right"
                  tone={ink.minor}
                  size={size * 0.068}
                  box={box(w * 0.65, h * 0.03, w * 0.28, size * 0.1)}
                />
              </>
            )}
          </div>
        );
      })}
      {active && (
        <div
          style={{
            position: 'absolute',
            zIndex: 110,
            opacity: active.focus,
            transform: 'translateY(' + (1 - active.focus) * 35 + 'px)',
          }}
        >
          <Element
            role="title"
            text={active.label}
            size={fit(active.label, b.titleSize, b.titleW)}
            align="center"
            box={box(
              b.titleX - b.titleW / 2,
              b.titleY - b.titleSize * 0.55,
              b.titleW,
              b.titleSize * 1.4,
            )}
          />
        </div>
      )}
    </>
  );
}
