/** Measurement IDs from the environment. A malformed or empty value counts as "not set", so nothing loads
 *  and the cookie banner stays hidden. Both are public by design (they ship to the browser anyway). */
const GA_PATTERN = /^G-[A-Z0-9]{6,}$/;
const PIXEL_PATTERN = /^\d{8,20}$/;

function pick(value: string | undefined, pattern: RegExp): string | null {
  const v = value?.trim();
  return v && pattern.test(v) ? v : null;
}

export const gaId = pick(process.env.NEXT_PUBLIC_GA_ID, GA_PATTERN);
export const pixelId = pick(process.env.NEXT_PUBLIC_META_PIXEL_ID, PIXEL_PATTERN);
export const measurementEnabled = Boolean(gaId || pixelId);

/** GA4 with Consent Mode v2: every storage type starts denied, then analytics is granted. The script only
 *  ever runs after the visitor accepted, so `ad_*` stay denied (no ads products are used). */
export function gaInitScript(id: string): string {
  return `window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
window.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
gtag('js',new Date());
gtag('consent','update',{analytics_storage:'granted'});
gtag('config',${JSON.stringify(id)});`;
}

/** Standard Meta Pixel base code. */
export function pixelInitScript(id: string): string {
  return `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init',${JSON.stringify(id)});
fbq('track','PageView');`;
}
