import { Bricolage_Grotesque, Instrument_Serif } from "next/font/google";

/**
 * Two families, downloaded at build time and self-hosted by next/font:
 * subset, preloaded and using font-display: swap (brief §11).
 *
 *   Bricolage Grotesque — everything: headlines (600), body, UI, labels and code.
 *                         Its optical-size axis adapts the shapes from 12px text to
 *                         96px headlines, so one family covers every size.
 *   Instrument Serif    — italic, for accent words only (the hero's last words).
 *
 * Both are free (OFL). If a licensed face is chosen, swap to next/font/local here.
 */
export const fontSans = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-bricolage",
});

export const fontAccent = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
  variable: "--font-instrument-serif",
});

export const fontVariables = [fontSans.variable, fontAccent.variable].join(" ");
