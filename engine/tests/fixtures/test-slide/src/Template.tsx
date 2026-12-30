import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { Element } from '@engine/runtime/style';
import type { TemplateProps } from '@engine/registry/types';
import { layout } from './layout';
import { motion } from './motion';
export default function Template({ params, format }: TemplateProps) {
  const box = layout[format],
    frame = useCurrentFrame();
  const dx = interpolate(
    frame,
    [motion.timeline[0].start, motion.timeline[0].end],
    [-box.width, 0],
    { easing: Easing.bezier(...motion.curve), extrapolateRight: 'clamp' },
  );
  return (
    <Element
      role="title"
      box={box}
      text={String(params.text)}
      size={80}
      transform={'translateX(' + dx + 'px)'}
    />
  );
}
