import { useEffect, useRef } from 'react';
import { drawRoom, ROOM_H, type Room } from './rooms';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The drawn part of a room. It is a tiny picture blown up, redrawn 12 times a second, and only while on screen. */
export default function Scene({ room, wood }: { room: Room; wood: [string, string] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!, ctx = el.getContext('2d')!;
    let timer = 0, seen = false;
    const paint = () => drawRoom(ctx, room, el.width, still ? 2 : performance.now() / 1000, wood);
    const size = () => {
      const scale = innerWidth > 860 ? 3 : 2, w = Math.ceil(el.clientWidth / scale);
      if (w !== el.width || el.height !== ROOM_H) { el.width = w; el.height = ROOM_H; }
      paint();
    };
    const play = () => {
      clearInterval(timer);
      if (seen && !still && !document.hidden) timer = window.setInterval(paint, 83);
    };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); });
    const ruler = new ResizeObserver(size);
    size();
    eye.observe(el);
    ruler.observe(el);
    document.addEventListener('visibilitychange', play);
    return () => { clearInterval(timer); eye.disconnect(); ruler.disconnect(); document.removeEventListener('visibilitychange', play); };
  }, [room, wood]);
  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
