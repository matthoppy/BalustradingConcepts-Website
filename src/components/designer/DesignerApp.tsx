/** The balustrade and fence designer: the drawing, and four steps beside it. */

import { AVON_POST_GAP_MM, PROJECTS, STYLES, USES, fromQuery, hasExampleSizes, heldBy, layout, inStyle, isMixed, metresText, newBarrierDesign, offerKey, sideStyles, tidy, toQuery, totalMm, useOf, type BarrierDesign, type Offered, type Project } from '@/barriers';
import { ArrowLeft, ArrowRight, Minus, Plus, RotateCcw } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { designPicture, emailPicture } from './picture';
import PlanView from './PlanView';
import FinishStep from './steps/FinishStep';
import SendStep from './steps/SendStep';
import SizeStep from './steps/SizeStep';
import StyleStep from './steps/StyleStep';
import type { ViewerHandle } from './Viewer3D';

// The 3D library is only downloaded by people who open this designer.
const Viewer3D = lazy(() => import('./Viewer3D'));

/** The site's own blue, for the plan and the picture that is sent. */
const PRIMARY = '#1364cd';
const KEPT = 'bcl-designer';
/**
 * Which ranges customers may pick. Balustrades are Unex only for now (Matt, 28 Dec 2026), and Urban Group is not
 * offered for anything: it is only in the Portal (Matt, 30 Dec 2026). The rest follow their own rule in src/barriers.
 */
const OFFERED: Offered = Object.fromEntries(
  STYLES.filter((s) => s.supplier !== 'unex').flatMap((s) => (s.supplier === 'urban' ? USES : (['deck', 'path'] as const)).map((use) => [offerKey(s.id, use), false]))
);
/** A design that was sent in with a range customers can't pick any more still opens as it was drawn. */
function offeredWith(link: string): Offered {
  const sent = fromQuery(link, {});
  return sent ? { ...OFFERED, ...Object.fromEntries(sideStyles(sent).map((id) => [offerKey(id, useOf(sent)), true])) } : OFFERED;
}
const STEPS = ['Size', 'Style', 'Finish', 'Send'];
const stepFrom = (text: string | null) => Math.min(STEPS.length, Math.max(1, Math.round(Number(text)) || 1));

/** From the link it was opened with, or as it was left on this device, or a new one. */
function firstDesign(params: URLSearchParams, offered: Offered): BarrierDesign {
  const linked = fromQuery(params.get('design') ?? '', offered);
  if (linked) return linked;
  const wanted = PROJECTS.find((p) => p === params.get('for'));
  try {
    const kept = fromQuery(window.localStorage.getItem(KEPT) ?? '', OFFERED);
    // A link from the pool page opens a pool fence, whatever was drawn last.
    if (kept && (!wanted || kept.project === wanted)) return kept;
  } catch {
    // Private browsing: nothing is kept.
  }
  return newBarrierDesign(wanted ?? 'balustrade', OFFERED);
}

const DesignerApp = () => {
  const [params, setParams] = useSearchParams();
  const [offered] = useState(() => offeredWith(params.get('design') ?? ''));
  const [design, setDesign] = useState(() => firstDesign(params, offered));
  const [view, setView] = useState<'all' | 'close' | 'plan'>('all');
  const [no3d, setNo3d] = useState(false);
  /** Whether they have touched the drawing yet: the phone's hint goes once they have. */
  const [turned, setTurned] = useState(false);
  const [active, setActive] = useState<string>();
  /** The other kinds of job, so switching back and forth loses nothing. */
  const [others, setOthers] = useState<Partial<Record<Project, BarrierDesign>>>({});
  const viewer = useRef<ViewerHandle>(null);
  // The step is in the address, so a phone's back button goes back a step instead of leaving.
  const step = stepFrom(params.get('step'));

  /** The size of the drawing area. The plan fills it, less the row of buttons along the bottom. */
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ w: 390, h: 287 });
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setRoom({ w: el.clientWidth || 390, h: el.clientHeight || 287 });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const goTo = useCallback(
    (n: number) => {
      setParams(n === 1 ? {} : { step: String(n) });
      window.scrollTo({ top: 0 });
    },
    [setParams]
  );

  // A design opened from a link is kept like any other, so take it out of the address: reloading then keeps later changes.
  useEffect(() => {
    if (params.has('design') || params.has('for')) setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      window.localStorage.setItem(KEPT, toQuery(design));
    } catch {
      // Private browsing: the design just isn't kept.
    }
  }, [design]);

  const change = useCallback((next: Partial<BarrierDesign>) => setDesign((d) => tidy({ ...d, ...next }, offered)), [offered]);
  const switchProject = (p: Project) => {
    if (p === design.project) return;
    setOthers((all) => ({ ...all, [design.project]: design }));
    setDesign(others[p] ?? newBarrierDesign(p, offered));
  };

  const l = useMemo(() => layout(design), [design]);
  const labels = useMemo(
    () => ({
      gap: `${Math.round(l.missMm ?? 0)} mm gap`,
      ...Object.fromEntries(l.sides.map((s) => [s.key, s.stair ? `${s.stair.steps} steps up` : `${s.letter}  ${metresText(s.lengthMm)}`])),
    }),
    [l]
  );
  const pickSide = (label: string) => {
    if (step !== 1) goTo(1);
    window.setTimeout(() => {
      const box = document.querySelector<HTMLInputElement>(`input[data-side="${label}"]`);
      box?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      box?.focus({ preventScroll: true });
    }, 60);
  };
  const picture = useCallback(
    (extra?: [string, string][]) => designPicture(design, viewer.current?.capture(1400, 800) ?? null, { company: 'Design from balustrading.co.nz', primary: PRIMARY }, extra),
    [design]
  );
  const customerPicture = useCallback(() => emailPicture(design, viewer.current?.capture(1120, 640) ?? null), [design]);

  const example = hasExampleSizes(design);
  /** The phone's bottom button: down to the form, then sends it once there's a name in it. */
  const sendIt = () => {
    const form = document.getElementById('send-form') as HTMLFormElement | null;
    const first = document.getElementById('ds-name') as HTMLInputElement | null;
    if (first?.value.trim()) return form?.requestSubmit();
    form?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    window.setTimeout(() => first?.focus({ preventScroll: true }), 450);
  };
  const viewButton = 'h-11 w-11 items-center justify-center bg-white/95 text-foreground shadow-sm hover:text-primary';
  const showPlan = view === 'plan' || no3d;
  const close = view === 'close' && !no3d;
  /** Where the sides differ, a close-up is of the one being changed, or the first, and says which. */
  const closeSide = isMixed(design) ? (l.sides.find((s) => s.key === active) ?? l.sides[0]!) : undefined;
  const closeStyle = closeSide?.style ?? l.style;
  const handStairs = !l.style.stairs && !!(design.stairStart || design.stairEnd);
  return (
    <div className="bg-background text-foreground">
      <div className="lg:grid lg:h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_440px]">
        {/* On a phone the drawing stays in view while the choices scroll under it. */}
        <div className={`${step === 4 ? '' : 'sticky top-14'} z-20 bg-background lg:static lg:h-full`}>
          <div ref={stage} onPointerDown={() => setTurned(true)} className="relative h-[34svh] min-h-[230px] overflow-hidden bg-gradient-to-b from-[#dfe9f1] to-[#f4f6f4] lg:h-full">
            {!no3d && (
              <div className={showPlan ? 'invisible' : ''} aria-hidden={showPlan}>
                <Suspense fallback={<p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">Loading the drawing</p>}>
                  <Viewer3D ref={viewer} design={design} labels={labels} active={active} closeOn={closeSide?.key} primary={PRIMARY} close={close} onPickSide={pickSide} onFail={() => setNo3d(true)} />
                </Suspense>
              </div>
            )}
            {showPlan && (
              <div className="absolute inset-0 bg-white">
                <PlanView design={design} width={room.w} height={room.h - 56} active={active} primary={PRIMARY} onPickSide={pickSide} />
              </div>
            )}
            {!no3d && (
              <div className="absolute bottom-2 left-2 flex border border-foreground/80 shadow-sm lg:bottom-5 lg:left-5" role="group" aria-label="View">
                {(
                  [
                    ['all', '3D'],
                    ['close', 'Close-up'],
                    ['plan', 'From above'],
                  ] as const
                ).map(([id, name]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={view === id}
                    onClick={() => setView(id)}
                    className={`h-10 px-3 text-sm font-semibold lg:px-3.5 ${view === id ? 'bg-foreground text-white' : 'bg-white/95 text-foreground hover:text-primary'}`}
                  >
                    {name}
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
                <button
                  type="button"
                  aria-label="Reset view"
                  className="flex h-11 min-w-[44px] items-center justify-center gap-1.5 bg-white/95 px-3 text-sm font-semibold text-foreground shadow-sm hover:text-primary"
                  onClick={() => viewer.current?.reset()}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> <span className="hidden lg:inline">Reset view</span>
                </button>
              </div>
            )}
            {close && (
              <p className="pointer-events-none absolute left-2 right-2 top-2 mx-auto w-fit bg-white/90 px-2.5 py-1 text-xs text-foreground lg:left-5 lg:right-5 lg:top-5 lg:mx-0 lg:max-w-xl lg:text-sm" aria-live="polite">
                {closeSide && `Side ${closeSide.letter}, ${closeStyle.name}. `}
                {heldBy(closeStyle, inStyle(design, closeStyle)).words}
                {closeStyle.id === 'avon' && ` The glass stops ${AVON_POST_GAP_MM} mm off each post.`}
                {design.surface === 'unsure' && ' Shown on timber.'}
              </p>
            )}
            <p className={`pointer-events-none absolute left-5 top-5 hidden bg-white/85 px-2.5 py-1 text-sm text-foreground/80 ${close ? '' : 'lg:block'}`}>
              {showPlan ? 'To scale, seen from above.' : `Drag to turn it. Scroll to zoom. The ${design.project === 'pool' ? 'pool' : 'house'} and garden are just for show.`}
            </p>
            {handStairs && !close && (
              <p
                className={`pointer-events-none absolute left-2 right-2 top-2 ${showPlan || turned ? '' : 'hidden lg:block'} mx-auto w-fit bg-foreground/85 px-2.5 py-1 text-center text-xs text-white lg:left-5 lg:right-5 lg:top-16 lg:mx-0 lg:text-sm`}
              >
                The stairs are a guide in this style. <span className="hidden lg:inline">We’ll work out the details with you.</span>
              </p>
            )}
            {!showPlan && !close && !turned && <p className="pointer-events-none absolute left-2 top-2 bg-white/85 px-2 py-1 text-xs text-foreground/80 lg:hidden">Drag to turn it, pinch to zoom</p>}
          </div>
        </div>

        <div className="flex min-h-0 flex-col border-border bg-background lg:h-full lg:border-l">
          <nav aria-label="Steps" className={`${step === 4 ? '' : 'sticky top-[calc(3.5rem+max(34svh,230px))]'} z-20 border-b border-border bg-background lg:static`}>
            <ol className="grid grid-cols-4">
              {STEPS.map((name, i) => (
                <li key={name}>
                  <button
                    type="button"
                    aria-current={step === i + 1 ? 'step' : undefined}
                    onClick={() => goTo(i + 1)}
                    className={`flex h-12 w-full items-center justify-center gap-1.5 border-b-[3px] text-sm font-semibold ${step === i + 1 ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                  >
                    <span className="tabular-nums">{i + 1}</span> {name}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="relative min-h-0 flex-1 pb-24 lg:overflow-y-auto lg:pb-0">
            {step === 1 && <SizeStep design={design} offered={offered} change={change} switchProject={switchProject} active={active} setActive={setActive} />}
            {step === 2 && <StyleStep design={design} offered={offered} change={change} setActive={setActive} />}
            {step === 3 && <FinishStep design={design} change={change} />}
            {step === 4 && <SendStep design={design} picture={picture} customerPicture={customerPicture} goTo={goTo} />}
          </div>

          <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border bg-background px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:static lg:px-6">
            {step > 1 && (
              <Button type="button" variant="outline" className="h-11 px-4" aria-label="Back" onClick={() => goTo(step - 1)}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {/* The last button is longer, so on a phone this one is just the arrow. */}
                <span className={step === STEPS.length ? 'hidden lg:inline' : ''}>Back</span>
              </Button>
            )}
            <p className="min-w-0 flex-1 truncate text-sm leading-tight text-muted-foreground">
              <strong className="block truncate text-foreground">{l.styles.length > 2 ? `${l.styles.length} styles` : l.styles.map((s) => s.name).join(' + ')}</strong>
              {metresText(totalMm(design))}
              {design.stairStart || design.stairEnd ? ' plus stairs' : ''}
              {example ? ' (example)' : ''}
            </p>
            {step === STEPS.length && (
              <Button type="button" className="h-11 px-6 lg:hidden" onClick={sendIt}>
                Send it
              </Button>
            )}
            {step < STEPS.length && (
              <Button type="button" className="h-11 px-6" onClick={() => goTo(step + 1)}>
                Next <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignerApp;
