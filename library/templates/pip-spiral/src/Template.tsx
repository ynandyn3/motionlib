import type { TemplateProps } from '@engine/registry/types';
import { Element } from '@engine/runtime/style';
import { box, fit, useFrame30, useInk, blur } from '@engine/runtime/model';
import { layout, type Layout } from './layout';
import type { Props } from './schema';
import { pose, motion } from './motion';

function Desk({ b, p }: { b: Layout; p: Props }) {
  const ink = useInk(),
    { w, h, cols, deskX: x, deskY: y, side, cardH } = b;
  if (p.screen)
    return (
      <Element
        role="image"
        raw
        fit="cover"
        src={p.screen}
        box={box(0, 0, w, h)}
      />
    );
  if (!p.context) return null;
  const width = w - 2 * x,
    inset = side ? 58 : 40,
    left = x + side + inset;
  const colW = (width - side - 2 * inset - 30 * (cols - 1)) / cols;
  const labels = [p.card1, p.card2, p.card3, p.card4];
  return (
    <>
      <Element role="shape" box={box(x, y, width, h - 2 * y)} />
      {[0, 1, 2].map((i) => (
        <Element
          key={i}
          role="shape"
          tone={i === 0 ? 'accent' : 'secondary'}
          flat
          transform="scale(.78)"
          box={box(x + 32 + 28 * i, y + 31, 19, 19)}
        />
      ))}
      <Element
        role="subtitle"
        tone={ink.minor}
        text="WORKSPACE   /   CONTEXT"
        size={23}
        box={box(x + 137, y + 25, 510, 50)}
      />
      <Element
        role="shape"
        tone={ink.minor}
        flat
        opacity={0.18}
        box={box(x, y + 85, width, 2)}
      />
      {!!side && (
        <Element
          role="shape"
          tone={ink.minor}
          flat
          opacity={0.18}
          box={box(x + side, y + 85, 2, h - 2 * y - 85)}
        />
      )}
      <Element
        role="title"
        tone={ink.main}
        text={p.text}
        size={fit(p.text, 52, width - side - 2 * inset)}
        box={box(left, y + 133, width - side - 2 * inset, 84)}
      />
      {labels.map((label, i) => {
        const u = left + (i % cols) * (colW + 30),
          v = y + 238 + Math.floor(i / cols) * (cardH + 32);
        return (
          <div key={i}>
            {!!side && (
              <>
                {i === 2 && (
                  <Element
                    role="shape"
                    flat
                    tone="accent"
                    opacity={0.16}
                    box={box(x + 30, y + 125 + i * 82, side - 60, 66)}
                  />
                )}
                <Element
                  role="body"
                  tone={i === 2 ? ink.accent : ink.minor}
                  text={label}
                  size={fit(label, 30, side - 95)}
                  box={box(x + 62, y + 139 + i * 82, side - 80, 55)}
                />
              </>
            )}
            <Element role="shape" finish="label" box={box(u, v, colW, cardH)} />
            <Element
              role="subtitle"
              tone={ink.main}
              size={36}
              text={label}
              box={box(u + 30, v + 27, colW - 60, 57)}
            />
            {[0.45 + i * 0.075, 0.72, 0.88, 0.56, 0.66].map((r, j) => (
              <Element
                key={j}
                role="shape"
                flat
                tone={j === 0 ? ink.accent : ink.minor}
                opacity={j === 0 ? 0.82 : 0.26}
                box={box(
                  u + 32,
                  v + 97 + j * 22,
                  (colW - 62) * r,
                  j === 0 ? 10 : 6,
                )}
              />
            ))}
          </div>
        );
      })}
    </>
  );
}
function Speaker({ b, p }: { b: Layout; p: Props }) {
  const { w, h } = b,
    s = Math.min(w, h),
    mid = h * b.headY;
  const ink = useInk();
  const faceSize = s * 0.34;
  if (p.subject)
    return (
      <Element
        role="image"
        raw
        fit="cover"
        src={p.subject}
        box={box(0, 0, w, h)}
      />
    );
  return (
    <>
      <Element role="shape" flat tone="secondary" box={box(0, 0, w, h)} />
      <Element
        role="shape"
        flat
        tone="background"
        opacity={0.84}
        box={box(0, 0, w, h * 0.69)}
      />
      {[-2, -1, 1, 2].map((i) => (
        <Element
          key={i}
          role="shape"
          box={box(w / 2 + i * 320 - 100, 82 + Math.abs(i % 2) * 45, 200, 152)}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          left: w / 2 - s * 0.34,
          top: mid + s * 0.135,
          width: s * 0.68,
          height: h,
          clipPath: 'inset(0 round ' + s * 0.33 + 'px ' + s * 0.33 + 'px 0 0)',
        }}
      >
        <Element
          role="shape"
          flat
          tone="primary"
          box={box(0, 0, s * 0.68, h)}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: w / 2 - faceSize * 0.66,
          top: mid - faceSize * 0.68,
          width: faceSize * 1.32,
          height: faceSize * 0.95,
          clipPath: 'ellipse(50% 50%)',
          transform: 'rotate(6deg)',
        }}
      >
        <Element
          role="shape"
          flat
          tone={ink.main}
          box={box(0, 0, faceSize * 1.32, faceSize)}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: w / 2 - faceSize / 2,
          top: mid - faceSize * 0.49,
          width: faceSize,
          height: faceSize,
          clipPath: 'circle(50%)',
        }}
      >
        <Element
          role="shape"
          finish="label"
          box={box(0, 0, faceSize, faceSize)}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: w / 2 - s * 0.026,
          top: mid + s * 0.02,
          width: s * 0.052,
          height: s * 0.4,
          clipPath: 'inset(0 round 80px)',
        }}
      >
        <Element
          role="shape"
          flat
          tone={ink.accent}
          box={box(0, 0, s * 0.06, s * 0.4)}
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <Element
            key={i}
            role="shape"
            flat
            tone="surface"
            opacity={0.52}
            box={box(10, 32 + i * 10, s * 0.052 - 20, 3)}
          />
        ))}
      </div>
    </>
  );
}
export default function Template({ params, format }: TemplateProps) {
  const p = params as Props,
    b = layout[format],
    { w, h } = b,
    { f } = useFrame30();
  const q = pose(f, p, b),
    prev = pose(f - 1, p, b);
  const velocity = Math.hypot(q.x - prev.x, q.y - prev.y);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: b.zoomX * 100 + '% ' + b.zoomY * 100 + '%',
          transform: 'scale(' + q.zoom + ')',
          filter: blur(motion, q.defocus * 60),
        }}
      >
        <Desk p={p} b={b} />
      </div>
      <div
        style={{
          position: 'absolute',
          width: q.width,
          height: q.height,
          left: q.x - q.width / 2,
          top: q.y - q.height / 2,
          overflow: 'hidden',
          borderRadius: q.radius,
          transform: 'rotate(' + q.angle + 'deg)',
          filter: blur(motion, velocity * 0.42),
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: (q.width - w) / 2,
            top: (q.height - h) / 2 + h * (0.5 - b.headY) * q.follow,
            width: w,
            height: h,
            transformOrigin: '50% ' + b.headY * 100 + '%',
            transform: 'scale(' + q.foregroundScale + ')',
          }}
        >
          <Speaker b={b} p={p} />
        </div>
      </div>
    </>
  );
}
