import { useEffect } from "react";

/**
 * Loads the Sabilytics analytics script once and renders nothing.
 *
 * Runs for every visitor including lite mode: the tracker is tiny, sends
 * nothing motion-related, and lite users' page views still count.
 * `www.sabilytics.com` must stay in the CSP's script-src and connect-src
 * (see vercel.json) or the script silently never fires.
 */
export function Sabilytics() {
  useEffect(() => {
    // StrictMode double-invokes effects in dev, and HMR can remount the
    // component — appending exactly one script is worth the guard, otherwise
    // page views beacon twice.
    if (document.querySelector("script[data-site='0s1j8l307bix']")) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.sabilytics.com/script.js";
    script.setAttribute("data-site", "0s1j8l307bix");
    script.setAttribute("data-domain", "olayiwolabuilds.aqinode.com.ng");
    document.head.appendChild(script);
  }, []);

  return null;
}
