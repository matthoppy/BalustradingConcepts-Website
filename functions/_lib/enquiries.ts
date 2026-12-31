/**
 * Quote enquiries: what the website forms send, how they are kept for the
 * dashboard, and the emails that go out. Used by the quote form function
 * (functions/api/submit-contact-form.ts) and the admin API.
 */

import { hasExampleSizes, PROJECT_NAMES, summaryRows, toQuery, upgradeBarrierDocument, type BarrierDocument } from '../../src/barriers';
import { isClosed, replyTime } from '../../src/content/holidayNotice';
import type { D1Database, Env } from './bindings';
import { fileStore } from './files';
import type { PortalNews } from './portal';
import { base64ToBytes, esc, parseJson } from './util';

export const ENQUIRY_STATUSES = ['new', 'contacted', 'survey', 'quoted', 'won', 'lost', 'closed'] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_KINDS = ['balustrade', 'heatpump', 'fencing', 'handrail'] as const;
export type EnquiryKind = (typeof ENQUIRY_KINDS)[number];

/** Unknown or missing kinds are balustrade enquiries, as they were before kinds existed. */
export function asKind(v: unknown): EnquiryKind {
  return (ENQUIRY_KINDS as readonly unknown[]).includes(v) ? (v as EnquiryKind) : 'balustrade';
}

/** 5MB, matching what the forms allow before uploading. */
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_FIELD_LENGTH = 2000;
const MAX_FIELDS = 40;

/** The extra form fields, in the order they read best, with their labels. */
export const FIELD_LABELS: Record<string, string> = {
  companyName: 'Company',
  siteAddress: 'Site address',
  siteSuburb: 'Suburb',
  sitePostcode: 'Postcode',
  buildingType: 'Building type',
  location: 'Location',
  protectingFall: 'Protecting a fall',
  balustradeHeight: 'Balustrade height',
  totalLinealMetres: 'Lineal metres',
  requiredDate: 'Needed by',
  style: 'Cover style',
  colour: 'Powdercoat colour',
  requirement: 'Requirement',
  quantity: 'Quantity',
  unitWidth: 'Unit width (mm)',
  unitDepth: 'Unit depth (mm)',
  unitHeight: 'Unit height (mm)',
  knownSize: 'Cover size',
  fenceRange: 'Fence style',
  fenceUse: 'Fence use',
  fenceHeight: 'Fence height (mm)',
  gates: 'Gates',
  estimate: 'Estimator',
  handrailType: 'Handrail',
  handrailRail: 'Rail',
  handrailMeasured: 'Measured',
  handrailShape: 'Rail shape',
  handrailLanding: 'At the landing',
  handrailSite: 'Where the stairs are',
  handrailLength: 'Rail length',
  handrailPitch: 'Pitch',
  handrailSupports: 'Supports',
  handrailEnds: 'Ends',
  handrailColour: 'Colour',
  handrailHeight: 'Height',
  handrailFitting: 'Fitting',
  handrailChecks: 'Check first',
  handrailParts: 'Parts',
  handrailPrice: 'Price shown',
  designFor: 'Designed online',
  designStyle: 'Style',
  designStairs: 'Stairs',
  designHeight: 'Height',
  designColour: 'Colour or finish',
  designGlass: 'Glass',
  designFixing: 'Fixed to',
  designRest: 'Rest of the pool closed off by',
  designOffGround: 'Drop to the ground',
  designSizes: 'Sizes',
  designSetOut: 'Set out (guide only)',
  designChecks: 'Sort out first',
  designLink: 'Open the design',
  otherNotes: 'Notes',
};

export interface EnquiryPhotoInput {
  name: string;
  type: string;
  data: string;
  tooBig?: boolean;
}

export interface EnquiryInput {
  kind: EnquiryKind;
  source: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  siteAddress: string;
  suburb: string;
  postcode: string;
  fields: Record<string, string>;
  message: string;
  captchaToken: string;
  photo: EnquiryPhotoInput | null;
  /** The whole design from the online designer, checked. */
  design: BarrierDocument | null;
  /** The designer's picture for the customer's own email, a JPEG as base64. */
  customerPicture: string | null;
}

export interface EnquiryPhoto {
  filename: string;
  key: string;
  bytes: number;
  type: string;
}

export interface Enquiry {
  id: string;
  createdAt: string;
  updatedAt: string | null;
  kind: EnquiryKind;
  source: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  siteAddress: string | null;
  suburb: string | null;
  postcode: string | null;
  fields: Record<string, string>;
  message: string | null;
  photo: EnquiryPhoto | null;
  status: EnquiryStatus;
  notes: string | null;
  emailed: boolean;
}

export interface EnquiryEvent {
  id: number;
  at: string;
  actor: string | null;
  kind: string;
  detail: string | null;
}

/** A readable enquiry number, BC-YYYYMMDD-XXXX, as the dashboard and the email show it. */
export function newEnquiryId(now = new Date()): string {
  const day = now.toISOString().slice(0, 10).replace(/-/g, '');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  let tail = '';
  for (const b of bytes) tail += alphabet[b % alphabet.length];
  return `BC-${day}-${tail}`;
}

/** Enough for that picture several times over, and small enough for any inbox. */
const MAX_PICTURE_LENGTH = 1024 * 1024;

/** The picture for the customer's email, or null for anything that isn't a small JPEG. */
const readPicture = (raw: unknown): string | null => (typeof raw === 'string' && raw.length <= MAX_PICTURE_LENGTH && /^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(raw) ? raw : null);

/** A design is extra: one that can't be read is left out and the enquiry still goes through. */
function readDesign(raw: unknown): BarrierDocument | null {
  if (!raw) return null;
  try {
    return upgradeBarrierDocument(raw);
  } catch (err) {
    console.error('Could not read the design sent with an enquiry', String(err));
    return null;
  }
}

/**
 * The fields the forms send, tidied. The forms send the contact details and
 * a plain-text `message` (as they always have), plus `kind`, `source` and a
 * `fields` object with everything else by name, which is what the dashboard
 * shows field by field.
 */
export function readEnquiry(body: unknown): EnquiryInput {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const text = (v: unknown, max = MAX_FIELD_LENGTH) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const fields: Record<string, string> = {};
  const raw = b.fields && typeof b.fields === 'object' ? (b.fields as Record<string, unknown>) : {};
  for (const [k, v] of Object.entries(raw).slice(0, MAX_FIELDS)) {
    const key = k.replace(/[^\w]/g, '').slice(0, 40);
    const value = text(v);
    if (key && value) fields[key] = value;
  }
  const p = b.photo && typeof b.photo === 'object' ? (b.photo as Record<string, unknown>) : null;
  const photo: EnquiryPhotoInput | null =
    p && typeof p.content === 'string' && p.content
      ? { name: text(p.filename, 120) || 'photo', type: text(p.type, 80) || 'application/octet-stream', data: p.content }
      : null;
  if (photo && Math.ceil((photo.data.length * 3) / 4) > MAX_PHOTO_BYTES) photo.tooBig = true;
  const kind = asKind(b.kind);
  return {
    kind,
    source: text(b.source, 40) || (kind === 'heatpump' ? 'heatpump-form' : kind === 'fencing' ? 'fencing-form' : kind === 'handrail' ? 'handrail-designer' : 'quote-form'),
    name: text(b.name, 200),
    email: text(b.email, 200),
    phone: text(b.phone, 60),
    company: fields.companyName || '',
    siteAddress: fields.siteAddress || '',
    suburb: fields.siteSuburb || '',
    postcode: fields.sitePostcode || '',
    fields,
    message: text(b.message, 8000),
    captchaToken: text(b.captchaToken, 4000),
    photo,
    design: readDesign(b.design),
    customerPicture: readPicture(b.customerPicture),
  };
}

function enquiryRow(r: Record<string, unknown>): Enquiry {
  return {
    id: String(r.id),
    createdAt: String(r.created_at),
    updatedAt: (r.updated_at as string) || null,
    kind: asKind(r.kind),
    source: (r.source as string) || null,
    name: (r.name as string) || null,
    email: (r.email as string) || null,
    phone: (r.phone as string) || null,
    company: (r.company as string) || null,
    siteAddress: (r.site_address as string) || null,
    suburb: (r.suburb as string) || null,
    postcode: (r.postcode as string) || null,
    fields: parseJson<Record<string, string>>(r.fields_json as string, {}),
    message: (r.message as string) || null,
    photo: parseJson<EnquiryPhoto | null>(r.photo_json as string, null),
    status: (ENQUIRY_STATUSES as readonly string[]).includes(String(r.status)) ? (r.status as EnquiryStatus) : 'new',
    notes: (r.notes as string) || null,
    emailed: !!r.emailed,
  };
}

/** Keep the enquiry for the dashboard. Never throws; null when there is no database. */
export async function persistEnquiry(env: Env, q: EnquiryInput): Promise<string | null> {
  if (!env.DB) return null;
  const id = newEnquiryId();
  const now = new Date().toISOString();
  try {
    let photoRecord: EnquiryPhoto | null = null;
    const store = fileStore(env);
    if (q.photo && !q.photo.tooBig && store) {
      const safeName = q.photo.name.replace(/[^\w.-]+/g, '_').slice(0, 80) || 'photo';
      const key = `enquiries/${id}/${safeName}`;
      const bytes = base64ToBytes(q.photo.data);
      await store.put(key, bytes, q.photo.type);
      photoRecord = { filename: safeName, key, bytes: bytes.length, type: q.photo.type };
    }
    if (q.design && store) await store.put(`enquiries/${id}/design.json`, new TextEncoder().encode(JSON.stringify(q.design)), 'application/json');
    await env.DB.prepare(
      `INSERT INTO enquiries (id, created_at, kind, source, name, email, phone, company, site_address, suburb, postcode, fields_json, message, photo_json, status, emailed)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, 'new', 0)`
    )
      .bind(
        id,
        now,
        q.kind,
        q.source,
        q.name || null,
        q.email || null,
        q.phone || null,
        q.company || null,
        q.siteAddress || null,
        q.suburb || null,
        q.postcode || null,
        JSON.stringify(q.fields),
        q.message || null,
        photoRecord ? JSON.stringify(photoRecord) : null
      )
      .run();
    await env.DB.prepare("INSERT INTO enquiry_events (enquiry_id, at, actor, kind, detail) VALUES (?1, ?2, 'customer', 'received', ?3)")
      .bind(id, now, `Sent from the website (${q.source})`)
      .run();
    return id;
  } catch (err) {
    console.error('Could not keep the enquiry for the dashboard', String(err));
    return null;
  }
}

export async function markEmailed(env: Env, id: string): Promise<void> {
  if (!env.DB) return;
  try {
    await env.DB.prepare('UPDATE enquiries SET emailed = 1 WHERE id = ?1').bind(id).run();
  } catch (err) {
    console.error('Could not mark the enquiry as emailed', String(err));
  }
}

export interface EnquiriesList {
  enquiries: Enquiry[];
  counts: Partial<Record<EnquiryStatus, number>>;
  kinds: Partial<Record<EnquiryKind, number>>;
}

export async function listEnquiries(db: D1Database, url: URL): Promise<EnquiriesList> {
  const status = url.searchParams.get('status');
  const kind = url.searchParams.get('kind');
  const q = (url.searchParams.get('q') || '').trim();
  const limit = Math.min(500, Math.max(1, Number(url.searchParams.get('limit')) || 100));
  const where: string[] = [];
  const binds: unknown[] = [];
  if (status && (ENQUIRY_STATUSES as readonly string[]).includes(status)) {
    where.push(`status = ?${binds.length + 1}`);
    binds.push(status);
  }
  if (kind && (ENQUIRY_KINDS as readonly string[]).includes(kind)) {
    where.push(`kind = ?${binds.length + 1}`);
    binds.push(kind);
  }
  if (q) {
    const like = `%${q}%`;
    const n = binds.length;
    where.push(
      `(id LIKE ?${n + 1} OR name LIKE ?${n + 2} OR email LIKE ?${n + 3} OR phone LIKE ?${n + 4} OR company LIKE ?${n + 5} OR site_address LIKE ?${n + 6} OR suburb LIKE ?${n + 7} OR message LIKE ?${n + 8})`
    );
    binds.push(like, like, like, like, like, like, like, like);
  }
  const sql = `SELECT * FROM enquiries${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC LIMIT ${limit}`;
  const rows = (await db.prepare(sql).bind(...binds).all()).results || [];
  const counts = (await db.prepare('SELECT status, COUNT(*) AS n FROM enquiries GROUP BY status').all<{ status: string; n: number }>()).results || [];
  const kinds = (await db.prepare('SELECT kind, COUNT(*) AS n FROM enquiries GROUP BY kind').all<{ kind: string; n: number }>()).results || [];
  return {
    enquiries: rows.map(enquiryRow),
    counts: Object.fromEntries(counts.map((c) => [c.status, c.n])),
    kinds: Object.fromEntries(kinds.map((c) => [c.kind, c.n])),
  };
}

export async function getEnquiry(db: D1Database, id: string): Promise<(Enquiry & { events: EnquiryEvent[] }) | null> {
  const row = await db.prepare('SELECT * FROM enquiries WHERE id = ?1').bind(id).first();
  if (!row) return null;
  const events = (await db.prepare('SELECT id, at, actor, kind, detail FROM enquiry_events WHERE enquiry_id = ?1 ORDER BY at ASC, id ASC').bind(id).all<EnquiryEvent>()).results || [];
  return { ...enquiryRow(row), events };
}

export async function patchEnquiry(db: D1Database, id: string, body: { status?: unknown; notes?: unknown }, actor: string) {
  const current = await db.prepare('SELECT status, notes FROM enquiries WHERE id = ?1').bind(id).first<{ status: string; notes: string | null }>();
  if (!current) return null;
  const now = new Date().toISOString();
  const sets: string[] = [];
  const binds: unknown[] = [];
  if (typeof body.status === 'string' && (ENQUIRY_STATUSES as readonly string[]).includes(body.status) && body.status !== current.status) {
    sets.push(`status = ?${binds.length + 1}`);
    binds.push(body.status);
    await db.prepare("INSERT INTO enquiry_events (enquiry_id, at, actor, kind, detail) VALUES (?1, ?2, ?3, 'status', ?4)")
      .bind(id, now, actor, `${current.status} → ${body.status}`)
      .run();
  }
  if (typeof body.notes === 'string' && body.notes !== (current.notes || '')) {
    sets.push(`notes = ?${binds.length + 1}`);
    binds.push(body.notes.slice(0, 8000));
    await db.prepare("INSERT INTO enquiry_events (enquiry_id, at, actor, kind, detail) VALUES (?1, ?2, ?3, 'note', ?4)")
      .bind(id, now, actor, body.notes.slice(0, 2000))
      .run();
  }
  if (sets.length) {
    sets.push(`updated_at = ?${binds.length + 1}`);
    binds.push(now);
    await db.prepare(`UPDATE enquiries SET ${sets.join(', ')} WHERE id = ?${binds.length + 1}`).bind(...binds, id).run();
  }
  return getEnquiry(db, id);
}

// ── Emails ───────────────────────────────────────────────────────────────────

const KIND_TITLE: Record<EnquiryKind, string> = { balustrade: 'quote request', heatpump: 'heat pump cover enquiry', fencing: 'fencing enquiry', handrail: 'handrail order' };

export function businessSubject(q: EnquiryInput, id: string | null, portal: PortalNews | null = null): string {
  const number = id ? ` (${id})` : '';
  if (portal && portal !== 'waiting' && portal.ok) return `New job ${portal.number} in the Portal: online design from ${q.name}${number}`;
  const subject =
    q.kind === 'heatpump'
      ? `Heat pump cover enquiry from ${q.name}`
      : q.kind === 'fencing'
        ? `Fencing enquiry from ${q.name}`
        : q.kind === 'handrail'
          ? `Handrail order from ${q.name}`
          : `New Quote Request from ${q.name}`;
  return `${subject}${portal && portal !== 'waiting' ? ', not in the Portal yet' : ''}${number}`;
}

/** Where an online design got to: its job in the Portal, or what to do when there is none. */
function portalHtml(portal: PortalNews): string {
  const box = (colour: string, inside: string) => `<div style="margin:0 0 16px;padding:14px 16px;border-left:4px solid ${colour};background:#f5f7fa;font-size:15px;line-height:1.5;">${inside}</div>`;
  if (portal === 'waiting') return box('#d97706', 'The Portal was still making the job when this email went. Open the enquiry in the dashboard to see the job, or to send the design again.');
  if (!portal.ok) return box('#d97706', `<strong>This design is not in the Portal yet.</strong> ${esc(portal.reason)}<br>To try again, open the enquiry in the dashboard and press Send to the Portal.`);
  return box(
    '#1d4ed8',
    `This design is in the Portal as job <strong>${esc(portal.number)}</strong>.<br><a href="${esc(portal.url)}" style="display:inline-block;margin-top:10px;padding:10px 18px;background:#1d4ed8;color:#ffffff;text-decoration:none;border-radius:4px;font-weight:bold;">Open the job</a>`
  );
}

export function businessHtml(q: EnquiryInput, id: string | null, dashboardUrl: string | null, portal: PortalNews | null = null): string {
  const rows: [string, string][] = [
    ['Name', q.name],
    ['Phone', q.phone],
    ['Email', q.email],
  ];
  for (const [key, label] of Object.entries(FIELD_LABELS)) if (q.fields[key] && key !== 'otherNotes') rows.push([label, q.fields[key]]);
  for (const [key, value] of Object.entries(q.fields)) if (!(key in FIELD_LABELS)) rows.push([key, value]);
  const tr = ([k, v]: [string, string]) =>
    `<tr><td style="padding:6px 8px;vertical-align:top;white-space:nowrap;"><strong>${esc(k)}</strong></td><td style="padding:6px 8px;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;">${esc(v)}</td></tr>`;
  return `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#333;">
      <h2 style="margin:0 0 4px;">New ${esc(KIND_TITLE[q.kind])}</h2>
      <p style="margin:0 0 16px;color:#666;">From the website.${id ? ` Enquiry <strong>${esc(id)}</strong>` : ''}${
        id && dashboardUrl ? ` — <a href="${esc(dashboardUrl)}">open it in the dashboard</a>` : ''
      }</p>
      ${portal ? portalHtml(portal) : ''}
      <table style="border-collapse:collapse;width:100%;font-size:14px;">${rows.map(tr).join('')}</table>
      ${q.fields.otherNotes ? `<h3 style="margin:20px 0 6px;">Notes</h3><p style="font-size:14px;white-space:pre-wrap;">${esc(q.fields.otherNotes)}</p>` : ''}
      ${
        q.photo
          ? `<p style="font-size:13px;color:#666;">${q.photo.tooBig ? 'A photo was sent but was over 5MB and was not kept.' : `Photo attached: ${esc(q.photo.name)}`}</p>`
          : ''
      }
      <hr style="border:0;border-top:1px solid #ddd;margin:20px 0;">
      <p style="color:#666;font-size:12px;">Sent from the form at balustrading.co.nz. Reply to this email to reply to the customer.</p>
    </div>`;
}

/** What the customer sent, as their email names it. */
const sentWhat = (q: EnquiryInput): string => (q.design ? `${PROJECT_NAMES[q.design.design.project].toLowerCase()} design` : KIND_TITLE[q.kind]);

export const customerSubject = (q: EnquiryInput, id: string | null): string => `We have your ${sentWhat(q)}${id ? ` (${id})` : ''}`;

/** What the picture in the customer's email goes by. */
export const PICTURE_ID = 'your-design';

/**
 * The customer's design as they drew it. The words and the link come from the
 * design itself, not from the form's text, so nobody can use the form to email
 * someone else a message or a link of their own.
 */
function designHtml(document: BarrierDocument, picture: boolean, siteOrigin: string): string {
  const { design } = document;
  const link = `${siteOrigin}/designer?design=${encodeURIComponent(toQuery(design))}`;
  const rows = summaryRows(design)
    .map(([label, value]) => (label === 'The rest' && !design.rest ? ['The rest', 'You weren’t sure yet. A pool needs a barrier all the way round, so we’ll work that out with you'] : [label, value]))
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px 8px 0;border-top:1px solid #e5e7eb;vertical-align:top;width:80px;color:#666;">${esc(label)}</td><td style="padding:8px 0;border-top:1px solid #e5e7eb;vertical-align:top;font-weight:bold;">${esc(value)}</td></tr>`
    )
    .join('');
  return `
        ${picture ? `<p style="margin:24px 0;"><img src="cid:${PICTURE_ID}" alt="Your ${esc(PROJECT_NAMES[design.project].toLowerCase())}" width="544" style="display:block;width:100%;max-width:544px;height:auto;border:0;"></p>` : ''}
        <h2 style="margin:24px 0 8px;font-size:18px;">Your design</h2>
        ${hasExampleSizes(design) ? '<p>The lengths are still our example sizes. Reply with yours if you have them. We’ll still measure on site.</p>' : ''}
        <table style="border-collapse:collapse;width:100%;font-size:15px;line-height:1.4;">${rows}</table>
        <p style="margin:20px 0;"><a href="${esc(link)}" style="display:inline-block;padding:12px 20px;background:#1d4ed8;color:#ffffff;text-decoration:none;border-radius:4px;font-weight:bold;">Open your design</a></p>
        <p style="color:#555;">It’s a guide for now. We measure on site before anything is made.</p>`;
}

export function customerHtml(q: EnquiryInput, id: string | null, businessEmail: string, siteOrigin: string): string {
  const first = q.name.split(' ')[0] || q.name;
  const next = q.design ? 'talk it through, arrange a site measure and work out your price' : `talk it through${q.kind !== 'heatpump' ? ' and arrange a site measure if needed' : ''}`;
  const email = `<a href="mailto:${esc(businessEmail)}" style="color:#1d4ed8;">${esc(businessEmail)}</a>`;
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333;">
      <div style="background:#1d4ed8;color:white;padding:28px;text-align:center;">
        <h1 style="margin:0;font-size:22px;">Thanks, ${esc(first)} — we have your ${esc(sentWhat(q))}</h1>
      </div>
      <div style="padding:28px;">
        <p>We'll be in touch ${replyTime()} to ${next}.</p>
        ${q.siteAddress ? `<p style="color:#555;">Site: ${esc([q.siteAddress, q.suburb, q.postcode].filter(Boolean).join(', '))}</p>` : ''}${q.design ? designHtml(q.design, !!q.customerPicture, siteOrigin) : ''}
        <p>${isClosed() ? `Need us sooner? Email ${email}. We still answer emails over the break.` : `Need us sooner? Call <a href="tel:+6498288858" style="color:#1d4ed8;">09 828 8858</a> or email ${email}.`}</p>${
          id ? `\n        <p style="color:#555;">Your reference is ${esc(id)}.</p>` : ''
        }
        <p style="margin-top:28px;">Balustrading Concepts NZ<br><span style="color:#777;">661a Rosebank Road, Avondale, Auckland</span></p>
      </div>
    </div>`;
}
