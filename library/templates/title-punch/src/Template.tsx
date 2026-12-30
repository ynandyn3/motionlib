import type { TemplateProps } from '@engine/registry/types';
import { Element } from '@engine/runtime/style';
import { Subject, box, useFrame30, fit, blur } from '@engine/runtime/model';
import { layout } from './layout';
import type { Props } from './schema';
import { motion, pose } from './motion';
export default function Template({ params, format }: TemplateProps) {
  const p = params as Props,
    b = layout[format],
    { f, end } = useFrame30();
  const { scale, opacity, dy } = pose(f, end, p.at, p.overshoot);
  const icon = p.showLogo ? b.mark : 0;
  const size = fit(
    p.text,
    b.size,
    b.w - (p.showLogo && !b.stack ? icon + b.gap : 0),
  );
  const half = b.stack ? 0 : (icon + (p.showLogo ? b.gap : 0)) / 2;
  const textWidth = b.w - half * 2;
  const titleY = b.stack && p.showLogo ? (icon + b.gap) / 2 : 0;
  const v = Math.abs(scale - pose(f - 1, end, p.at, p.overshoot).scale) * b.w;
  return (
    <>
      {p.context && <Subject format={format} />}
      <div
        style={{
          position: 'absolute',
          left: b.x,
          top: b.y + dy,
          opacity,
          filter: blur(motion, v * 0.3),
          transform: 'scale(' + scale + ')',
        }}
      >
        {p.showLogo && (
          <Element
            role="icon"
            raw
            src={p.logo}
            symbol={p.logo ? undefined : 'mark'}
            box={box(
              b.stack ? -icon / 2 : -b.w / 2,
              b.stack ? -titleY - size * 0.56 : -icon / 2,
              icon,
              icon,
            )}
          />
        )}
        <Element
          role="title"
          align="center"
          text={p.text}
          size={size}
          box={box(
            half - textWidth / 2,
            titleY - size * 0.59,
            textWidth,
            size * 1.35,
          )}
        />
      </div>
    </>
  );
}
