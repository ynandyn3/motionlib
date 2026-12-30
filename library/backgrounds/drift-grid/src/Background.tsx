import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {useStyle} from '@engine/runtime/style';
export default function Background({params}:{params:Record<string,unknown>}){
 const {palette}=useStyle().tokens,frame=useCurrentFrame();
 const spacing=Math.max(4,Number(params.spacing??96)),offset=frame*Number(params.speed??0.4);
 const line=palette.surface+' 1px, transparent 1px';
 return <AbsoluteFill style={{backgroundColor:palette.background,backgroundImage:'linear-gradient(90deg,'+line+'),linear-gradient('+line+')',backgroundSize:spacing+'px '+spacing+'px',backgroundPosition:offset+'px '+offset+'px'}}/>;
}
