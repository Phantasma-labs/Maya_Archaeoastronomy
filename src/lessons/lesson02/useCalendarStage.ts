import { useLayoutEffect, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { createWheels } from './wheels';
import type { Calendar } from './dial';
const compact = window.matchMedia('(max-width: 1000px)');
function subscribe(notify: () => void) {
  compact.addEventListener('change', notify);
  return () => compact.removeEventListener('change', notify);
}
function useMobileCalendar() {
  return useSyncExternalStore(subscribe, () => compact.matches);
}

export function useCalendarStage(calendar: Calendar, initial: number) {
  const mobile = useMobileCalendar();
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    board = useRef<HTMLDivElement>(null),
    wrap = useRef<HTMLDivElement>(null);
  const renderer = useRef<ReturnType<typeof createWheels>>();
  const motion = useRef({ target: initial, visual: initial, frame: 0 });

  useLayoutEffect(() => {
    const frame = wrap.current,
      stage = board.current;
    if (!frame || !stage) return;
    const viewport = stage.querySelector<HTMLElement>('.tz-viewport');
    function fit() {
      if (!frame || !stage) return;
      // Only the wheel artboard scales on phones. Keep text and hit targets in CSS pixels.
      if (compact.matches && viewport) {
        frame.style.width = frame.style.height = stage.style.transform = '';
        viewport.style.setProperty(
          '--dial-scale',
          String(viewport.getBoundingClientRect().width / 1320)
        );
        renderer.current?.resize();
        return;
      }
      const k = Math.min(
        document.documentElement.clientWidth / stage.offsetWidth,
        window.innerHeight / stage.offsetHeight
      );
      frame.style.width = stage.offsetWidth * k + 'px';
      frame.style.height = stage.offsetHeight * k + 'px';
      stage.style.transform = 'scale(' + k + ')';
      renderer.current?.resize();
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    if (viewport) observer.observe(viewport);
    window.addEventListener('resize', fit);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let closed = false;
    const m = motion.current;
    function fallback() {
      if (!closed) setReady(false);
    }
    el.addEventListener('webglcontextlost', fallback);
    async function setup(el: HTMLCanvasElement) {
      const gl = el.getContext('webgl2', { alpha: true, antialias: true });
      if (!gl) return;
      const [module] = await Promise.all([
        import('./wheels'),
        document.fonts.load('700 24px "Plus Jakarta Sans"')
      ]);
      if (closed) return;
      renderer.current = module.createWheels(el, gl, calendar, () => setReady(true), fallback);
      renderer.current.draw(m.visual);
    }
    setup(el).catch(fallback);
    return () => {
      closed = true;
      cancelAnimationFrame(m.frame);
      el.removeEventListener('webglcontextlost', fallback);
      renderer.current?.dispose();
      renderer.current = undefined;
    };
  }, [calendar]);

  return { board, wrap, canvas, renderer, motion, ready, mobile };
}
