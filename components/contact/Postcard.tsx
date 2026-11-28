"use client";

import { useEffect, useState } from "react";
import { NOTE_KEY } from "@/lib/forms/note";

type Note = {
  name: string;
  company: string;
  types: string;
  about: string;
  budget: string;
  timeline: string;
};

/**
 * /contact/thank-you: the note you just sent, as a postcard posted to the summit.
 *
 * The back shows your note (handed over by BriefLetter in sessionStorage) beside the
 * address and a Dot stamp; a postmark thumps on, then the card turns over to its picture:
 * the Dot as the sun, "Greetings from the summit." Without the note (a direct visit, no
 * storage, no JS) it simply shows the picture side. Reduced motion: no thump, no turn.
 */
export function Postcard({
  reference,
  reader,
}: {
  reference: string | null;
  reader: string | null;
}) {
  const [note, setNote] = useState<Note | null>(null);
  const [phase, setPhase] = useState<"front" | "back" | "stamped" | "turned">("front");

  useEffect(() => {
    let n: Note | null = null;
    try {
      const raw = sessionStorage.getItem(NOTE_KEY);
      if (raw) n = JSON.parse(raw) as Note;
    } catch {
      /* ignore */
    }
    if (!n) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Browser-only hand-over from the form (unavailable during server render).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNote(n);
    if (calm) return setPhase("turned");
    setPhase("back");
    const a = window.setTimeout(() => setPhase("stamped"), 900);
    const b = window.setTimeout(() => setPhase("turned"), 2100);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []);

  const first = note?.name.split(" ")[0];

  return (
    <div className="postcard-scene">
      <div
        className="postcard"
        data-phase={phase}
        aria-label={note ? "Your note, posted to the summit" : undefined}
      >
        {/* The back: your note and the address. Shown only when there's a note. */}
        <div className="postcard-face postcard-back" aria-hidden={phase === "turned" || !note}>
          {note && (
            <>
              <div className="min-w-0">
                <p className="postcard-hand text-[clamp(1.25rem,1.8vw,1.5rem)] leading-none">
                  Dear Pinnacle,
                </p>
                <p className="postcard-hand mt-4 text-[clamp(1rem,1.3vw,1.125rem)] leading-[1.55]">
                  I&rsquo;m {note.name}
                  {note.company ? ` from ${note.company}` : ""}. We want to build {note.types}.
                  It&rsquo;s {note.about}. Our budget is around {note.budget} and we&rsquo;d like to
                  launch {note.timeline}.
                </p>
              </div>
              <span aria-hidden className="postcard-rule" />
              <div className="relative grid content-start gap-3">
                <div aria-hidden className="postcard-stamp">
                  <svg width="32" height="32" viewBox="0 0 44 44">
                    <circle cx="22" cy="23" r="16" fill="var(--pn-orange)" />
                    <circle cx="17" cy="21" r="2" fill="#000" />
                    <circle cx="27" cy="21" r="2" fill="#000" />
                  </svg>
                  <small>Summit post</small>
                </div>
                <span aria-hidden className="postcard-mark">
                  Pinnacle
                  <br />
                  Received
                  <br />
                  Reply · 24h
                </span>
                <p className="postcard-addr">
                  <span className="label text-ink-soft">To</span>
                  <span className="postcard-hand">Pinnacle Studios</span>
                </p>
                <p className="postcard-addr">
                  <span className="postcard-hand">The Summit</span>
                </p>
                <p className="postcard-addr mt-3">
                  <span className="label text-ink-soft">From</span>
                  <span className="postcard-hand">{note.name}</span>
                </p>
              </div>
            </>
          )}
        </div>

        {/* The picture side. */}
        <div className="postcard-face postcard-front">
          <div className="grid place-items-center">
            <span aria-hidden className="postcard-sun" />
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4 border-t-[1.5px] border-ink pt-4">
            <p className="text-[clamp(1.5rem,3vw,2.5rem)] leading-[0.95] font-bold tracking-[-0.04em]">
              Greetings from <em className="font-accent font-normal">the summit.</em>
            </p>
            <p className="label text-ink-soft">
              {first ? `Posted by ${first}` : "Posted"} ·{" "}
              {reader ? `${reader} replies` : "We reply"} within 24h
              {reference ? ` · Ref ${reference}` : ""}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
