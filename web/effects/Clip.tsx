import { useEffect, useRef, useState } from 'react';
import type { Effect } from '../../engine/registry/effects';

export function Clip({
  e,
  play,
  frame,
  slider,
  large,
}: {
  e: Effect;
  play: boolean;
  frame?: number;
  large?: boolean;
  slider?: React.RefObject<HTMLInputElement | null>;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, inView] = useState(false);
  const [error, fail] = useState(false);
  useEffect(() => {
    const node = ref.current!;
    const observer = new IntersectionObserver(([entry]) =>
      inView(entry.isIntersecting),
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      node.pause();
    };
  }, []);
  useEffect(() => {
    const video = ref.current!;
    if (!visible || !play) {
      video.pause();
      if (frame !== undefined && video.currentTime !== frame)
        video.currentTime = frame;
      return;
    }
    let alive = true,
      id = 0;
    video.play().catch((err) => {
      if (alive && err.name !== 'AbortError') fail(true);
    });
    function sync() {
      if (slider?.current) {
        slider.current.value = String(video.currentTime);
        id = requestAnimationFrame(sync);
      }
    }
    if (large) sync();
    return () => {
      alive = false;
      cancelAnimationFrame(id);
      video.pause();
    };
  }, [visible, play, frame, large, slider]);
  if (!('video' in e.preview)) return null;
  const src = '/effects/' + e.preview.video;
  return (
    <>
      <video
        ref={ref}
        src={src}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={e.name + '预览'}
        onError={() => fail(true)}
      />
      {error && <span role="alert">播放失败，请刷新或查看来源</span>}
    </>
  );
}
