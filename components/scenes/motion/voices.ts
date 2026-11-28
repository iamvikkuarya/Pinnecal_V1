"use client";

import type { SceneInit } from "../SceneMotion";

/**
 * Stage 6 — base camp radio (Voices.tsx). Loaded only as the visitor nears the section.
 *
 * Switches the transmission: one entry is "on" (data-on) at a time. Click a camp to
 * jump; otherwise it advances every DWELL ms — but only while the section is on screen
 * and nobody is hovering, focused inside or has pressed Pause (WCAG 2.2.2). The rail's
 * ink line climbs from Camp I to the active camp; a progress line runs along the
 * panel's foot. Under reduced motion it never advances on its own.
 */
const DWELL = 7000;

export const init: SceneInit = (root, { reduced }) => {
  const camps = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-voices-camp]"));
  const entries = Array.from(root.querySelectorAll<HTMLElement>("[data-voices-entry]"));
  const fill = root.querySelector<HTMLElement>("[data-voices-fill]");
  const rail = root.querySelector<HTMLElement>("[data-voices-rail]");
  const bar = root.querySelector<HTMLElement>("[data-voices-bar]");
  const freq = root.querySelector<HTMLElement>("[data-voices-freq]");
  const pauseBtn = root.querySelector<HTMLButtonElement>("[data-voices-pause]");
  const radio = root.querySelector<HTMLElement>(".voices-radio");
  if (!camps.length || !entries.length || !fill || !rail || !bar || !freq || !radio)
    return () => {};

  const auto = !reduced && entries.length > 1;
  let cur = 0;
  let timer = 0;
  let anim: Animation | null = null;
  let visible = false;
  let hovered = false;
  let focused = false;
  let paused = false;
  const running = () => auto && visible && !hovered && !focused && !paused;

  root.setAttribute("data-voices-ready", "");
  if (pauseBtn && auto) pauseBtn.hidden = false;

  // The ink line from Camp I's marker up to the active camp's marker.
  const setFill = () => {
    const dotOf = (b: HTMLElement) => b.querySelector("i")!.getBoundingClientRect();
    const base = dotOf(camps[0]!);
    const top = dotOf(camps[cur]!);
    const r = rail.getBoundingClientRect();
    fill.style.bottom = `${r.bottom - (base.top + base.height / 2)}px`;
    fill.style.height = `${Math.max(0, base.top - top.top)}px`;
  };

  const schedule = () => {
    clearTimeout(timer);
    anim?.cancel();
    anim = null;
    if (!running()) return;
    anim = bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: DWELL,
      easing: "linear",
      fill: "forwards",
    });
    timer = window.setTimeout(() => show((cur + 1) % entries.length), DWELL);
  };
  // Pause keeps the progress where it is; resuming continues from there.
  const hold = () => {
    if (running()) return;
    clearTimeout(timer);
    anim?.pause();
  };
  const resume = () => {
    if (!running()) return;
    if (!anim) return schedule();
    const done = anim.effect?.getComputedTiming().progress ?? 0;
    anim.play();
    clearTimeout(timer);
    timer = window.setTimeout(() => show((cur + 1) % entries.length), DWELL * (1 - done));
  };

  function show(i: number) {
    cur = i;
    camps.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    entries.forEach((e, k) => e.toggleAttribute("data-on", k === i));
    const camp = camps[i]!.querySelector("b")?.textContent ?? "";
    freq!.textContent = `Transmission ${String(i + 1).padStart(2, "0")} · ${camp}`;
    setFill();
    schedule();
  }

  const onClick = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-voices-camp]");
    if (b) show(Number(b.dataset.voicesCamp));
  };
  const onPause = () => {
    paused = !paused;
    pauseBtn!.setAttribute("aria-pressed", String(paused));
    pauseBtn!.textContent = paused ? "Play" : "Pause";
    if (paused) hold();
    else resume();
  };
  const enter = () => ((hovered = true), hold());
  const leave = () => ((hovered = false), resume());
  const focusIn = () => ((focused = true), hold());
  const focusOut = (e: FocusEvent) => {
    if (radio.contains(e.relatedTarget as Node)) return;
    focused = false;
    resume();
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible) resume();
      else hold();
    },
    { threshold: 0.35 },
  );
  io.observe(radio);
  const ro = new ResizeObserver(setFill);
  ro.observe(rail);

  rail.addEventListener("click", onClick);
  pauseBtn?.addEventListener("click", onPause);
  radio.addEventListener("pointerenter", enter);
  radio.addEventListener("pointerleave", leave);
  radio.addEventListener("focusin", focusIn);
  radio.addEventListener("focusout", focusOut);
  setFill();

  return () => {
    clearTimeout(timer);
    anim?.cancel();
    io.disconnect();
    ro.disconnect();
    rail.removeEventListener("click", onClick);
    pauseBtn?.removeEventListener("click", onPause);
    radio.removeEventListener("pointerenter", enter);
    radio.removeEventListener("pointerleave", leave);
    radio.removeEventListener("focusin", focusIn);
    radio.removeEventListener("focusout", focusOut);
    root.removeAttribute("data-voices-ready");
  };
};
