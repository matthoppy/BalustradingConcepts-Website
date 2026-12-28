import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, RotateCcw } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { fromQuery, hasExampleSizes, loadSaved, metresText, newDesign, save, tidy, type Design } from "@/data/designer/design";
import { layout } from "@/data/designer/layout";
import { totalMm } from "@/data/designer/summary";
import type { Project } from "@/data/designer/styles";
import PlanView from "./PlanView";
import { designPicture } from "./picture";
import FinishStep from "./steps/FinishStep";
import SendStep from "./steps/SendStep";
import SizeStep from "./steps/SizeStep";
import StyleStep from "./steps/StyleStep";
import type { ViewerHandle } from "./Viewer3D";

// The 3D library is only downloaded by people who open the designer.
const Viewer3D = lazy(() => import("./Viewer3D"));

const STEPS = ["Size", "Style", "Finish", "Send"] as const;
const stepFrom = (text: string | null) => Math.min(STEPS.length, Math.max(1, Math.round(Number(text)) || 1));

const DesignerApp = () => {
  const [params, setParams] = useSearchParams();
  const [design, setDesign] = useState<Design>(() => fromQuery(params.toString()) ?? loadSaved() ?? newDesign(params.get("for") === "pool" ? "pool" : "balustrade"));
  const [flat, setFlat] = useState(false);
  const [no3d, setNo3d] = useState(false);
  /** Whether they have touched the drawing yet: the phone's hint goes once they have. */
  const [turned, setTurned] = useState(false);
  const [active, setActive] = useState<string>();
  /** The other project's design, so switching back and forth loses nothing. */
  const other = useRef<Design | null>(null);
  const viewer = useRef<ViewerHandle>(null);

  /** The size of the drawing area. The plan fills it, less the row of buttons along the bottom. */
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ w: 390, h: 287 });
  useEffect(() => {
    const el = stage.current!;
    const measure = () => setRoom({ w: el.clientWidth || 390, h: el.clientHeight || 287 });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // The step is in the address, so the phone's back button goes back a step instead of leaving.
  const step = stepFrom(params.get("step"));
  const goTo = useCallback(
    (n: number) => {
      setParams(n === 1 ? {} : { step: String(n) });
      window.scrollTo({ top: 0 });
    },
    [setParams],
  );

  // A design opened from a link is saved like any other, so take it out of the address: reloading then keeps later changes.
  useEffect(() => {
    if (params.has("for")) setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => save(design), [design]);

  const change = useCallback((next: Partial<Design>) => setDesign((d) => tidy({ ...d, ...next })), []);
  const switchProject = (p: Project) => {
    if (p === design.project) return;
    const back = other.current;
    other.current = design;
    setDesign(back ?? newDesign(p));
  };

  const l = useMemo(() => layout(design), [design]);
  const labels = useMemo(
    () => ({ gap: `${Math.round(l.missMm ?? 0)} mm gap`, ...Object.fromEntries(l.sides.flatMap((s) => [[s.key, s.stair ? `${s.stair.steps} steps up` : `${s.letter}  ${metresText(s.lengthMm)}`], [`${s.key}-gate`, "Gate"]])) }),
    [l],
  );
  const pickSide = (label: string) => {
    const key = label.replace("-gate", "");
    if (step !== 1) goTo(1);
    window.setTimeout(() => {
      const box = document.querySelector<HTMLInputElement>(`input[data-side="${key}"]`);
      box?.scrollIntoView({ block: "center", behavior: "smooth" });
      box?.focus({ preventScroll: true });
    }, 60);
  };
  const picture = useCallback((photo?: File | null, extra?: [string, string][]) => designPicture(design, viewer.current?.capture(1400, 800) ?? null, photo, extra), [design]);

  const example = hasExampleSizes(design);
  /** The phone's bottom button: down to the form, then sends it once there's a name in it. */
  const priceIt = () => {
    const form = document.getElementById("send-form") as HTMLFormElement | null;
    const first = document.getElementById("ds-name") as HTMLInputElement | null;
    if (first?.value.trim()) return form?.requestSubmit();
    form?.scrollIntoView({ block: "start", behavior: "smooth" });
    window.setTimeout(() => first?.focus({ preventScroll: true }), 450);
  };
  const viewButton = "h-11 w-11 items-center justify-center bg-white/95 text-foreground shadow-sm hover:text-primary";
  const showPlan = flat || no3d;
  const handStairs = !l.style.stairs && !!(design.stairStart || design.stairEnd);
  return (
    <div className="lg:grid lg:h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_440px]">
      {/* On a phone the drawing stays in view while the choices scroll under it. */}
      <div className={`${step === 4 ? "" : "sticky top-14"} z-20 bg-background lg:static lg:h-full`}>
        <div ref={stage} onPointerDown={() => setTurned(true)} className="relative h-[34svh] min-h-[230px] overflow-hidden bg-gradient-to-b from-[#dfe9f1] to-[#f4f6f4] lg:h-full">
          {!no3d && (
            <div className={flat ? "invisible" : ""} aria-hidden={flat}>
              <Suspense fallback={<p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">Loading the drawing</p>}>
                <Viewer3D ref={viewer} design={design} labels={labels} active={active} onPickSide={pickSide} onFail={() => setNo3d(true)} />
              </Suspense>
            </div>
          )}
          {showPlan && (
            <div className="absolute inset-0 bg-white">
              <PlanView design={design} width={room.w} height={room.h - 56} active={active} onPickSide={pickSide} />
            </div>
          )}
          {!no3d && (
            <div className="absolute bottom-2 left-2 flex border border-foreground/80 shadow-sm lg:bottom-5 lg:left-5" role="group" aria-label="View">
              {[
                { name: "3D", on: !flat, set: () => setFlat(false) },
                { name: "From above", on: flat, set: () => setFlat(true) },
              ].map((v) => (
                <button key={v.name} type="button" aria-pressed={v.on} onClick={v.set} className={`h-10 px-3.5 text-sm font-semibold ${v.on ? "bg-foreground text-background" : "bg-white/95 text-foreground hover:text-primary"}`}>
                  {v.name}
                </button>
              ))}
            </div>
          )}
          {!showPlan && (
            // On a phone, pinch does the zooming.
            <div className="absolute bottom-2 right-2 flex gap-px lg:bottom-5 lg:right-5">
              <button type="button" className={`${viewButton} hidden lg:flex`} aria-label="Closer" onClick={() => viewer.current?.zoom(0.75)}>
                <Plus className="h-5 w-5" />
              </button>
              <button type="button" className={`${viewButton} hidden lg:flex`} aria-label="Further away" onClick={() => viewer.current?.zoom(1.33)}>
                <Minus className="h-5 w-5" />
              </button>
              <button type="button" className="flex h-11 items-center gap-1.5 bg-white/95 px-3 text-sm font-semibold shadow-sm hover:text-primary" onClick={() => viewer.current?.reset()}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset view
              </button>
            </div>
          )}
          <p className="pointer-events-none absolute left-5 top-5 hidden bg-white/85 px-2.5 py-1 text-sm text-foreground/80 lg:block">{showPlan ? "To scale, seen from above." : "Drag to turn it. Scroll to zoom. The house and garden are just for show."}</p>
          {handStairs && (
            <p className={`pointer-events-none absolute left-2 right-2 ${showPlan || turned ? "top-2" : "top-10"} mx-auto w-fit bg-foreground/85 px-2.5 py-1 text-center text-xs text-background lg:left-5 lg:right-5 lg:top-16 lg:mx-0 lg:text-sm`}>The balustrade down the stairs isn't drawn in this style. We'll work it out with you.</p>
          )}
          {!showPlan && !turned && (
            <p className="pointer-events-none absolute left-2 top-2 bg-white/85 px-2 py-1 text-xs text-foreground/80 lg:hidden">Drag to turn it, pinch to zoom</p>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-col border-border bg-background lg:h-full lg:border-l">
        <nav aria-label="Steps" className={`${step === 4 ? "" : "sticky top-[calc(3.5rem+max(34svh,230px))]"} z-20 border-b border-border bg-background lg:static`}>
          <ol className="grid grid-cols-4">
            {STEPS.map((name, i) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={step === i + 1 ? "step" : undefined}
                  onClick={() => goTo(i + 1)}
                  className={`flex h-12 w-full items-center justify-center gap-1.5 border-b-[3px] text-sm font-semibold ${step === i + 1 ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  <span className="tabular-nums">{i + 1}</span> {name}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="relative min-h-0 flex-1 pb-24 lg:overflow-y-auto lg:pb-0">
          {step === 1 && <SizeStep design={design} change={change} switchProject={switchProject} active={active} setActive={setActive} />}
          {step === 2 && <StyleStep design={design} change={change} />}
          {step === 3 && <FinishStep design={design} change={change} />}
          {step === 4 && <SendStep design={design} picture={picture} goTo={goTo} />}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border bg-background px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:static lg:px-6">
          {step > 1 && (
            <Button type="button" variant="outline" className="h-11 px-4" aria-label="Back" onClick={() => goTo(step - 1)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {/* The last button is longer, so on a phone this one is just the arrow. */}
              <span className={step === STEPS.length ? "ml-1.5 hidden lg:inline" : "ml-1.5"}>Back</span>
            </Button>
          )}
          <p className="min-w-0 flex-1 truncate text-sm leading-tight text-muted-foreground">
            <strong className="block truncate text-foreground">{l.style.name}</strong>
            {metresText(totalMm(design))}
            {design.stairStart || design.stairEnd ? " plus stairs" : ""}
            {example ? " (example)" : ""}
          </p>
          {step === STEPS.length && (
            <Button type="button" className="h-11 px-5 lg:hidden" onClick={priceIt}>
              Get my price
            </Button>
          )}
          {step < STEPS.length && (
            <Button type="button" className="h-11 px-6" onClick={() => goTo(step + 1)}>
              Next <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DesignerApp;
