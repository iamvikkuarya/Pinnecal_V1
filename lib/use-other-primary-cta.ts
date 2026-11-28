"use client";

import { useEffect, useState } from "react";

/**
 * Is another primary (orange) CTA on screen right now?
 *
 * Orange is never doubled up (brief §2: orange < 5% of any screen). The always-present
 * CTAs — the mobile sticky pill and the desktop nav button — use this to step aside or
 * go quiet while a page's own primary CTA is visible.
 *
 * @param ownLocation  the caller's `data-cta-location`, ignored when counting.
 * @param scope        re-scan when this changes (the pathname after a navigation).
 * @param enabled      false → don't observe at all (returns false).
 * @param initial      what to assume before the first measurement (server render).
 */
export function useOtherPrimaryCtaVisible(
  ownLocation: string,
  scope: string,
  { enabled = true, initial = true }: { enabled?: boolean; initial?: boolean } = {},
) {
  const [visible, setVisible] = useState(initial);

  useEffect(() => {
    if (!enabled) return;
    const targets = document.querySelectorAll(
      `[data-cta="primary"]:not([data-cta-location="${ownLocation}"])`,
    );
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        // Hidden CTAs (desktop nav on mobile, the closed menu) have zero-size boxes that
        // still report as "intersecting" — only count ones that are actually rendered.
        const rendered = e.boundingClientRect.width > 0 && e.boundingClientRect.height > 0;
        if (e.isIntersecting && rendered) seen.add(e.target);
        else seen.delete(e.target);
      }
      setVisible(seen.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    // Nothing to watch: the observer never calls back, so settle on "none visible".
    const frame = targets.length === 0 ? requestAnimationFrame(() => setVisible(false)) : 0;
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ownLocation, scope, enabled]);

  return enabled && visible;
}
