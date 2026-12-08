import { WHATSAPP_HOST } from "@/lib/whatsapp";

/** Pure helpers for the site -> app funnel: forwarding of ad parameters, link events and the shared consent
 *  cookie. No DOM access here, so everything is unit-testable (see attribution.test.ts). */

const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "fbclid",
] as const;

export type Attribution = Partial<Record<(typeof ATTRIBUTION_KEYS)[number], string>>;

/** The whitelisted, non-empty parameters of a query string. */
export function pickAttribution(search: string): Attribution {
  const params = new URLSearchParams(search);
  const out: Attribution = {};
  for (const key of ATTRIBUTION_KEYS) {
    const v = params.get(key)?.trim();
    if (v) out[key] = v;
  }
  return out;
}

/** Current URL wins; otherwise the first landing of the session (kept by the caller in sessionStorage). */
export function resolveAttribution(search: string, firstLanding: Attribution | null): Attribution {
  const current = pickAttribution(search);
  return Object.keys(current).length > 0 ? current : (firstLanding ?? {});
}

function sameTarget(a: URL, b: URL): boolean {
  return a.origin === b.origin && a.pathname.replace(/\/$/, "") === b.pathname.replace(/\/$/, "");
}

function parse(href: string): URL | null {
  try {
    return new URL(href);
  } catch {
    return null;
  }
}

/** `href` parsed, when it points to the app signup (`signupUrl`), whatever its query string; else null. */
function parseSignupHref(href: string, signupUrl: string): URL | null {
  const a = parse(href);
  const b = parse(signupUrl);
  return a && b && sameTarget(a, b) ? a : null;
}

function isWhatsAppHref(href: string): boolean {
  return parse(href)?.hostname === WHATSAPP_HOST;
}

/** Adds the absent parameters to the signup link. Existing params of the link are kept and never overwritten;
 *  absent ones are not invented. Any other link comes back unchanged. */
export function decorateSignupHref(href: string, signupUrl: string, attribution: Attribution): string {
  const url = parseSignupHref(href, signupUrl);
  if (!url) return href;
  let changed = false;
  for (const key of ATTRIBUTION_KEYS) {
    const v = attribution[key];
    if (v && !url.searchParams.has(key)) {
      url.searchParams.set(key, v);
      changed = true;
    }
  }
  return changed ? url.toString() : href;
}

type LinkEvents = { ga?: "clique_testar_gratis"; pixel?: "Lead" | "Contact" };

/** What a click on `href` reports. `clique_whatsapp` is deliberately absent: GA4 derives it by itself. */
export function eventsForHref(href: string, signupUrl: string): LinkEvents {
  if (parseSignupHref(href, signupUrl)) return { ga: "clique_testar_gratis", pixel: "Lead" };
  if (isWhatsAppHref(href)) return { pixel: "Contact" };
  return {};
}

/* Shared consent cookie (contract with the app): `obs-consent=accepted|rejected`. */

const CONSENT_COOKIE = "obs-consent";
export type ConsentValue = "accepted" | "rejected";
const ROOT_DOMAIN = "obomsobrinho.com.br";
const MAX_AGE = 180 * 24 * 60 * 60;

export function buildConsentCookie(value: ConsentValue, hostname: string, https: boolean): string {
  const parts = [`${CONSENT_COOKIE}=${value}`, "Path=/", `Max-Age=${MAX_AGE}`, "SameSite=Lax"];
  if (hostname === ROOT_DOMAIN || hostname.endsWith(`.${ROOT_DOMAIN}`)) parts.push(`Domain=.${ROOT_DOMAIN}`);
  if (https) parts.push("Secure");
  return parts.join("; ");
}

export function parseConsentCookie(cookieHeader: string): ConsentValue | null {
  for (const entry of cookieHeader.split(";")) {
    const [name, ...rest] = entry.trim().split("=");
    if (name !== CONSENT_COOKIE) continue;
    const v = rest.join("=");
    return v === "accepted" || v === "rejected" ? v : null;
  }
  return null;
}
