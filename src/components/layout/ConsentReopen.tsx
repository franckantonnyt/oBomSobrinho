import { consent } from "@/content/consent";
import { measurementEnabled } from "@/lib/analytics";

/** Footer item that reopens the cookie banner (the `Consent` component listens for `data-consent-open`).
 *  Server component: renders nothing when measurement is off. */
export function ConsentReopen() {
  if (!measurementEnabled) return null;
  return (
    <li>
      <button type="button" className="consent-reopen" data-consent-open>
        {consent.reopen}
      </button>
    </li>
  );
}
