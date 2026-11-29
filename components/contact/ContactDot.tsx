"use client";

import { useEffect, useRef } from "react";
import { dot } from "@/components/dot/controller";
import { DotActorView } from "@/components/dot/DotActorView";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { emote, lastEmote } from "./emote";

/**
 * The contact page's own Dot, beside "A real person reads every note" (the margin guide
 * steps aside while it's here). Alive on its own as well as reacting to the note
 * (BriefLetter.tsx):
 * - it floats gently (CSS, .contact-dot);
 * - its eyes follow the pointer;
 * - left alone for a few seconds, it does something small: a wave, a hop, a glance
 *   at the note, a little roll.
 * Reduced motion: no float and no idle gestures; it still looks and reacts.
 */
const IDLE: (() => void)[] = [
  () => emote("wave"),
  () => emote("excited"),
  () => {
    const note = document.querySelector(".letter-note");
    if (note) emote("curious", { toward: note });
    window.setTimeout(() => emote("idle"), 1600);
  },
  () => emote("rollBack"),
];

export function ContactDot() {
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Eyes follow the pointer.
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (dot.activeName === "contact") dot.lookAt({ x: e.clientX, y: e.clientY });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Small idle gestures, only while nothing else has happened for a while.
    let timer = 0;
    let n = Math.floor(Math.random() * IDLE.length);
    const schedule = () => {
      timer = window.setTimeout(
        () => {
          const quiet = Date.now() - lastEmote() > 5000;
          if (quiet && !document.hidden && !prefersReducedMotion()) {
            IDLE[n % IDLE.length]!();
            n++;
          }
          schedule();
        },
        5500 + Math.random() * 3000,
      );
    };
    schedule();

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      dot.lookAt(null);
    };
  }, []);

  return (
    <span ref={box} className="contact-dot relative block size-11 shrink-0">
      <DotActorView size="44px" name="contact" priority={40} attach enter="wave" interactive />
    </span>
  );
}
