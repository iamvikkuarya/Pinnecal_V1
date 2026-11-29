import type { Media, Project } from "../lib/cms/types";

/**
 * Real case studies (from the studio's Behance boards and brand decks). Shown on the live
 * site, and ahead of the demo projects in demo mode. Every fact here comes from the
 * boards themselves; `null` marks what the boards don't say.
 * Images: public/projects/<slug>/ (cut from the boards).
 */
const img = (slug: string, name: string, alt: string, width: number, height: number): Media => ({
  kind: "image",
  url: `/projects/${slug}/${name}.webp`,
  alt,
  width,
  height,
});

type Draft = Omit<
  Project,
  "liveUrl" | "testimonial" | "placeholder" | "preview" | "build" | "motion" | "results"
> & {
  build?: Project["build"];
  motion?: Media[];
};

const real = (p: Draft): Project => ({
  liveUrl: null,
  testimonial: null,
  placeholder: false,
  preview: p.hero,
  build: p.build ?? { text: [], highlights: [] },
  motion: p.motion ?? [],
  results: [],
  ...p,
});

export const realProjects: Project[] = [
  real({
    slug: "draw-five",
    title: "Where competition meets code",
    client: "Draw Five, MIT-WPU Esports",
    industry: "Gaming & esports",
    services: ["branding-motion", "ui-ux-design"],
    platforms: ["social", "print"],
    year: 2025,
    summary:
      "Brand identity, social media and event collateral for MIT-WPU's student-led esports and game-tech community. Built by five, fuelled by passion.",
    headlineResult: "One system for every screen, poster and stream",
    hero: img(
      "draw-five",
      "hero",
      "The Draw Five wordmark over an armoured gamer helmet in electric blue",
      1920,
      1080,
    ),
    glance: { timeline: "2025 – 2026", teamSize: null, techStack: [] },
    challenge: [
      "Draw Five is MIT-WPU's official student-led esports and gaming-tech organisation, founded by five gamers to blend elite competition, technology and creativity into one student-driven movement.",
      "It needed to stand out in a crowded college esports scene while speaking to gamers, coders, designers and the institute at once: an identity as sharp as a ranked match and as open as a campus club.",
    ],
    approach: [
      "A geometric D×V monogram, a high-voltage blue palette and a techno display face, extended into templates for every channel.",
      "“Draw” stands for bringing the gaming community together. The “V”, the Roman five, honours the five founders who started it all.",
    ],
    design: {
      text: [
        "High-voltage blue, black-out contrast. Electric blue carries the energy of the mark, periwinkle softens it for UI and social, and steel grey keeps information calm.",
      ],
      media: [
        img("draw-five", "lockup", "The Draw Five monogram and wordmark lockup on black", 804, 804),
        img("draw-five", "marks", "The D×V monogram in four colourways", 2000, 1125),
        img("draw-five", "palette", "Colour palette: periwinkle, black and steel grey", 1656, 1343),
        img(
          "draw-five",
          "departments",
          "Department badges: Core, HR, Operations, Sponsorship, Technical, Marketing",
          1728,
          1184,
        ),
      ],
    },
    build: {
      text: [
        "A recurring 9:16 story system for festivals and cultural moments: cinematic key art, the Draw Five lockup up top and a one-line gamer twist on every occasion.",
        "The “What is Draw V” launch carousel introduced the club, followed by a department badge series used for recruitment and team profiles.",
      ],
      highlights: [
        "Logo system, colour palette and typography",
        "Social templates, festive stories and recruitment posts",
        "Tournament broadcast and platform headers",
        "Pitch decks, stationery, merch and badges",
        "Full website design",
      ],
    },
    motion: [
      img(
        "draw-five",
        "stories",
        "Festive and cultural story series in the Draw Five style",
        1944,
        1094,
      ),
      img("draw-five", "launch", "The “What is Draw V” launch carousel", 1980, 1114),
    ],
    featured: true,
    order: 1,
  }),
  real({
    slug: "the-venture",
    title: "One eagle, one clear voice",
    client: "The Venture, MIT-WPU",
    industry: "Education",
    services: ["branding-motion", "ui-ux-design"],
    platforms: ["social", "print"],
    year: 2023,
    summary:
      "Your path to business excellence: a brand and social system for MIT-WPU's business council.",
    headlineResult: "One look across every story, post and printed page",
    hero: img("the-venture", "hero", "The Venture's eagle mark and wordmark on navy", 1920, 1070),
    glance: { timeline: "2023 – 2024", teamSize: null, techStack: [] },
    challenge: [
      "The Venture is the student business council of MIT World Peace University, Pune. It needed an identity that feels corporate enough for industry partners and energetic enough for students.",
      "A student council speaks to peers, faculty and consultancies at once. The brand had to carry workshops, recruitment drives, festive greetings and university milestones without changing character.",
    ],
    approach: [
      "A confident navy base, a single pink wing of energy and a calm grey, applied the same way across every story, post and printed page.",
      "An eagle in flight with a single pink feather, paired with a spaced-out wordmark. It reads as ambition first, institution second.",
    ],
    design: {
      text: [
        "Pink on navy, kept simple. Three brand colours plus white: navy leads and grounds every layout, pink is the spark for headlines and calls to action, and grey softens supporting surfaces. Poppins for headlines, Open Sans for support text.",
      ],
      media: [
        img(
          "the-venture",
          "logomark",
          "The eagle mark on white and reversed on navy, with usage rules",
          1920,
          1030,
        ),
        img(
          "the-venture",
          "palette-type",
          "Venture Pink, Venture Navy and Silver Grey, with Poppins and Open Sans",
          1920,
          1150,
        ),
        img("the-venture", "stationery", "Business card and memorandum letterhead", 1920, 1113),
        img(
          "the-venture",
          "feed",
          "Educational posts: budget, GST updates, CV and case-study explainers",
          1920,
          1080,
        ),
      ],
    },
    build: {
      text: [
        "Five stories, one family: workshops, recruitment, festive greetings, club partnerships and achievements. Every format flexes, but the frame (top bar, dual logos, pink footer) never moves.",
        "A repeatable story template keeps production fast and the feed consistent. Content changes; the structure doesn't. The identity carries into business cards and a memorandum letterhead, with the same navy base and a pink accent.",
      ],
      highlights: [
        "Navy header bar that signals an official Venture post",
        "Dual logo row: MIT-WPU on the left, The Venture on the right",
        "Poppins bold in pink for the hook, navy for the support line",
        "Logo guidelines, Instagram stories, educational posts and stationery",
        "Full website design",
      ],
    },
    motion: [
      img("the-venture", "stories", "Five story formats sharing one frame", 1920, 1100),
      img("the-venture", "swipe", "Stories in context on phones", 1920, 872),
      img("the-venture", "template", "The story template, labelled part by part", 1920, 1250),
    ],
    featured: true,
    order: 2,
  }),
  real({
    slug: "y20-conclave",
    title: "Shared Future: Youth in Democracy and Governance",
    client: "MIT World Peace University",
    industry: "Education",
    services: ["branding-motion"],
    platforms: ["event", "print"],
    year: 2023,
    summary:
      "Event identity and on-ground branding for the Y20 Conclave 2023, a one-day conference at MIT-WPU, Pune, under India's G20 presidency.",
    headlineResult: "A full event kit, from backdrop to badge",
    hero: img(
      "y20-conclave",
      "hero",
      "Y20 Conclave stage backdrop with the G20 India lotus emblem",
      2000,
      1342,
    ),
    glance: { timeline: "13 October 2023", teamSize: null, techStack: [] },
    challenge: [
      "The G20 Youth 20 (Y20) Summit brings together young professionals from G20 nations to devise policy solutions to pressing global issues.",
      "For the Y20 Conclave 2023, MIT World Peace University in Pune hosted a one-day conference on the theme “Shared Future: Youth in Democracy and Governance”, promoting democratic values and giving young people a role in shaping fair and inclusive governance.",
    ],
    approach: [
      "The event identity sits alongside the G20 India mark and the hosts' logos without competing with them: a warm saffron-to-orange gradient, the Y20 lockup and the theme line, “Vasudhaiva Kutumbakam: One Earth, One Family, One Future”.",
    ],
    design: {
      text: [
        "One system across every surface the guests see: the welcome banner, panelist standees, street flags, lanyards, ID cards and badges.",
      ],
      media: [
        img(
          "y20-conclave",
          "wordmark",
          "The Y20 Conclave wordmark and event introduction",
          2000,
          942,
        ),
        img("y20-conclave", "welcome", "Welcome banner introducing the panel", 2000, 1014),
        img("y20-conclave", "panelist", "Panelist standee", 2000, 1092),
        img("y20-conclave", "badges", "Y20 Conclave pin badges", 2000, 999),
      ],
    },
    motion: [
      img("y20-conclave", "flags", "Vertical street flags on campus", 2000, 1356),
      img("y20-conclave", "lanyard", "Lanyard and ID card", 2000, 840),
    ],
    featured: true,
    order: 3,
  }),
  real({
    slug: "food-crush",
    title: "A fast-food brand you can taste",
    client: "Food Crush",
    industry: "Food & hospitality",
    services: ["branding-motion"],
    platforms: ["print"],
    year: null,
    summary:
      "Logo, colour, type, a doodle pattern and packaging for Food Crush, a burger, fries and pizza brand.",
    headlineResult: "Logo to packaging in one bold system",
    hero: img(
      "food-crush",
      "hero",
      "The Food Crush logo: burger, fries and pizza beside the wordmark",
      1896,
      1067,
    ),
    glance: { timeline: null, teamSize: null, techStack: [] },
    challenge: [
      "A fast-food brand lives on the counter, the box and the feed. It needed a mark that reads instantly at any size and makes people hungry.",
    ],
    approach: [
      "A burger, fries and a slice of pizza grouped in a red badge, next to a chunky, playful wordmark set in Shrikhand. A horizontal lockup for signage and a stacked one for square spaces.",
    ],
    design: {
      text: [
        "Four colours: crush red (#E91D3C), charcoal (#232323), mustard (#FBB416) and cream (#F4E7C6). Shrikhand for display, Product Sans for body text, and a hand-drawn food doodle pattern that fills every empty surface.",
      ],
      media: [
        img("food-crush", "logo-stacked", "The stacked Food Crush logo", 1896, 1067),
        img(
          "food-crush",
          "palette",
          "Colour palette: E91D3C, 232323, FBB416 and F4E7C6",
          1896,
          1067,
        ),
        img("food-crush", "doodles", "The food doodle pattern on mustard", 1896, 1067),
        img("food-crush", "fries-cup", "Fries box and drink cup", 1896, 862),
      ],
    },
    motion: [img("food-crush", "pizza-box", "Food Crush pizza box", 1896, 1039)],
    featured: false,
    order: 4,
  }),
];
