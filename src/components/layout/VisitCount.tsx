"use client";

import { Analytics } from "@vercel/analytics/next";
import { pathOnly } from "@/lib/visitCount";

/** Counts visits without cookies and without the consent banner (it sets no cookie and identifies nobody).
 *  Client component because `beforeSend` is a function and cannot cross from the server layout. */
export function VisitCount() {
  return <Analytics beforeSend={pathOnly} />;
}
