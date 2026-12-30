import type { Effect } from '../../engine/registry/effects';
import { bounce } from './principles';
import { atlas } from './atlas';

type Pack = {
  cells: ((
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    time: number,
  ) => void)[];
  ready?: Promise<void>;
  width: number;
  height: number;
  cycle: number;
};
declare global {
  interface Window {
    MotionPrompt?: { packs: Record<string, Pack> };
  }
}
const loads = new Map<string, Promise<void>>();
function script(file: string) {
  if (!loads.has(file))
    loads.set(
      file,
      new Promise<void>((resolve, reject) => {
        const node = document.createElement('script');
        node.src = '/effects/motion-prompt/' + file;
        node.onload = () => resolve();
        node.onerror = () => {
          loads.delete(file);
          reject(Error('无法加载 ' + file));
        };
        document.head.append(node);
      }),
    );
  return loads.get(file)!;
}
export async function painter(
  canvas: HTMLCanvasElement,
  e: Effect,
  large = false,
) {
  const p = e.preview,
    { width: w, height: h, cycle } = p;
  const scale = large && 'pack' in p ? 2 : 1;
  canvas.width = w * scale;
  canvas.height = h * scale;
  const k = canvas.getContext('2d', { willReadFrequently: 'recipe' in p })!;
  if ('principles' in p) return (sec: number) => bounce(k, sec);
  if ('video' in p) throw Error('请使用视频预览');
  if ('recipe' in p)
    return (sec: number) => atlas(k, p.recipe, sec / cycle, e.id);
  if (!/^[a-z0-9]+$/.test(p.pack)) throw Error('未知动画包');
  await script('runtime.js');
  await script(p.pack + '/pack.js');
  const pack = window.MotionPrompt!.packs[p.pack];
  await pack.ready;
  const cell = pack.cells[p.index];
  if (!cell || pack.width !== w || pack.height !== h || pack.cycle !== cycle)
    throw Error('动画与目录不符 ' + e.id);
  return (sec: number) => {
    k.clearRect(0, 0, canvas.width, canvas.height);
    k.save();
    k.scale(scale, scale);
    try {
      cell(k, w, h, sec);
    } finally {
      k.restore();
    }
  };
}
