"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { submitBrief } from "@/app/actions/forms";
import { FormGuards } from "@/components/forms/FormGuards";
import { TransitionLink, useTransitionRouter } from "@/components/motion/PageTransition";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import {
  BUDGETS,
  IDLE,
  PROJECT_TYPES,
  TIMELINES,
  labelOf,
  validateBrief,
  type BriefInput,
  type Currency,
  type FieldErrors,
} from "@/lib/forms/brief";
import { NOTE_KEY } from "@/lib/forms/note";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { emote } from "./emote";

/**
 * The project brief as a note (/contact): one sentence with blanks to fill in.
 *
 *   Hi Pinnacle, I'm [name] from [company]. We want to build [types]. It's [about].
 *   Our budget is around [budget] and we'd like to launch [timeline].
 *   You can reach me at [email].
 *
 * Same fields, validation and server action as before (lib/forms/brief.ts,
 * app/actions/forms.ts); phone and "how did you hear about us" are left out (both
 * optional). Typed blanks are inline inputs; the choices open a small menu that writes
 * the answer into the sentence. Progress is saved as a draft in this browser.
 * On success the note is handed to /contact/thank-you, which shows it as a postcard
 * (sessionStorage "pn-brief-note"; the thank-you page works without it too).
 *
 * Without JavaScript the choices are native selects in the sentence and the form posts
 * straight to the server action.
 */
type Values = Omit<BriefInput, "consent">;
const EMPTY: Values = {
  projectTypes: [],
  about: "",
  currency: "INR",
  budget: "",
  timeline: "",
  name: "",
  email: "",
  company: "",
  phone: "",
  source: "",
};
const DRAFT_KEY = "pn-brief-draft";
const DRAFT_DAYS = 30;

/** How a timeline reads inside the sentence ("…we'd like to launch in 1–3 months"). */
const TIMELINE_PHRASE: Record<string, string> = {
  asap: "as soon as possible",
  "1-3m": "in 1–3 months",
  "3-6m": "in 3–6 months",
  flexible: "whenever it's right",
};
const article = (s: string) => (/^[aeiou]/i.test(s) ? "an " : "a ") + s.toLowerCase();
function typesPhrase(ids: string[]) {
  const words = ids.map((id) =>
    id === "not-sure" ? "something (not sure yet)" : article(labelOf.projectType(id)),
  );
  return words.length < 2
    ? (words[0] ?? "")
    : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

/** The order the blanks appear in, for "jump to the first problem". */
const ORDER = [
  "name",
  "company",
  "projectTypes",
  "about",
  "budget",
  "timeline",
  "email",
  "consent",
];

export function BriefLetter() {
  const [state, formAction, pending] = useActionState(submitBrief, IDLE);
  const [v, setV] = useState<Values>(EMPTY);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [open, setOpen] = useState<null | "types" | "budget" | "timeline">(null);
  const [enhanced, setEnhanced] = useState(false);
  const [done, setDone] = useState(false);
  const root = useRef<HTMLFormElement>(null);
  /** Blanks the Dot has already cheered for (once each). */
  const cheered = useRef(new Set<string>());
  const { navigate } = useTransitionRouter();

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setV((x) => ({ ...x, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  // After mount: switch the native selects for the menus, and restore a saved draft.
  useEffect(() => {
    // Browser-only (storage, and knowing JS has run); unavailable during server render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnhanced(true);
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as { values: Values; savedAt: number };
      if (Date.now() - draft.savedAt > DRAFT_DAYS * 864e5)
        return localStorage.removeItem(DRAFT_KEY);
      setV({ ...EMPTY, ...draft.values });
    } catch {
      /* ignore */
    }
  }, []);

  // Save the draft as they type (consent is never saved).
  useEffect(() => {
    if (done || !enhanced) return;
    const t = window.setTimeout(() => {
      try {
        if (JSON.stringify(v) !== JSON.stringify(EMPTY))
          localStorage.setItem(DRAFT_KEY, JSON.stringify({ values: v, savedAt: Date.now() }));
      } catch {
        /* storage blocked */
      }
    }, 300);
    return () => window.clearTimeout(t);
  }, [v, done, enhanced]);

  // Close a menu on an outside click.
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-pick]")) setOpen(null);
    };
    document.addEventListener("click", off);
    return () => document.removeEventListener("click", off);
  }, [open]);

  // Opening a menu moves focus to its first option.
  useEffect(() => {
    if (!open) return;
    root.current
      ?.querySelector<HTMLButtonElement>(`[data-pick="${open}"] button[data-option]`)
      ?.focus({ preventScroll: true });
  }, [open]);

  // React to the server's answer.
  useEffect(() => {
    if (state.status === "error" && state.errors) {
      // Mirroring the server action's result into the form.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setErrors(state.errors);
      emote("dizzy");
    }
    if (state.status === "success") {
      setDone(true);
      emote("celebrate");
      track("form_submitted", { form: "brief" });
      try {
        localStorage.removeItem(DRAFT_KEY);
        sessionStorage.setItem(
          NOTE_KEY,
          JSON.stringify({
            name: v.name,
            company: v.company,
            types: typesPhrase(v.projectTypes),
            about: v.about,
            budget: v.budget ? labelOf.budget(v.currency, v.budget) : "",
            timeline: TIMELINE_PHRASE[v.timeline] ?? "",
          }),
        );
      } catch {
        /* ignore */
      }
      const t = window.setTimeout(
        () => navigate(`/contact/thank-you?ref=${encodeURIComponent(state.ref)}`),
        prefersReducedMotion() ? 200 : 700,
      );
      return () => window.clearTimeout(t);
    }
    // v is read at the moment of success only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    const all = validateBrief({ ...v, consent });
    if (Object.keys(all).length) {
      e.preventDefault();
      setErrors(all);
      const first = ORDER.find((f) => all[f]);
      const el = first ? root.current?.querySelector<HTMLElement>(`[data-field="${first}"]`) : null;
      el?.focus();
      emote("dizzy");
      return;
    }
    // Otherwise the server action runs.
  };

  const firstError = ORDER.map((f) => errors[f]).find(Boolean);

  if (state.status === "success" && !done) {
    // No-JavaScript success (the page re-rendered with the action result).
    return (
      <div role="status" className="py-10">
        <h2 className="text-h2">Thank you, your note is with us.</h2>
        <p className="mt-3 text-ink-soft">We reply within 24 hours. Reference: {state.ref}</p>
        <TransitionLink
          href="/contact/thank-you"
          className="mt-6 inline-block underline underline-offset-4"
        >
          What happens next →
        </TransitionLink>
      </div>
    );
  }

  const pick = (
    kind: "types" | "budget" | "timeline",
    label: string,
    filled: boolean,
    menu: ReactNode,
    field: string,
  ) => (
    <span data-pick={kind} className="relative inline-block">
      <button
        type="button"
        data-field={field}
        aria-haspopup="true"
        aria-expanded={open === kind}
        data-invalid={errors[field] ? "" : undefined}
        onClick={(e) => {
          if (open !== kind) emote("curious", { toward: e.currentTarget });
          setOpen(open === kind ? null : kind);
        }}
        className={cn("letter-blank letter-pick", filled && "is-filled")}
      >
        {label}
      </button>
      {open === kind && menu}
    </span>
  );

  const menuKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-option]"),
    );
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown") items[(i + 1) % items.length]?.focus();
    else if (e.key === "ArrowUp") items[(i - 1 + items.length) % items.length]?.focus();
    else if (e.key === "Escape") {
      setOpen(null);
      (e.currentTarget.parentElement?.querySelector("button") as HTMLButtonElement | null)?.focus();
    } else return;
    e.preventDefault();
  };

  const typesMenu = (
    <div role="menu" onKeyDown={menuKeys} className="letter-menu">
      {PROJECT_TYPES.map((t) => {
        const on = v.projectTypes.includes(t.id);
        return (
          <button
            key={t.id}
            type="button"
            role="menuitemcheckbox"
            aria-checked={on}
            data-option=""
            onClick={() =>
              set(
                "projectTypes",
                on ? v.projectTypes.filter((x) => x !== t.id) : [...v.projectTypes, t.id],
              )
            }
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
  const budgetMenu = (
    <div role="menu" onKeyDown={menuKeys} className="letter-menu">
      <div className="letter-menu-seg" role="group" aria-label="Currency">
        {(["INR", "USD"] as Currency[]).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={v.currency === c}
            onClick={() => setV((x) => ({ ...x, currency: c, budget: "" }))}
          >
            {c}
          </button>
        ))}
      </div>
      {BUDGETS[v.currency].map((b) => (
        <button
          key={b.id}
          type="button"
          role="menuitemradio"
          aria-checked={v.budget === b.id}
          data-option=""
          onClick={() => {
            set("budget", b.id);
            emote("excited");
            setOpen(null);
          }}
        >
          {b.label}
        </button>
      ))}
    </div>
  );
  const timelineMenu = (
    <div role="menu" onKeyDown={menuKeys} className="letter-menu">
      {TIMELINES.map((t) => (
        <button
          key={t.id}
          type="button"
          role="menuitemradio"
          aria-checked={v.timeline === t.id}
          data-option=""
          onClick={() => {
            set("timeline", t.id);
            emote("excited");
            setOpen(null);
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  // A typed blank exactly as wide as its text (or its placeholder): a hidden copy of the
  // text sits in the same grid cell and sets the width (globals.css .letter-fit).
  const blank = (
    field: "name" | "company" | "about" | "email",
    placeholder: string,
    label: string,
    extra: Partial<InputHTMLAttributes<HTMLInputElement>> = {},
  ) => (
    <span className="letter-fit" data-text={v[field] || placeholder}>
      <input
        name={field}
        data-field={field}
        aria-label={label}
        aria-invalid={!!errors[field]}
        placeholder={placeholder}
        value={v[field]}
        onChange={(e) => set(field, e.target.value)}
        onFocus={(e) => emote("curious", { toward: e.currentTarget })}
        onBlur={(e) => {
          if (e.currentTarget.value.trim() && !cheered.current.has(field)) {
            cheered.current.add(field);
            emote("excited");
          } else emote("idle");
        }}
        size={1}
        className={cn("letter-blank", v[field].trim() && "is-filled")}
        {...extra}
      />
    </span>
  );

  return (
    <form
      ref={root}
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      aria-label="Project brief"
      className={cn("letter", done && "is-sent")}
    >
      <FormGuards />
      {/* What the menus chose, for the server action (JS only; without JS the selects post). */}
      {enhanced && (
        <>
          {v.projectTypes.map((t) => (
            <input key={t} type="hidden" name="projectTypes" value={t} />
          ))}
          <input type="hidden" name="currency" value={v.currency} />
          <input type="hidden" name="budget" value={v.budget} />
          <input type="hidden" name="timeline" value={v.timeline} />
        </>
      )}

      <div className="letter-note">
        <span className="text-ink-soft/70">Hi Pinnacle,</span> I&rsquo;m{" "}
        {blank("name", "your name", "Your name", { autoComplete: "name", maxLength: 120 })} from{" "}
        {blank("company", "company, optional", "Company (optional)", {
          autoComplete: "organization",
          maxLength: 120,
        })}
        . We want to build{" "}
        {enhanced ? (
          pick(
            "types",
            v.projectTypes.length ? typesPhrase(v.projectTypes) : "pick one or more",
            v.projectTypes.length > 0,
            typesMenu,
            "projectTypes",
          )
        ) : (
          <select
            name="projectTypes"
            multiple
            aria-label="What are you building?"
            className="letter-select"
          >
            {PROJECT_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        )}
        . It&rsquo;s{" "}
        {blank("about", "a few words about it: goals, audience", "About your project", {
          maxLength: 4000,
        })}
        . Our budget is around{" "}
        {enhanced ? (
          pick(
            "budget",
            v.budget ? labelOf.budget(v.currency, v.budget) : "a range",
            !!v.budget,
            budgetMenu,
            "budget",
          )
        ) : (
          <select name="budget" aria-label="Budget range" className="letter-select">
            <option value="">a range</option>
            {(["INR", "USD"] as Currency[]).map((c) => (
              <optgroup key={c} label={c}>
                {BUDGETS[c].map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        )}{" "}
        and we&rsquo;d like to launch{" "}
        {enhanced ? (
          pick(
            "timeline",
            TIMELINE_PHRASE[v.timeline] ?? "when?",
            !!v.timeline,
            timelineMenu,
            "timeline",
          )
        ) : (
          <select name="timeline" aria-label="Timeline" className="letter-select">
            <option value="">when?</option>
            {TIMELINES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        )}
        . You can reach me at{" "}
        {blank("email", "you@company.com", "Email", {
          type: "email",
          autoComplete: "email",
          maxLength: 120,
        })}
        .
      </div>

      <div className="letter-sign">
        <div className="grid gap-3">
          <label className="flex max-w-xl items-start gap-3 text-[0.9375rem] text-ink-soft">
            <input
              name="consent"
              type="checkbox"
              data-field="consent"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                setErrors((x) => ({ ...x, consent: undefined }));
              }}
              aria-invalid={!!errors.consent}
              className="mt-1 size-4 shrink-0 accent-[var(--pn-ink)]"
            />
            <span>
              I agree that Pinnacle Studios may use these details to reply to my enquiry, as
              described in the{" "}
              <TransitionLink href="/privacy" className="underline underline-offset-2">
                privacy policy
              </TransitionLink>
              . We never share them.
            </span>
          </label>
          <p role="alert" className="min-h-[1.5em] text-[0.9375rem] text-ink">
            {state.status === "error" && !state.errors ? state.message : firstError}
          </p>
        </div>
        <button
          type="submit"
          disabled={pending || done}
          data-cta="primary"
          data-cta-location="contact-brief"
          className="inline-flex h-12 items-center gap-2 rounded-md bg-accent px-6 text-[0.9375rem] font-semibold text-accent-ink transition-transform duration-200 ease-out-expo hover:-translate-y-0.5 active:scale-[0.97] disabled:opacity-60 motion-reduce:transition-none"
        >
          {pending ? "Sending…" : done ? "Sent" : "Send the note →"}
        </button>
      </div>
    </form>
  );
}
