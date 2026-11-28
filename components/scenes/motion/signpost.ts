"use client";

import { dot } from "@/components/dot/controller";
import type { SceneInit } from "../SceneMotion";

/**
 * /services — the trail signpost (components/services/Signpost.tsx). Loaded only as the
 * signpost nears the screen.
 *
 * Pointing at a board (hover or keyboard focus) shows that route's panel and turns the
 * Dot at the foot of the post curious, leaning toward the board. When the pointer leaves
 * the post the Dot settles back to idle; the last route stays shown.
 */
export const init: SceneInit = (root, { reduced }) => {
  const boards = Array.from(root.querySelectorAll<HTMLElement>("[data-sign]"));
  const routes = Array.from(root.querySelectorAll<HTMLElement>("[data-route]"));
  const post = root.querySelector<HTMLElement>(".signpost-post");
  if (!boards.length || !routes.length || !post) return () => {};

  let cur = 0;
  let settle = 0;
  root.setAttribute("data-signpost-ready", "");

  const show = (i: number) => {
    clearTimeout(settle);
    if (dot.activeName === "signpost") void dot.setState("curious", { toward: boards[i]! });
    if (i === cur) return;
    cur = i;
    boards.forEach((b, k) =>
      k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"),
    );
    routes.forEach((r, k) => r.toggleAttribute("data-on", k === i));
    if (!reduced) {
      const r = routes[i]!;
      r.removeAttribute("data-swap");
      void r.offsetWidth;
      r.setAttribute("data-swap", "");
    }
  };
  const pick = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-sign]");
    if (b) show(Number(b.dataset.sign));
  };
  const rest = () => {
    clearTimeout(settle);
    settle = window.setTimeout(() => {
      if (dot.activeName === "signpost") void dot.setState("idle");
    }, 900);
  };

  post.addEventListener("pointerover", pick);
  post.addEventListener("focusin", pick);
  post.addEventListener("pointerleave", rest);
  post.addEventListener("focusout", rest);

  return () => {
    clearTimeout(settle);
    post.removeEventListener("pointerover", pick);
    post.removeEventListener("focusin", pick);
    post.removeEventListener("pointerleave", rest);
    post.removeEventListener("focusout", rest);
    root.removeAttribute("data-signpost-ready");
  };
};
