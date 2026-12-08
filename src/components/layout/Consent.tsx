"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { consent } from "@/content/consent";
import { atenda } from "@/content/atenda";
import { gaId, gaInitScript, pixelId, pixelInitScript } from "@/lib/analytics";
import { buildConsentCookie, eventsForHref, parseConsentCookie, type ConsentValue } from "@/lib/attribution";

type Choice = "granted" | "denied";

const STORAGE_KEY = "obs-consent";

type Gtag = (command: string, ...args: unknown[]) => void;
type Fbq = (command: string, ...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Gtag;
    fbq?: Fbq;
  }
}

const TO_VALUE: Record<Choice, ConsentValue> = { granted: "accepted", denied: "rejected" };
const FROM_VALUE: Record<ConsentValue, Choice> = { accepted: "granted", rejected: "denied" };

function writeCookie(choice: Choice) {
  document.cookie = buildConsentCookie(TO_VALUE[choice], location.hostname, location.protocol === "https:");
}

/** The old localStorage value only survives while the cookie cannot be written (cookies blocked). Once the cookie
 *  holds the choice it is dropped, so a stale value can never bring back a consent that expired or that the
 *  visitor changed in the app. */
function syncLegacyChoice(choice: Choice) {
  try {
    if (parseConsentCookie(document.cookie)) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    /* storage blocked */
  }
}

/** The choice is the shared cookie `obs-consent` (site and app read the same one). Visitors from before it
 *  existed only have the old localStorage value: read it once and migrate it into the cookie. */
function readChoice(): Choice | null {
  const shared = parseConsentCookie(document.cookie);
  if (shared) return FROM_VALUE[shared];
  try {
    const legacy = localStorage.getItem(STORAGE_KEY);
    if (legacy === "granted" || legacy === "denied") {
      writeCookie(legacy);
      syncLegacyChoice(legacy);
      return legacy;
    }
  } catch {
    /* storage blocked */
  }
  return null;
}

function writeChoice(choice: Choice) {
  writeCookie(choice);
  syncLegacyChoice(choice);
}

/** Expires the cookies GA4 (`_ga`, `_ga_*`) and the Pixel (`_fbp`) already wrote, on the host and its parent domain. */
function clearTrackerCookies() {
  const parts = location.hostname.split(".");
  const domains = [location.hostname, ...parts.slice(1, -1).map((_, i) => "." + parts.slice(i + 1).join("."))];
  for (const entry of document.cookie.split("; ")) {
    const name = entry.split("=")[0];
    if (!/^(_ga|_fbp)/.test(name)) continue;
    for (const domain of [undefined, ...domains]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

/** Applies a choice to trackers that may already be loaded in this page view. */
function syncLoadedTrackers(choice: Choice) {
  const granted = choice === "granted";
  window.gtag?.("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
  if (gaId) (window as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] = !granted;
  window.fbq?.("consent", granted ? "grant" : "revoke");
  if (!granted) clearTrackerCookies();
}

/** Cookie banner (LGPD) plus the measurement scripts, shared by both pages.
 *  The root layout mounts it only when a GA4 or Meta Pixel ID is configured, and the trackers only load after
 *  the visitor accepts. Any element with `data-consent-open` (see `ConsentReopen`) reopens the banner. */
export function Consent() {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const prevPath = useRef(pathname);

  useEffect(() => {
    const saved = readChoice();
    setChoice(saved);
    setOpen(saved === null);
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-consent-open]")) setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Funnel events on link clicks, only with consent and only for the tools that are configured. Links open in a
  // new tab, so the page stays alive; `beacon` keeps the hit safe even if one opens in the same tab. No personal data.
  useEffect(() => {
    if (choice !== "granted") return;
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!a) return;
      const events = eventsForHref(a.href, atenda.signupUrl);
      if (events.ga && gaId) window.gtag?.("event", events.ga, { transport_type: "beacon" });
      if (events.pixel && pixelId) window.fbq?.("track", events.pixel);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [choice]);

  // The Pixel counts the first load by itself: report client-side navigation (/ <-> /atenda).
  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    if (choice === "granted") window.fbq?.("track", "PageView");
  }, [pathname, choice]);

  // Lets other fixed elements (the mobile floating CTA) sit above the banner.
  useEffect(() => {
    const root = document.documentElement;
    const box = boxRef.current;
    if (!open || !box) return;
    const paint = () => root.style.setProperty("--consent-h", `${box.offsetHeight + 12}px`);
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(box);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--consent-h");
    };
  }, [open]);

  const decide = (next: Choice) => {
    writeChoice(next);
    setChoice(next);
    setOpen(false);
    syncLoadedTrackers(next);
  };

  return (
    <>
      {choice === "granted" && gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {gaInitScript(gaId)}
          </Script>
        </>
      ) : null}
      {choice === "granted" && pixelId ? (
        <Script id="meta-pixel-init" strategy="afterInteractive">
          {pixelInitScript(pixelId)}
        </Script>
      ) : null}

      {open ? (
        <div ref={boxRef} className="consent" role="region" aria-label={consent.ariaLabel}>
          <p className="consent-title">{consent.title}</p>
          <p className="consent-text">
            {consent.text}{" "}
            <Link href={consent.policyHref}>{consent.policyLabel}</Link>.
          </p>
          <div className="consent-actions">
            <button type="button" className="consent-btn consent-yes" onClick={() => decide("granted")}>
              {consent.accept}
            </button>
            <button type="button" className="consent-btn consent-no" onClick={() => decide("denied")}>
              {consent.reject}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
