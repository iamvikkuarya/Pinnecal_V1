"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { TransitionLink } from "@/components/motion/PageTransition";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { onScroll, scrollY } from "@/lib/motion/scroll";
import { ctaHref, primaryNav } from "@/lib/site";
import { useOtherPrimaryCtaVisible } from "@/lib/use-other-primary-cta";
import { MobileMenu } from "./MobileMenu";

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Top nav (brief §4): Logo · Work · Services · Process · About · Start a project.
 * Always visible on desktop so the CTA is always one click away.
 */
export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // Server render + no JS: the nav CTA is orange (the default) — except on the home,
  // whose hero opens with its own "Start a project", so the nav one starts hidden.
  const home = pathname === "/";
  const quiet = useOtherPrimaryCtaVisible("nav", pathname, { initial: home });
  // Home: no second "Start a project" at the top — the nav CTA stays away while the
  // page's own orange CTA is on screen and slides in once it scrolls past.
  // Contact is where "Start a project" leads: no nav button pointing at the page you're on.
  const away = (home && quiet) || pathname.startsWith("/contact");
  // /about opens at night (its climb scene): the header goes dark over it until sunrise.
  // The scene tells us when (motion/about.ts, "pn:header-night"); before that, assume
  // night on /about so the first paint matches.
  const [said, setSaid] = useState<{ path: string; on: boolean } | null>(null);
  useEffect(() => {
    const on = (e: Event) => setSaid({ path: pathname, on: !!(e as CustomEvent<boolean>).detail });
    window.addEventListener("pn:header-night", on);
    return () => window.removeEventListener("pn:header-night", on);
  }, [pathname]);
  const night = pathname === "/about" && (said?.path === pathname ? said.on : true);

  // The shared scroll signal hands over the position (no DOM read); React skips the
  // re-render when the boolean doesn't change.
  useEffect(() => {
    const first = requestAnimationFrame(() => setScrolled(scrollY() > 8));
    const off = onScroll((y) => setScrolled(y > 8));
    return () => {
      cancelAnimationFrame(first);
      off();
    };
  }, []);

  return (
    <header
      data-night={night ? "" : undefined}
      className="site-header fixed inset-x-0 top-0 z-[var(--pn-z-header)] h-[var(--pn-header-h)] bg-bg"
    >
      {/* Hairline appears once the page scrolls (opacity only). */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 bottom-0 h-px bg-line/40 transition-opacity duration-300",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="mx-auto flex h-full max-w-[calc(var(--pn-max)+2*var(--pn-gutter))] items-center justify-between gap-6 px-[var(--pn-gutter)]">
        <TransitionLink
          href="/"
          aria-label="Pinnacle Studios — home"
          className="-m-2 rounded-md p-2"
          data-dot-anchor="nav-logo"
        >
          <Logo decorative className="w-[8.5rem] lg:w-[9.75rem]" />
        </TransitionLink>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <TransitionLink
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className="group relative block rounded-md px-4 py-2 text-[0.9375rem] text-ink"
                  >
                    {item.label}
                    {/* Hover underline (scaleX) */}
                    <span
                      aria-hidden
                      className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-ink transition-transform duration-300 ease-out-expo group-hover:scale-x-100 motion-reduce:transition-none"
                    />
                    {/* Active state: a tiny apex dot — orange is allowed for active states. */}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute -top-0.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-accent transition-[opacity,scale] duration-300 ease-dot",
                        active ? "scale-100 opacity-100" : "scale-0 opacity-0",
                      )}
                    />
                  </TransitionLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          inert={away}
          data-away={away ? "" : undefined}
          className="hidden transition-[opacity,translate] duration-300 ease-out data-away:pointer-events-none data-away:-translate-y-2 data-away:opacity-0 motion-reduce:transition-none lg:block"
        >
          {/* Elsewhere it goes quiet (ink outline) while the page's own orange CTA is on screen, so a
              screen never shows two orange buttons (brief §2). A cover fades in over the
              orange: opacity only, the label stays put. */}
          <Button
            href={ctaHref}
            size="sm"
            ctaLocation="nav"
            data-quiet={quiet ? "" : undefined}
            className="after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] after:border after:border-ink after:bg-surface after:opacity-0 after:transition-opacity after:duration-300 data-quiet:before:hidden data-quiet:after:opacity-100 motion-reduce:after:transition-none"
          >
            Start a project
          </Button>
        </div>

        <MobileMenu pathname={pathname} />
      </div>
    </header>
  );
}
