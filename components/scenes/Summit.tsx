import { SummitClimb } from "./SummitClimb";
import { WhatsAppIcon } from "@/components/layout/StickyCta";
import { NightSky } from "@/components/layout/NightSky";
import { TransitionLink } from "@/components/motion/PageTransition";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Todo } from "@/components/ui/Todo";
import { site, whatsappHref } from "@/lib/site";
import { QuickEnquiry } from "./QuickEnquiry";
import { RiseHeading } from "@/components/motion/RiseHeading";

/**
 * Stage 7 — The Summit (brief §5): the pyramid is complete; the Dot waits at the
 * apex holding a tiny flag. Short inline form + "Book a call" + WhatsApp.
 * Below it, the sky fades to night before the footer.
 */
export function Summit() {
  const wa = whatsappHref();
  return (
    <>
      <section
        id="summit"
        data-stage="7"
        data-tilt-area=""
        aria-labelledby="summit-title"
        className="pt-[var(--pn-section)] pb-[calc(var(--pn-section)*0.5)]"
      >
        <Container className="grid items-center gap-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <RiseHeading
              id="summit-title"
              className="text-h1"
              text="Your project could be the next peak."
            />
            <p className="mt-6 max-w-md text-lead text-ink-soft">
              Tell us a little. {site.contact.responsePromise}.
            </p>
            <div className="mt-10">
              <QuickEnquiry />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button href="/contact/book" variant="outline" size="sm" ctaLocation="home-summit">
                <CalendarIcon /> Book a 20-min call
              </Button>
              {wa ? (
                <Button
                  href={wa}
                  variant="outline"
                  size="sm"
                  target="_blank"
                  ctaLocation="home-summit"
                  aria-label="WhatsApp us (opens in a new tab)"
                >
                  <WhatsAppIcon className="size-4" /> WhatsApp us
                </Button>
              ) : (
                <span className="text-sm text-ink-soft">
                  WhatsApp <Todo>number</Todo>
                </span>
              )}
              <TransitionLink
                href="/contact"
                className="rounded-sm text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
              >
                Prefer the full brief?
              </TransitionLink>
            </div>
          </div>
          <SummitClimb />
        </Container>
      </section>

      {/* The background fades to night as you reach the footer (brief §5 Footer). It
          starts transparent, so it picks up from the white page. */}
      <div
        aria-hidden
        className="relative h-[clamp(9rem,20vh,14rem)] bg-[linear-gradient(to_bottom,transparent,var(--pn-night))]"
      >
        <NightSky className="absolute inset-x-0 bottom-0 h-1/2 [mask-image:linear-gradient(to_bottom,transparent,black)]" />
      </div>
    </>
  );
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <rect x="3.5" y="5" width="17" height="15" rx="1.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" strokeLinecap="round" />
    </svg>
  );
}
