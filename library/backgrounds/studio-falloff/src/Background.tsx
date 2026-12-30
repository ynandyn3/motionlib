import {AbsoluteFill} from 'remotion';
import {useStyle} from '@engine/runtime/style';
export default function Background() {
  const {background, secondary} = useStyle().tokens.palette;
  return <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 37%, color-mix(in srgb, '+secondary+' 27%, '+background+') 0%, '+background+' 81%)'}} />;
}
