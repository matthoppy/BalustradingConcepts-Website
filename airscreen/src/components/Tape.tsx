import { useEffect, useId, useRef, type PointerEvent } from "react";

interface Props {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  /** Not set yet: the blade waits at an example size and the number stays blank. */
  example?: boolean;
  onChange: (mm: number) => void;
  onActive?: () => void;
}

const PX_PER_MM = 1.6;
const STEP = 5;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** A tape measure you slide with your thumb, with the number beside it for typing. */
export function Tape({ label, hint, value, min, max, example, onChange, onActive }: Props) {
  const id = useId();
  const blade = useRef<HTMLDivElement>(null);
  /** The value the blade was last put at, so scrolling and typing don't chase each other. */
  const at = useRef<number | null>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);

  useEffect(() => {
    const el = blade.current;
    if (!el || at.current === value) return;
    at.current = value;
    el.scrollLeft = (clamp(value, min, max) - min) * PX_PER_MM;
  }, [value, min, max]);

  const read = () => {
    const el = blade.current;
    if (!el) return;
    const mm = clamp(min + Math.round(el.scrollLeft / PX_PER_MM / STEP) * STEP, min, max);
    // Scrolls we caused ourselves land within half a step of where we already are.
    if (at.current !== null && Math.abs(mm - at.current) < STEP) return;
    at.current = mm;
    onChange(mm);
  };

  // Touch slides the blade natively. A mouse needs help.
  const down = (e: PointerEvent<HTMLDivElement>) => {
    onActive?.();
    if (e.pointerType !== "mouse") return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) e.currentTarget.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  };
  const up = () => {
    drag.current = null;
  };

  const set = (mm: number) => {
    onActive?.();
    onChange(clamp(mm, min, max));
  };

  const marks: number[] = [];
  for (let mm = Math.ceil(min / 100) * 100; mm <= max; mm += 100) marks.push(mm);

  return (
    <div className={example ? "tape is-example" : "tape"}>
      <div className="tape-head">
        <div>
          <label htmlFor={id}>{label}</label>
          <p id={`${id}-hint`}>{hint}</p>
        </div>
        <span className="tape-number">
          <input
            id={id}
            type="number"
            inputMode="numeric"
            aria-describedby={`${id}-hint`}
            value={example ? "" : value || ""}
            placeholder="?"
            min={min}
            max={max}
            step={STEP}
            onFocus={onActive}
            onChange={(e) => onChange(Math.min(9999, Math.round(Number(e.target.value))))}
            onBlur={(e) => e.target.value && set(Number(e.target.value))}
          />
          mm
        </span>
      </div>
      <div className="tape-row">
        <button type="button" aria-label={`${label}, 5 mm less`} onClick={() => set(value - STEP)}>
          −
        </button>
        <div className="tape-window">
          <div className="tape-blade" ref={blade} onScroll={read} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={() => example && set(value)} tabIndex={-1} aria-hidden="true">
            <div className="tape-strip" style={{ width: (max - min) * PX_PER_MM }}>
              {marks.map((mm) => (
                <span key={mm} style={{ left: (mm - min) * PX_PER_MM }}>
                  {mm}
                </span>
              ))}
            </div>
          </div>
          <i aria-hidden="true" />
        </div>
        <button type="button" aria-label={`${label}, 5 mm more`} onClick={() => set(value + STEP)}>
          +
        </button>
      </div>
    </div>
  );
}
