/** Cookieless visit counting (Vercel Web Analytics). Sends only the path: no query string, no hash.
 *  Used as `beforeSend`, so it keeps every other field of the event as it is. */
export function pathOnly<T extends { url: string }>(event: T): T {
  const cut = event.url.search(/[?#]/);
  return cut === -1 ? event : { ...event, url: event.url.slice(0, cut) };
}
