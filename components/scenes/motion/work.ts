"use client";

import type { SceneInit } from "../SceneMotion";

/**
 * /work — the trail through the work (components/work/WorkIndex.tsx). Loaded only as the
 * list nears the screen, like every scene.
 *
 * Draws a winding footpath down the trail column with a camp beside each project row,
 * then, while the list is on screen, walks the Dot along it with the scroll: a soft lag,
 * a little bob while it moves; each camp it reaches fills and pops. The route still
 * ahead is a dotted line that slowly marches (CSS); the walked part is solid.
 * Hover a row → its camp lights up. Click a camp → scroll to its project.
 * Reduced motion: the Dot steps with the scroll, no bob, no march, no pop.
 */
const SVG_NS = "http://www.w3.org/2000/svg";
const START = 20;
const ROW_OFFSET = 52; // camp height within a row: level with the "Camp 01" label

export const init: SceneInit = (root, { reduced, desktop }) => {
  const col = root.querySelector<HTMLElement>("[data-trail]");
  const walker = root.querySelector<HTMLElement>("[data-trail-walker]");
  const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-trail-row]"));
  if (!col || !walker || !rows.length) return () => {};

  const W = desktop ? 96 : 56;
  const amp = desktop ? 1 : 0.55;
  // The path's x for a given y: a gentle switchback.
  const xAt = (y: number) =>
    W * 0.42 + amp * (22 * Math.sin((y - START) / 115) + 6 * Math.sin((y - START) / 37));

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "work-trail-svg");
  svg.setAttribute("aria-hidden", "true");
  const clipId = `trail-clip-${Math.random().toString(36).slice(2, 8)}`;
  svg.innerHTML = `<defs><clipPath id="${clipId}"><rect x="-40" y="0" width="200" height="0"/></clipPath></defs><path class="work-trail-ahead"/><path class="work-trail-walked" clip-path="url(#${clipId})"/>`;
  const clipRect = svg.querySelector("rect")!;
  const [ahead, walked] = Array.from(svg.querySelectorAll("path"));
  col.prepend(svg);
  root.setAttribute("data-trail-ready", "");

  type Camp = { y: number; mark: HTMLButtonElement; row: HTMLElement; passed: boolean };
  let camps: Camp[] = [];
  let end = START;

  const layout = () => {
    const top = root.getBoundingClientRect().top;
    camps.forEach((c) => c.mark.remove());
    camps = rows.map((row, i) => {
      const y = row.getBoundingClientRect().top - top + ROW_OFFSET;
      const mark = document.createElement("button");
      mark.type = "button";
      mark.tabIndex = -1; // the rows are the keyboard path; the camps are a pointer shortcut
      mark.className = "work-camp";
      mark.style.translate = `${xAt(y)}px ${y}px`;
      mark.setAttribute("aria-hidden", "true");
      mark.innerHTML = `<span class="work-camp-num label">${String(i + 1).padStart(2, "0")}</span>`;
      mark.addEventListener("click", () =>
        row.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }),
      );
      col.append(mark);
      return { y, mark, row, passed: false };
    });
    end = camps[camps.length - 1]?.y ?? START;
    const h = root.offsetHeight;
    svg.setAttribute("viewBox", `0 0 ${W} ${h}`);
    svg.style.height = `${h}px`;
    let d = "";
    for (let y = START; y < end; y += 6) d += `${d ? "L" : "M"}${xAt(y).toFixed(1)} ${y}`;
    d += `L${xAt(end).toFixed(1)} ${end}`;
    ahead!.setAttribute("d", d);
    walked!.setAttribute("d", d);
    // Re-apply the walked state to the new camps on the next frame.
    camps.forEach((c) => (c.passed = false));
  };

  // Hover a row → its camp lights up.
  const onOver = (e: PointerEvent) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>("[data-trail-row]");
    camps.forEach((c) => c.mark.toggleAttribute("data-hover", c.row === row));
  };
  const onOut = () => camps.forEach((c) => c.mark.removeAttribute("data-hover"));
  root.addEventListener("pointerover", onOver);
  root.addEventListener("pointerleave", onOut);

  // The walk.
  let pos = START;
  let raf = 0;
  let visible = false;
  const target = () => {
    const top = root.getBoundingClientRect().top;
    const doc = document.documentElement;
    // At the very bottom of the page the Dot always finishes the route.
    if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) return end;
    return Math.min(end, Math.max(START, window.innerHeight * 0.5 - top));
  };
  const frame = (now: number) => {
    const prev = pos;
    const t = target();
    pos = reduced ? t : pos + (t - pos) * 0.09;
    const v = pos - prev;
    const moving = reduced ? 0 : Math.min(1, Math.abs(v) / 2.5);
    const bob = -Math.abs(Math.sin(now / 90)) * 5 * moving;
    walker.style.translate = `${xAt(pos)}px ${pos + bob}px`;
    clipRect.setAttribute("height", String(pos));
    for (const c of camps) {
      const passed = pos >= c.y - 1;
      if (passed === c.passed) continue;
      c.passed = passed;
      c.mark.toggleAttribute("data-passed", passed);
      if (passed && !reduced) {
        c.mark.removeAttribute("data-pop");
        void c.mark.offsetWidth;
        c.mark.setAttribute("data-pop", "");
      }
    }
    // Keep walking while on screen, and off screen until the Dot has caught up (a fast
    // scroll past the list still ends with every camp it passed filled in).
    raf = visible || Math.abs(t - pos) > 0.5 ? requestAnimationFrame(frame) : 0;
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (!raf) raf = requestAnimationFrame(frame);
  });
  io.observe(root);

  // Rows change height as images and fonts load; re-measure then.
  const ro = new ResizeObserver(() => layout());
  ro.observe(root);
  layout();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    root.removeEventListener("pointerover", onOver);
    root.removeEventListener("pointerleave", onOut);
    camps.forEach((c) => c.mark.remove());
    svg.remove();
    walker.style.translate = "";
    root.removeAttribute("data-trail-ready");
  };
};
