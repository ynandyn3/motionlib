import {AbsoluteFill} from 'remotion';
import {useStyle} from '@engine/runtime/style';
export default function Background(){return <AbsoluteFill style={{background:useStyle().tokens.palette.background}}/>}
