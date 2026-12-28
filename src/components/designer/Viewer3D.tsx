import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { BarrierDesign } from '@/barriers';
import { createScene, type DesignScene, type Label } from './scene';

export interface ViewerHandle {
  reset(): void;
  zoom(by: number): void;
  capture(w: number, h: number): HTMLCanvasElement | null;
}

interface Props {
  design: BarrierDesign;
  /** What each side's label says, by side key. */
  labels: Record<string, string>;
  active?: string;
  /** The side a close-up is of, when it isn't left to the drawing. */
  closeOn?: string;
  /** The company's colour, for the side being changed. */
  primary?: string;
  /** Down at the foot of a post, and not the whole job. */
  close?: boolean;
  onPickSide?: (key: string) => void;
  /** No WebGL on this device: the page shows the plan instead. */
  onFail: () => void;
}

/** Loaded only on the designer page: it brings the 3D library with it. */
const Viewer3D = forwardRef<ViewerHandle, Props>(({ design, labels, active, closeOn, primary = '#1f2326', close = false, onPickSide, onFail }, ref) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<DesignScene | null>(null);
  const [spots, setSpots] = useState<Label[]>([]);
  const fail = useRef(onFail);
  fail.current = onFail;

  useEffect(() => {
    const el = canvas.current!;
    try {
      scene.current = createScene(el, setSpots);
    } catch {
      fail.current();
      return;
    }
    scene.current.resize();
    const watch = new ResizeObserver(() => scene.current?.resize());
    watch.observe(el);
    return () => {
      watch.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    scene.current?.update(design);
  }, [design]);

  useEffect(() => {
    scene.current?.pick(close ? closeOn : active, primary);
  }, [active, close, closeOn, primary]);

  useEffect(() => {
    scene.current?.closeUp(close);
  }, [close]);

  useImperativeHandle(ref, () => ({
    reset: () => scene.current?.reset(),
    zoom: (by) => scene.current?.zoom(by),
    capture: (w, h) => scene.current?.capture(w, h) ?? null,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden">
      <canvas ref={canvas} className="block h-full w-full cursor-grab touch-none active:cursor-grabbing" role="img" aria-label="Your design in 3D. Drag to turn it." />
      {spots.map((s) => {
        const style = { transform: `translate(${Math.round(s.x)}px, ${Math.round(s.y)}px) translate(-50%, -50%)` };
        if (s.key.startsWith('wall-'))
          return (
            <span key={s.key} style={style} className="pointer-events-none absolute left-0 top-0 whitespace-nowrap bg-[#5b6066] px-1.5 py-px text-xs text-white">
              {design.rest === 'fence' ? 'Fence' : 'Wall'}, cut away
            </span>
          );
        return (
          <button
            key={s.key}
            type="button"
            tabIndex={-1}
            onClick={() => onPickSide?.(s.key)}
            style={style}
            className={`absolute left-0 top-0 whitespace-nowrap px-2 py-0.5 text-xs font-semibold shadow-sm ${s.key === 'gap' ? 'bg-[#b42318] text-white' : active === s.key ? 'bg-primary text-primary-foreground' : 'bg-white/95 text-foreground'}`}
          >
            {labels[s.key]}
          </button>
        );
      })}
    </div>
  );
});
Viewer3D.displayName = 'Viewer3D';
export default Viewer3D;
