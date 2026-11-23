/* Sends a sales lead (/demo, /login, /compare/*) to /api/creatives, which saves it
   in the private leads store that /admin and the CRM read (see api/creatives.ts).
   Resolves only on a 2xx. Otherwise it throws an Error whose message can be shown
   to the visitor: the server's own text for a 4xx (bad email, rate limit), or a
   fallback that points to email for a 5xx or a network failure. */

export const LEAD_FALLBACK_ERROR = "Something went wrong. Email sales@beta-ads.no instead.";

export type LeadSource = "demo" | "request-access" | `compare-${string}`;

export async function submitLead(lead: { source: LeadSource } & Record<string, string | undefined>): Promise<void> {
  let res: Response;
  try {
    res = await fetch("/api/creatives", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...lead, referrer: document.referrer }),
    });
  } catch {
    throw new Error(LEAD_FALLBACK_ERROR);
  }
  if (res.ok) return;
  const data = (await res.json().catch(() => null)) as { error?: unknown } | null;
  const serverText = typeof data?.error === "string" ? data.error : "";
  throw new Error(res.status < 500 && serverText ? serverText : LEAD_FALLBACK_ERROR);
}
