import type { TemplateProps } from '@engine/registry/types';
import { Element } from '@engine/runtime/style';
import {
  Subject,
  box,
  fit,
  useInk,
  useFrame30,
  blur,
} from '@engine/runtime/model';
import { layout } from './layout';
import type { Props } from './schema';
import { motion, pose } from './motion';
export default function Template({ params, format }: TemplateProps) {
  const p = params as Props,
    b = layout[format],
    { f, end } = useFrame30(),
    ink = useInk();
  return (
    <>
      {p.context && <Subject format={format} />}
      {[p.text, p.title2, p.title3, p.title4].map((title, i) => {
        const detail = [p.detail1, p.detail2, p.detail3, p.detail4][i];
        const { scale, opacity, y, active } = pose(f, end, i, p);
        const selected = p.selected.includes(i + 1);
        const w = b.w - 2 * b.pad;
        const fs = fit(title, b.heading, w),
          ds = fit(detail, b.detail, w - (selected ? b.detail * 1.45 : 0));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x + (i % b.cols) * (b.w + b.gap),
              top: b.y + Math.floor(i / b.cols) * (b.h + b.gap) + y,
              opacity,
              width: b.w,
              height: b.h,
              transform: 'scale(' + scale + ')',
              filter: blur(motion, y - pose(f - 1, end, i, p).y),
            }}
          >
            <Element role="shape" box={box(0, 0, b.w, b.h)} />
            <Element
              role="subtitle"
              tone={ink.main}
              size={fs}
              text={title}
              box={box(b.pad, b.h * 0.31 - fs * 0.55, w, fs * 1.38)}
            />
            <Element
              role="body"
              tone={selected ? ink.accent : ink.minor}
              text={detail}
              size={ds}
              box={box(b.pad, b.h * 0.71 - ds * 0.55, w, ds * 1.36)}
            />
            {selected && (
              <Element
                role="icon"
                symbol="tick"
                opacity={active}
                transform={'scale(' + active * 1.1 + ')'}
                box={box(
                  b.w - b.pad - b.detail,
                  b.h * 0.71 - b.detail / 2,
                  b.detail,
                  b.detail,
                )}
              />
            )}
          </div>
        );
      })}
    </>
  );
}
