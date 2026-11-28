"use client";

import { STEPS, stopTranslate, walkedD } from "@/lib/summit-route";
import type { SceneInit } from "../SceneMotion";

/**
 * Stage 7 — the form is the climb (SummitClimb.tsx). Loaded only as the visitor nears
 * the Summit, like every scene's motion (it stays out of the page's initial JS).
 *
 * Reads the enquiry form through the DOM (input events bubbling to the section): each
 * completed step moves the Dot one stop along the route to the next peak, the waypoints
 * passed fill, and the peak's label becomes the visitor's ("Ananya's peak · a booking
 * app for clinics"). When the enquiry is sent (QuickEnquiry sets data-celebrate) the
 * Dot reaches the top and the label reads "Ananya's climb starts now" — and only that
 * moment is announced to screen readers. Movement is transform-only (CSS transition);
 * under reduced motion the Dot steps without travelling.
 */
const possessive = (name: string) => `${name}${/s$/i.test(name) ? "'" : "'s"}`;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export const init: SceneInit = (root) => {
  const section = root.closest<HTMLElement>("[data-stage]");
  const walker = root.querySelector<HTMLElement>("[data-summit-walker]");
  const walked = root.querySelector<SVGPathElement>("[data-summit-walked]");
  const waypoints = Array.from(root.querySelectorAll<SVGElement>("[data-summit-waypoint]"));
  const label = root.querySelector<HTMLElement>("[data-summit-label]");
  const kicker = root.querySelector<HTMLElement>("[data-summit-kicker]");
  const title = root.querySelector<HTMLElement>("[data-summit-title]");
  const sub = root.querySelector<HTMLElement>("[data-summit-sub]");
  if (!section || !walker || !walked || !label || !kicker || !title || !sub) return () => {};
  const initial = { kicker: kicker.textContent, title: title.textContent, sub: sub.textContent };

  let last = "";
  // What the visitor entered, kept: on a real send the form is replaced by the thank-you
  // message before the section is marked sent, so the fields are gone by then.
  let kept = { name: "", what: "" };
  let announced = false;
  const render = () => {
    const form = section.querySelector("form");
    const val = (n: string) =>
      (form?.querySelector<HTMLInputElement>(`[name="${n}"]`)?.value ?? "").trim();
    const sent = section.hasAttribute("data-celebrate");
    if (form) kept = { name: val("name").split(/\s+/)[0] ?? "", what: val("what") };
    const done = [
      val("name").length > 0,
      /.+@.+\..+/.test(val("email")),
      val("what").length > 2,
      !!form?.querySelector<HTMLInputElement>('[name="consent"]')?.checked,
    ];
    // Steps count in order, as on a route: you can't skip a waypoint.
    let step = 0;
    while (step < done.length && done[step]) step++;
    const at = sent ? STEPS : form ? step : STEPS;
    const { name, what } = kept;

    const key = `${at}|${name}|${what}|${sent}`;
    if (key === last) return;
    last = key;

    walker.style.translate = stopTranslate(at);
    walked.setAttribute("d", walkedD(at));
    waypoints.forEach((w, i) => w.toggleAttribute("data-on", i < at));
    const write = () => {
      kicker.textContent = sent ? "Your peak" : "The next peak";
      title.textContent = sent
        ? name
          ? `${possessive(name)} climb starts now`
          : "The climb starts now"
        : name
          ? `${possessive(name)} peak`
          : "Your project";
      sub.textContent = sent ? "" : what ? clip(what, 34) : "? m";
    };
    // Announce only the arrival, not every keystroke. A live region must be live
    // before its text changes, or the change isn't read: switch it on, then write.
    if (sent && !announced) {
      announced = true;
      label.setAttribute("aria-live", "polite");
      requestAnimationFrame(write);
    } else write();
  };

  section.addEventListener("input", render);
  section.addEventListener("change", render);
  const mo = new MutationObserver(render);
  mo.observe(section, { attributes: true, attributeFilter: ["data-celebrate"] });
  render();

  return () => {
    section.removeEventListener("input", render);
    section.removeEventListener("change", render);
    mo.disconnect();
    walker.style.translate = stopTranslate(0);
    walked.setAttribute("d", walkedD(0));
    waypoints.forEach((w) => w.removeAttribute("data-on"));
    kicker.textContent = initial.kicker;
    title.textContent = initial.title;
    sub.textContent = initial.sub;
    label.setAttribute("aria-live", "off");
  };
};
