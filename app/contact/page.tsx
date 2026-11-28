import { BriefLetter } from "@/components/contact/BriefLetter";
import { Img } from "@/components/cms/Img";
import { DotIllustration } from "@/components/dot/DotIllustration";
import { TransitionLink } from "@/components/motion/PageTransition";
import { Container } from "@/components/ui/Container";
import { Todo } from "@/components/ui/Todo";
import { pageMetadata } from "@/lib/seo";
import { site, whatsappHref } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Start a project",
  description: "Tell us what you’re building. We reply within 24 hours.",
  path: "/contact",
});

/**
 * Contact — the summit (brief §8), where every "Start a project" leads. The brief is a
 * note to the studio: one sentence with blanks (BriefLetter.tsx). Above it, who reads it
 * and how fast; below, quieter ways in. On send → /contact/thank-you, which shows the
 * note as a postcard posted to the summit.
 */
export default function ContactPage() {
  const wa = whatsappHref();
  const { contact } = site;
  const replier = contact.replier;

  return (
    <section aria-labelledby="contact-title" className="pt-10 pb-16 lg:pt-12 lg:pb-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6 border-b-[1.5px] border-ink pb-6">
          <div>
            <p className="label text-ink-soft">Contact · the summit</p>
            <h1
              id="contact-title"
              className="mt-3 text-[clamp(2.25rem,4vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.04em]"
            >
              Let&rsquo;s build your <em className="font-accent font-normal">peak.</em>
            </h1>
          </div>
          {/* Who reads it. */}
          <div className="flex items-center gap-3.5">
            {replier.name && replier.photo ? (
              <span className="relative size-13 overflow-hidden rounded-full border-[1.5px] border-ink">
                <Img src={replier.photo} alt="" fill sizes="52px" />
              </span>
            ) : (
              <DotIllustration pose="happy" id="contact-reader" size="44px" />
            )}
            <p className="leading-tight">
              <span className="block font-bold">
                {replier.name
                  ? `${replier.name} reads every note`
                  : "A real person reads every note"}
              </span>
              <span className="mt-1 flex items-center gap-2 text-sm text-ink-soft">
                <span
                  aria-hidden
                  className="size-2 rounded-full bg-[#2bb673] shadow-[0_0_0_4px_rgb(43_182_115/0.15)]"
                />
                {contact.responsePromise}
              </span>
            </p>
          </div>
        </div>

        <BriefLetter />

        {/* Quieter ways in. */}
        <div className="mt-10 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-[0.9375rem] text-ink-soft">
          <span>Rather talk?</span>
          <TransitionLink
            href="/contact/book"
            className="link-trail rounded-sm font-semibold text-ink"
          >
            Book a 20-min call{" "}
            <span aria-hidden className="link-arrow">
              →
            </span>
          </TransitionLink>
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener"
              className="link-trail rounded-sm font-semibold text-ink"
            >
              WhatsApp us{" "}
              <span aria-hidden className="link-arrow">
                →
              </span>
            </a>
          ) : (
            <span>
              WhatsApp <Todo>number</Todo>
            </span>
          )}
          <span>
            {contact.email ? (
              <a href={`mailto:${contact.email}`} className="underline underline-offset-4">
                {contact.email}
              </a>
            ) : (
              <Todo>email</Todo>
            )}
          </span>
        </div>
        <p className="mt-3 max-w-2xl text-sm text-ink-soft">
          Need an NDA before you share details? Say so in your note and we&rsquo;ll sign one first.
        </p>
      </Container>
    </section>
  );
}
