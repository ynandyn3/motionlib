import type { TemplateProps } from '@engine/registry/types';
import { Element } from '@engine/runtime/style';
import { box, useInk, useFrame30, blur, fit } from '@engine/runtime/model';
import { layout, type Layout } from './layout';
import type { Props } from './schema';
import { motion, pose } from './motion';
import { Lens } from './Lens';

function Message({ p, b, reveal }: { p: Props; b: Layout; reveal: number }) {
  const { w, h, width, size, top, row, header, stamp, avatar, avatarY } = b,
    ink = useInk();
  if (p.source) {
    const [x, y, r, s] = p.region;
    return (
      <>
        <Element
          role="image"
          raw
          fit="cover"
          src={p.source}
          box={box(0, 0, w, h)}
        />
        <Element
          role="accent"
          flat
          opacity={0.43}
          box={box(w * x, h * y, w * r * reveal, h * s)}
        />
      </>
    );
  }
  const left = (w - width) / 2,
    margin = width * 0.047;
  const lines = [
    p.line1,
    p.line2,
    p.prefix + p.text + p.suffix,
    p.line4,
  ].filter(Boolean);
  const fs = Math.min(...lines.map((t) => fit(t, size, width - 2 * margin)));
  const avatarX = (w - avatar) / 2;
  return (
    <>
      {p.context && (
        <>
          <Element
            role="shape"
            flat
            tone="surface"
            opacity={0.8}
            box={box(-w, -h, 3 * w, h + header + 50)}
          />
          <div
            style={{
              position: 'absolute',
              left: avatarX,
              top: avatarY - 20,
              width: avatar,
              height: avatar,
              clipPath: 'circle(50%)',
            }}
          >
            <Element
              role="shape"
              flat
              tone={ink.minor}
              box={box(0, 0, avatar, avatar)}
            />
            <Element
              role="icon"
              symbol="subject"
              box={box(0, 0, avatar, avatar * 1.6)}
            />
          </div>
          <Element
            role="subtitle"
            tone={ink.main}
            text={p.sender}
            align="center"
            size={42}
            box={box(0, header - 18, w, 65)}
          />
          <Element
            role="body"
            tone="textMuted"
            text={p.time}
            align="center"
            size={37}
            box={box(0, stamp, w, 60)}
          />
        </>
      )}
      <Element
        role="shape"
        box={box(left, top, width, row * lines.length + margin * 1.45)}
      />
      {lines.map((line, i) => {
        const y = top + margin * 0.72 + i * row + (row - 1.15 * fs) / 2;
        const area = box(left + margin, y, width - 2 * margin, fs * 1.28);
        return (
          <div key={i}>
            <Element
              role="body"
              text={line}
              size={fs}
              tone={ink.main}
              box={area}
              highlight={
                i === 2
                  ? {
                      before: p.prefix,
                      word: p.text,
                      after: p.suffix,
                      progress: reveal,
                    }
                  : undefined
              }
            />
          </div>
        );
      })}
    </>
  );
}
export default function Template({ params, format }: TemplateProps) {
  const p = params as Props,
    b = layout[format],
    { f } = useFrame30();
  const q = pose(f, p),
    prev = pose(f - 1, p);
  return (
    <Lens b={b} p={p}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform:
            'perspective(' +
            b.w * 1.35 +
            'px) translate(' +
            b.w * q.x +
            'px,' +
            b.h * q.y +
            'px) rotateY(' +
            q.axis * 58 +
            'deg) rotate(' +
            q.roll +
            'deg) scale(' +
            q.zoom * (p.source ? 1.32 : 1) +
            ')',
          filter: blur(motion, (q.y - prev.y) * b.h),
        }}
      >
        <Message p={p} b={b} reveal={q.reveal} />
      </div>
    </Lens>
  );
}
