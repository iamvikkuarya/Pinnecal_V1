import type { ElementType, ReactNode } from "react";

/**
 * A section heading whose words rise into place, one after another, as it scrolls
 * into view: each word slides up from behind its own line, so a two-line heading
 * reveals line by line.
 *
 * Pure server markup + CSS (styles/globals.css, `.rise-word`): the motion is a CSS
 * scroll-driven animation tied to each word's own entry into the viewport, so it
 * costs no JavaScript and follows the smooth scroll exactly.
 * - No support (older Safari/Firefox), reduced motion or no JS: the heading is simply
 *   there.
 * - Screen readers get the sentence once (the split copy is aria-hidden).
 * - Never use for the hero headline (it is the LCP element and must not animate).
 */
export function RiseHeading({
  as,
  text,
  id,
  className,
}: {
  as?: ElementType;
  text: string;
  id?: string;
  className?: string;
}) {
  const Tag = (as ?? "h2") as ElementType;
  const words = text.trim().split(/\s+/);
  const parts: ReactNode[] = [];
  words.forEach((w, i) => {
    if (i) parts.push(" ");
    parts.push(
      <span key={i} className="rise-word">
        <span style={{ ["--w" as string]: i }}>{w}</span>
      </span>,
    );
  });
  return (
    <Tag id={id} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{parts}</span>
    </Tag>
  );
}
