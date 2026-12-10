import { json, readManifest, saveLead, issueToken, tokenEmail, readApprovals } from "./_lib/creatives.js";
import { ADMIN_EMAIL } from "./_lib/admin.js";
import { FREE_IDS, libraryOrder } from "../src/data/creatives.js";

/* Creative library for /creative-library.
   GET               -> the FREE_IDS creatives (marked
                        free, with video), and only industry + type for the rest,
                        so nothing of a locked creative can be seen before signing up.
   GET  (x-creative-token header) -> requested: the token is valid (signed up);
                        unlocked: its email is approved, then every creative with video.
                        Andreas approves each request by hand in the admin, so a
                        competitor signing up does not get to see the library.
   POST {name, email, company, website, source} -> stores the lead in the private Blob store
                                           and returns a token. It opens sponsorship-checker
                                           searches right away, and the library once approved.
   The site's sales forms post here too (source "demo" from /demo, "request-access"
   from /login, "compare-<slug>" from /compare/*), with a message and a few form
   fields. Andreas sees every lead in /admin and the CRM's daily sync; with
   RESEND_API_KEY and LEAD_NOTIFY_FROM set, every lead is also emailed to him.
   website is a honeypot: bots fill it, people never see it. */

const PER_IP_HOUR = 10;
const hits = new Map<string, number[]>();
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const COMPARE = /^compare-[a-z0-9-]{1,50}$/;
/** Sales forms: a person asking to be contacted, not a library or checker sign-up. */
const isSalesLead = (source: string) => source === "demo" || source === "request-access" || COMPARE.test(source);
/** Structured answers the sales forms send besides the message. */
const DETAIL_KEYS = ["role", "wants", "dsp", "markets", "type", "budget"] as const;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function GET(request: Request) {
  const email = tokenEmail(request.headers.get("x-creative-token"));
  const unlocked = email !== null && (await readApprovals()).includes(email);
  const all = libraryOrder(await readManifest());
  const picked = FREE_IDS.map((id) => all.find((c) => c.id === id)).filter((c) => c !== undefined);
  const free = [...picked, ...all.filter((c) => !picked.includes(c))].slice(0, FREE_IDS.length);
  const items = [...free.map((c) => ({ ...c, free: true })), ...all.filter((c) => !free.includes(c))];
  if (unlocked) return json({ unlocked, requested: true, items, locked: [] });
  return json({
    unlocked,
    requested: email !== null,
    items: items.filter((c) => c.free),
    locked: items.filter((c) => !c.free).map(({ industry, kind }) => ({ industry, kind })),
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const source = str(body.source, 60) || "creative-library";
  const sales = isSalesLead(source);
  const email = str(body.email, 200).toLowerCase();
  const name = str(body.name, 120);
  const company = str(body.company, 120);
  const message = sales ? str(body.message, 2000) : "";
  // The compare form asks only for a work email; every other form asks for a name.
  if (!name && !COMPARE.test(source)) return json({ error: "Enter your name." }, 400);
  if (!EMAIL.test(email)) return json({ error: "Enter a valid work email." }, 400);
  // Company is optional on /demo and /compare, required everywhere else.
  if (!company && source !== "demo" && !COMPARE.test(source)) return json({ error: "Enter your company." }, 400);
  if (source === "demo" && message.length < 10) return json({ error: "Tell us a little more in the message." }, 400);
  // Honeypot: answer like a success so the bot learns nothing, but store nothing.
  if (typeof body.website === "string" && body.website.trim()) return json({ token: "" });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3_600_000);
  if (recent.length >= PER_IP_HOUR) return json({ error: "Too many requests. Try again in an hour." }, 429);
  hits.set(ip, [...recent, now]);

  const details: Record<string, string> = {};
  if (sales) for (const k of DETAIL_KEYS) { const v = str(body[k], 200); if (v) details[k] = v; }
  const lead = {
    name,
    email,
    company,
    source,
    ...(message ? { message } : {}),
    ...details,
    country: request.headers.get("x-vercel-ip-country") || "",
    referrer: str(body.referrer, 300),
    userAgent: (request.headers.get("user-agent") || "").slice(0, 300),
  };
  try {
    await saveLead(lead);
  } catch (err) {
    console.error("[creatives] saveLead failed", err);
    return json({ error: "We could not save your details. Email sales@beta-ads.no instead." }, 500);
  }
  await notifyLead(lead);
  // The lead is saved; a token problem must not turn that into an error for the visitor.
  let token = "";
  try { token = issueToken(email); } catch (err) { console.error("[creatives] issueToken failed", err); }
  return json({ token });
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]!);

/** Emails every new lead to Andreas through Resend, library and checker sign-ups included. Best effort: the lead is already
    saved, so a missing key or a Resend error is only logged. */
async function notifyLead(lead: Record<string, string>) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.LEAD_NOTIFY_FROM;
  if (!key || !from) return;
  const rows = Object.entries(lead)
    .filter(([k, v]) => v && k !== "userAgent")
    .map(([k, v]) => `<tr><td style="padding:2px 12px 2px 0;color:#666;vertical-align:top">${esc(k)}</td><td style="white-space:pre-line">${esc(v)}</td></tr>`)
    .join("");
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from,
        to: [process.env.LEAD_NOTIFY_TO || ADMIN_EMAIL],
        reply_to: lead.email,
        subject: `New ${lead.source} lead: ${lead.name || lead.email}${lead.company ? ` (${lead.company})` : ""}`,
        html: `<table style="font:14px sans-serif">${rows}</table><p style="font:13px sans-serif;color:#666">From beta-ads.no. Also in /admin under Leads.</p>`,
      }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!r.ok) console.error("[creatives] lead email failed", r.status, (await r.text()).slice(0, 300));
  } catch (err) {
    console.error("[creatives] lead email failed", err);
  }
}
