import { useId } from 'react';
import type { StyleTokens } from '../contracts';
export type SymbolType =
  | 'subject'
  | 'mark'
  | 'pointer'
  | 'tick'
  | 'orbit'
  | 'bars'
  | 'plot'
  | 'tiles'
  | 'list'
  | 'image';
export function ModelSymbol({
  kind,
  tokens,
  ink,
}: {
  kind: SymbolType;
  tokens: StyleTokens;
  ink: {
    main: keyof Omit<StyleTokens['palette'], 'series'>;
    accent: keyof Omit<StyleTokens['palette'], 'series'>;
    minor: keyof Omit<StyleTokens['palette'], 'series'>;
  };
}) {
  const { palette: p } = tokens;

  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const grad = (name: string) => 'url(#' + id + name + ')';
  const light = ink.main === 'background' ? p.secondary : p.surface,
    shade = ink.main === 'background' ? p.background : p.secondary;
  if (kind === 'subject')
    return (
      <svg viewBox="0 0 1000 1600" width="100%" height="100%">
        <defs>
          <radialGradient id={id + 'face'} cx=".3" cy=".18" r=".88">
            <stop stopColor={light} />
            <stop offset=".62" stopColor={light} />
            <stop offset="1" stopColor={shade} />
          </radialGradient>
          <linearGradient id={id + 'neck'} x2=".2" y2="1">
            <stop stopColor={shade} />
            <stop offset="1" stopColor={light} />
          </linearGradient>
          <linearGradient id={id + 'body'} x2=".85" y2=".45">
            <stop stopColor={shade} />
            <stop offset=".27" stopColor={light} />
            <stop offset=".74" stopColor={light} />
            <stop offset="1" stopColor={shade} />
          </linearGradient>
        </defs>
        <path
          fill={grad('neck')}
          d="M377 410 L373 562 Q366 609 285 641 Q488 919 707 641 Q626 607 625 564 L621 410Z"
        />
        <path
          fill={grad('body')}
          d="M62 1600 V1080 Q66 792 158 732 Q210 690 352 608 Q500 757 648 608 Q790 690 842 732 Q934 792 938 1080 V1600Z"
        />
        <path
          fill="none"
          stroke={shade}
          strokeOpacity=".38"
          strokeWidth="6"
          d="M336 619 Q500 790 664 619"
        />
        <path
          fill={grad('face')}
          d="M500 41 C301 41 277 193 298 325 Q280 291 274 336 Q280 405 315 412 Q332 508 447 559 Q500 584 553 559 Q668 508 685 412 Q720 405 726 336 Q720 291 702 325 C723 193 699 41 500 41Z"
        />
      </svg>
    );
  if (kind === 'mark')
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <path
          d="M6 87C22 73 27 7 50 7S78 73 94 87"
          stroke={p.primary}
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path d="M7 88Q50 19 93 88Q50 49 7 88Z" fill={p.secondary} />
      </svg>
    );
  if (kind === 'pointer')
    return (
      <svg width="100%" height="100%" viewBox="0 0 100 110">
        <path
          d="M9 10Q8 4 15 7L92 49Q99 54 90 58L56 64L39 99Q35 105 31 96Z"
          stroke={p.surface}
          strokeWidth="5"
          strokeLinejoin="round"
          fill={p.text}
        />
      </svg>
    );
  const c = p[ink.accent],
    secondary = p[ink.minor];
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      stroke={c}
      fill="none"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === 'tick' ? (
        <path d="M13 53L39 78L87 23" strokeWidth="12" />
      ) : kind === 'orbit' ? (
        <>
          {[0, 60, 120].map((d) => (
            <ellipse
              key={d}
              cx="50"
              cy="50"
              rx="47"
              ry="17"
              strokeWidth="2.5"
              transform={'rotate(' + d + ' 50 50)'}
            />
          ))}
          <circle cx="50" cy="50" r="6" fill={c} />
        </>
      ) : kind === 'bars' ? (
        [28, 54, 41, 77, 63].map((h, i) => (
          <rect
            key={i}
            x={6 + i * 19}
            y={87 - h}
            width="13"
            rx="4"
            height={h}
            fill={i === 3 ? c : secondary}
            opacity={i === 3 ? 1 : 0.5}
            stroke="none"
          />
        ))
      ) : kind === 'plot' ? (
        <>
          <path d="M6 86H94M6 56H94M6 26H94" opacity=".18" />
          <path d="M7 76L28 54L44 63L69 22L90 32" />
          <circle cx="69" cy="22" r="5" fill={c} />
        </>
      ) : kind === 'tiles' ? (
        [0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={7 + (i % 2) * 47}
            y={7 + Math.floor(i / 2) * 47}
            rx="9"
            width="37"
            height="37"
            fill={c}
            opacity={i === 1 ? 0.95 : 0.35}
            stroke="none"
          />
        ))
      ) : kind === 'image' ? (
        <>
          <circle cx="30" cy="28" r="11" fill={c} />
          <path
            d="M4 84L36 48L48 63L68 32L96 84Z"
            fill={secondary}
            opacity=".6"
          />
        </>
      ) : (
        [0, 1, 2, 3, 4].map((i) => (
          <g key={i} opacity={i === 2 ? 1 : 0.45}>
            <circle cx="9" cy={14 + i * 18} r="2" fill={c} />
            <path
              d={'M21 ' + (14 + i * 18) + 'h' + [54, 70, 63, 48, 57][i]}
              strokeWidth="6"
            />
          </g>
        ))
      )}
    </svg>
  );
}
