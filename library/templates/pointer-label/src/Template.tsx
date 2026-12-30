import type { TemplateProps } from '@engine/registry/types';
import { Element } from '@engine/runtime/style';
import {
  box,
  fit,
  useInk,
  useFrame30,
  clamp,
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
  const { second, local, switching, out, opacity, pop, press, approach } = pose(
    f,
    end,
    p,
  );
  const x = Math.round(p.anchorX * b.w),
    y = Math.round(p.anchorY * b.h);
  const rowW = Math.min(b.rowW, x - 34),
    left = x - rowW - 20;
  const cx = left + rowW * 0.26 + approach * 128,
    cy = y + switching * b.step + approach * 155;
  const label = second ? p.next : p.text;
  const width = Math.min(
    b.max,
    Math.max(b.labelH * 1.5, Array.from(label).length * b.fs + 68),
  );
  const target = Math.max(15, Math.min(b.w - width - 15, x));
  const fs = fit(label, b.fs, width - 54);
  const burst = clamp(local / 9);
  return (
    <>
      {p.context && p.showGuide && (
        <>
          <Element
            role="shape"
            box={box(left - 24, y - b.step * 1.51, rowW + 48, b.h)}
            opacity={0.46}
          />
          {['', p.row, p.nextRow, '', ''].map((r, i) => {
            const top = y + (i - 1) * b.step - b.rowH / 2;
            const on = i === (second ? 2 : 1);
            const size = fit(r, 38, rowW - 95);
            return (
              <div key={i} style={{ opacity: on ? 1 : 0.54 }}>
                {on && (
                  <Element role="shape" box={box(left, top, rowW, b.rowH)} />
                )}
                {r && rowW > 150 ? (
                  <>
                    <Element
                      role="icon"
                      symbol={i === 1 ? 'orbit' : 'tiles'}
                      box={box(left + 19, top + b.rowH / 2 - 18, 36, 36)}
                    />
                    <Element
                      role="body"
                      tone={ink.main}
                      size={size}
                      text={r}
                      box={box(
                        left + 76,
                        top + b.rowH / 2 - size * 0.57,
                        rowW - 90,
                        size * 1.35,
                      )}
                    />
                  </>
                ) : (
                  <Element
                    role="shape"
                    flat
                    tone="secondary"
                    opacity={0.57}
                    box={box(
                      left + 16,
                      top + b.rowH / 2 - 10,
                      rowW * (i === 3 ? 0.55 : 0.73),
                      20,
                    )}
                  />
                )}
              </div>
            );
          })}
        </>
      )}
      <div
        style={{
          position: 'absolute',
          left: target,
          top: y + (second ? b.step : 0) - b.labelH / 2,
          width,
          height: b.labelH,
          opacity,
          transform: 'scale(' + pop + ')',
          transformOrigin: 'left center',
        }}
      >
        <Element role="shape" finish="label" box={box(0, 0, width, b.labelH)} />
        <Element
          role="subtitle"
          text={label}
          align="center"
          tone={ink.accent}
          size={fs}
          box={box(8, b.labelH / 2 - fs * 0.57, width - 16, fs * 1.35)}
        />
      </div>
      {p.showCursor && (
        <>
          {local >= 0 &&
            local < 9 &&
            Array.from({ length: 7 }, (_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: cx,
                  top: cy,
                  transform: 'rotate(' + (i * 360) / 7 + 'deg)',
                }}
              >
                <Element
                  role="accent"
                  flat
                  opacity={1 - burst}
                  box={box(-4, -32 - burst * 44, 8, 24)}
                />
              </div>
            ))}
          <div
            style={{
              position: 'absolute',
              left: cx - b.cursor * 0.08,
              top: cy - b.cursor * 0.08,
              opacity: 1 - out,
              transform: 'scale(' + press + ')',
              filter: blur(
                motion,
                (switching - pose(f - 1, end, p).switching) * b.step,
              ),
            }}
          >
            <Element
              role="icon"
              symbol="pointer"
              box={box(0, 0, b.cursor, b.cursor * 1.1)}
            />
          </div>
        </>
      )}
    </>
  );
}
