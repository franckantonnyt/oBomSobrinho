"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { consent } from "@/content/consent";
import { gaId, gaInitScript, measurementEnabled, pixelId, pixelInitScript } from "@/lib/analytics";

type Choice = "granted" | "denied";

const STORAGE_KEY = "obs-consent";
const OPEN_EVENT = "obs:consent-open";

type Gtag = (command: "consent", action: "update", state: Record<string, string>) => void;
type Fbq = (command: string, ...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Gtag;
    fbq?: Fbq;
  }
}

function readChoice(): Choice | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

function writeChoice(choice: Choice) {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    /* private mode: the choice just lasts for this page view */
  }
}

/** Applies a choice to trackers that may already be loaded in this page view. */
function syncLoadedTrackers(choice: Choice) {
  const granted = choice === "granted";
  window.gtag?.("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
  if (gaId) (window as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] = !granted;
  window.fbq?.("consent", granted ? "grant" : "revoke");
}

/** Cookie banner (LGPD) plus the measurement scripts, shared by both pages.
 *  Nothing renders and nothing loads unless a GA4 or Meta Pixel ID is configured, and the trackers
 *  only load after the visitor accepts. */
export function Consent() {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [ready, setReady] = useState(false);
  const [reopened, setReopened] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const firstPath = useRef<string | null>(null);

  useEffect(() => {
    if (!measurementEnabled) return;
    setChoice(readChoice());
    setReady(true);
    const open = () => setReopened(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  // The Pixel only counts the first load by itself: report client-side navigation (/ <-> /atenda).
  useEffect(() => {
    if (firstPath.current === null) {
      firstPath.current = pathname;
      return;
    }
    if (choice === "granted" && firstPath.current !== pathname) {
      firstPath.current = pathname;
      window.fbq?.("track", "PageView");
    }
  }, [pathname, choice]);

  const visible = ready && (choice === null || reopened);

  // Lets other fixed elements (the mobile floating CTA) sit above the banner.
  useEffect(() => {
    const root = document.documentElement;
    const box = boxRef.current;
    if (!visible || !box) {
      root.style.removeProperty("--consent-h");
      return;
    }
    const paint = () => root.style.setProperty("--consent-h", `${box.offsetHeight + 12}px`);
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(box);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--consent-h");
    };
  }, [visible]);

  const decide = useCallback((next: Choice) => {
    writeChoice(next);
    setChoice(next);
    setReopened(false);
    syncLoadedTrackers(next);
  }, []);

  if (!measurementEnabled) return null;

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

      {visible ? (
        <div ref={boxRef} className="consent" role="region" aria-label={consent.ariaLabel}>
          <p className="consent-title">{consent.title}</p>
          <p className="consent-text">{consent.text}</p>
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

/** Footer item that reopens the banner. Renders nothing when measurement is off. */
export function ConsentReopen() {
  if (!measurementEnabled) return null;
  return (
    <li>
      <button type="button" className="consent-reopen" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
        {consent.reopen}
      </button>
    </li>
  );
}
