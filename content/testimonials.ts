import type { Testimonial } from "../lib/cms/types";

/**
 * Client quotes for the home "What climbers say" section: one slot per real project and
 * client. Fill in `quote` (the client's own words), `name` and `role`, then set
 * `approved: true`. Until then that client's panel shows its project, never a made-up
 * quote (a quote presented as a client's must be one they gave or signed off).
 */
type Draft = {
  projectSlug: string;
  company: string;
  /** Who should approve it, e.g. "Draw Five core team". */
  askFrom: string;
  quote: string | null;
  name: string | null;
  role: string | null;
  approved: boolean;
};

export const testimonialDrafts: Draft[] = [
  {
    projectSlug: "draw-five",
    company: "Draw Five, MIT-WPU Esports",
    askFrom: "Draw Five core team",
    quote: null, // TODO: the client's words, once you have them
    name: null,
    role: null,
    approved: false,
  },
  {
    projectSlug: "the-venture",
    company: "The Venture, MIT-WPU",
    askFrom: "The Venture council lead",
    quote: null, // TODO: the client's words, once you have them
    name: null,
    role: null,
    approved: false,
  },
  {
    projectSlug: "y20-conclave",
    company: "MIT World Peace University",
    askFrom: "Y20 Conclave organising team",
    quote: null, // TODO: the client's words, once you have them
    name: null,
    role: null,
    approved: false,
  },
  {
    projectSlug: "food-crush",
    company: "Food Crush",
    askFrom: "Food Crush owner",
    quote: null, // TODO: the client's words, once you have them
    name: null,
    role: null,
    approved: false,
  },
];

/**
 * Every client, in the shape the site uses. Quote, name and role only once approved;
 * until then the section shows that client's project instead of a quote.
 */
export const clientTestimonials: Testimonial[] = testimonialDrafts.map((d) => {
  const ok = d.approved && !!d.quote;
  return {
    id: `t-${d.projectSlug}`,
    quote: ok ? d.quote : null,
    name: ok ? d.name : null,
    role: ok ? d.role : null,
    company: d.company,
    photo: null,
    videoUrl: null,
    projectSlug: d.projectSlug,
    placeholder: false,
  };
});
