/**
 * Sending an online design on to the Portal (portal.balustrading.co.nz).
 *
 * The office cuts and orders from the Portal, so a design has to arrive there
 * with its sizes, not be typed in again. The Portal makes a job and a draft
 * quote from it, and knows a design it already has, so sending one twice never
 * makes two jobs.
 *
 * Off until PORTAL_TOKEN is set (the same value as DESIGN_INTAKE_TOKEN on the
 * Portal). What happened is written on the enquiry's history, and staff can
 * send it again from the dashboard. No price goes with it.
 */

import { computeBarrier, gatePieces, hasExampleSizes, isMixed, layout, lineOffset, plateInsetMm, type BarrierDocument } from '../../src/barriers';
import { upgradeBarrierDocument } from '../../src/barriers/document';
import type { Env } from './bindings';
import type { Enquiry, EnquiryEvent, EnquiryInput } from './enquiries';
import { fileStore, type StoredFile } from './files';
import { base64ToBytes, setting } from './util';

/** After a customer has been answered, Cloudflare gives the function 30 seconds more. */
const TIMEOUT_MS = 25_000;

interface Portal {
  origin: string;
  token: string;
}

/** Where designs go, or null when they go nowhere. */
export function portalFor(env: Env): Portal | null {
  const vars = env as Record<string, unknown>;
  const token = setting(vars, 'PORTAL_TOKEN', '');
  if (!token) return null;
  try {
    const { protocol, hostname, origin } = new URL(setting(vars, 'PORTAL_URL', 'https://portal.balustrading.co.nz'));
    // Customers' details go over https, or to a Portal running on the same machine while it is worked on.
    return protocol === 'https:' || hostname === 'localhost' ? { origin, token } : null;
  } catch {
    return null;
  }
}

/** The parts of an enquiry the Portal is told, whether it has just come in or was kept earlier. */
type Sender = Pick<Enquiry, 'name' | 'email' | 'phone' | 'siteAddress' | 'suburb' | 'postcode' | 'fields'>;

/** What the Portal is told. It works the set-out out again itself, held to the spacing the customer was shown. */
export function portalPayload(id: string, from: Sender, document: BarrierDocument, dashboardUrl: string) {
  const { design } = document;
  const spec = computeBarrier(design);
  const set = layout(design);
  const level = set.sides.filter((side) => !side.stair);
  const drop = from.fields.designOffGround;
  /** How far in from the measured line this range stands, as it is drawn. On the side of a deck it is only the plate's say, which is none. */
  const lineInMm = (style: (typeof set)['style']) => (design.fixing === 'side' ? plateInsetMm(style, design) : -lineOffset(style, design));
  return {
    from: 'website',
    job: id,
    id,
    revision: 1,
    reference: id,
    url: dashboardUrl,
    customer: {
      name: from.name ?? '',
      email: from.email ?? '',
      phone: from.phone ?? '',
      address: [from.siteAddress, from.suburb].filter(Boolean).join(', '),
      postcode: from.postcode ?? '',
    },
    notes: from.fields.otherNotes ?? '',
    name: spec.name,
    document,
    figures: {
      mostMm: spec.mostMm,
      // Every side is drawn on the one line, set in as far as the range that needs the most.
      lineInMm: Math.max(...set.styles.map(lineInMm)),
      // Where the sides are in different styles, what each would have on its own, and how wide its posts are.
      ...(isMixed(design) ? { styles: level.map((side, i) => ({ side: i, style: side.style.id, name: side.style.name, postMm: side.style.postMm, mostMm: side.mostMm, lineInMm: lineInMm(side.style) })) } : {}),
      panels: level.map((side) => side.bays.length),
      gates: level.flatMap((side, i) => {
        const pieces = gatePieces(side);
        return pieces ? [{ side: i, leftMm: pieces.left.mm, gateMm: pieces.gateMm, rightMm: pieces.right.mm }] : [];
      }),
    },
    summary: [...spec.summary, ...(drop ? [['Drop to the ground', drop]] : [])],
    setOut: spec.setOut,
    warnings: [
      ...(hasExampleSizes(design) ? ['These are the same as the designer’s example sizes. Check with the customer that they are theirs.'] : []),
      // The Portal says for itself whether the stairs have a run and a price.
      ...spec.warnings.filter((warning) => warning.id !== 'stairs-by-hand').map((warning) => warning.message),
    ],
  };
}

export type PortalOutcome = { ok: true; number: string; url: string } | { ok: false; reason: string };

/** What the office's email can say about a design: its job, why there is none, or that the Portal is still busy. */
export type PortalNews = PortalOutcome | 'waiting';

/** How long the office's email waits for the Portal, which leaves time to send it before the function is stopped. */
const EMAIL_WAIT_MS = 10_000;

/** What came of a design by the time its email has to go. Never throws. */
export async function portalNews(sending: Promise<PortalOutcome>): Promise<PortalNews> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const waiting = new Promise<PortalNews>((resolve) => (timer = setTimeout(() => resolve('waiting'), EMAIL_WAIT_MS)));
  try {
    return await Promise.race([sending, waiting]);
  } catch (err) {
    console.error('Could not send a design to the Portal', String(err));
    return { ok: false, reason: 'The design could not be sent.' };
  } finally {
    clearTimeout(timer);
  }
}

async function post(portal: Portal, body: FormData, signal: AbortSignal): Promise<PortalOutcome & { again?: boolean }> {
  try {
    const response = await fetch(`${portal.origin}/api/designs`, {
      method: 'POST',
      headers: { 'x-design-token': portal.token },
      body,
      // The token goes to this address and is never carried on to another.
      redirect: 'manual',
      signal,
    });
    if (response.ok) {
      const made = (await response.json().catch(() => null)) as { id?: unknown; number?: unknown } | null;
      if (Number.isInteger(made?.id) && typeof made?.number === 'string') return { ok: true, number: made.number, url: `${portal.origin}/app/jobs/${String(made.id)}` };
      return { ok: false, reason: 'The Portal answered with something else.' };
    }
    if (response.status === 401) return { ok: false, reason: 'The Portal did not accept the token.' };
    if (response.status === 400) return { ok: false, reason: 'The Portal could not use the name, email or phone number.' };
    if (response.status === 409) return { ok: false, reason: 'The Portal is still saving it. Try again in a few minutes.' };
    return { ok: false, reason: `The Portal answered ${response.status}.`, again: response.status >= 500 };
  } catch {
    return signal.aborted ? { ok: false, reason: 'The Portal took too long to answer.' } : { ok: false, reason: 'The Portal could not be reached.', again: true };
  }
}

async function send(env: Env, portal: Portal, id: string, from: Sender, document: BarrierDocument, picture: File | null, actor: string | null): Promise<PortalOutcome> {
  let outcome: PortalOutcome;
  try {
    const adminOrigin = setting(env as Record<string, unknown>, 'ADMIN_ORIGIN', 'https://www.balustrading.co.nz');
    const form = new FormData();
    form.set('payload', JSON.stringify(portalPayload(id, from, document, `${adminOrigin}/admin/enquiries?open=${id}`)));
    if (picture) form.append('drawing', picture);
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    const first = await post(portal, form, signal);
    outcome = !first.ok && first.again ? await post(portal, form, signal) : first;
  } catch (err) {
    console.error('Could not work out a design for the Portal', id, String(err));
    outcome = { ok: false, reason: 'The design could not be worked out.' };
  }
  if (!outcome.ok) console.error('Design not sent to the Portal', id, outcome.reason);
  try {
    await env.DB?.prepare('INSERT INTO enquiry_events (enquiry_id, at, actor, kind, detail) VALUES (?1, ?2, ?3, ?4, ?5)')
      .bind(id, new Date().toISOString(), actor, outcome.ok ? 'portal_sent' : 'portal_failed', outcome.ok ? `In the Portal as job ${outcome.number}: ${outcome.url}` : `Not in the Portal. ${outcome.reason}`)
      .run();
  } catch (err) {
    console.error('Could not note the Portal on the enquiry', id, String(err));
  }
  return outcome;
}

/** Send on a design that has just come in, or null when it goes nowhere. The enquiry is already kept, and the customer never waits on this. */
export function sendNewDesign(env: Env, id: string, q: EnquiryInput): Promise<PortalOutcome> | null {
  const portal = portalFor(env);
  if (!portal || !q.design) return null;
  return sendWithPicture(env, portal, id, q, q.design);
}

async function sendWithPicture(env: Env, portal: Portal, id: string, q: EnquiryInput, document: BarrierDocument): Promise<PortalOutcome> {
  const picture = q.photo && !q.photo.tooBig ? new File([base64ToBytes(q.photo.data)], q.photo.name, { type: q.photo.type }) : null;
  return send(env, portal, id, q, document, picture, null);
}

/** Send a kept enquiry's design, for the button on the dashboard. */
export async function sendKeptDesign(env: Env, e: Enquiry, actor: string): Promise<PortalOutcome> {
  const portal = portalFor(env);
  if (!portal) return { ok: false, reason: 'The Portal is not set up on this site.' };
  const store = fileStore(env);
  const kept = await store?.get(`enquiries/${e.id}/design.json`);
  if (!kept) return { ok: false, reason: 'No design was kept with this enquiry.' };
  let document: BarrierDocument;
  try {
    document = upgradeBarrierDocument(await new Response(kept.body).json());
  } catch {
    return { ok: false, reason: 'The design kept with this enquiry could not be read.' };
  }
  const photo: StoredFile | null = (e.photo && (await store?.get(e.photo.key))) || null;
  const picture = e.photo && photo ? new File([await new Response(photo.body).arrayBuffer()], e.photo.filename, { type: e.photo.type }) : null;
  return send(env, portal, e.id, e, document, picture, actor);
}

/** For the dashboard: null when this enquiry has nothing to do with the Portal, and no url until it is there. */
export function portalJob(env: Env, e: Enquiry & { events: EnquiryEvent[] }): { url: string | null } | null {
  if (e.source !== 'online-designer' || !portalFor(env)) return null;
  const sent = e.events.filter((event) => event.kind === 'portal_sent').pop();
  return { url: sent?.detail?.match(/https?:\/\/\S+$/)?.[0] ?? null };
}
