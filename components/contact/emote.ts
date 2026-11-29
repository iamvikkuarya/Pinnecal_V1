import { dot } from "@/components/dot/controller";

/** When the contact Dot last reacted to something (so idle gestures wait their turn). */
let last = 0;
export const lastEmote = () => last;

/** The contact page's Dot reacts (only when it's the one on screen). */
export const emote = (...args: Parameters<typeof dot.setState>) => {
  if (dot.activeName !== "contact") return;
  last = Date.now();
  void dot.setState(...args);
};
