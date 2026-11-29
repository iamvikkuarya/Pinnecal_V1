import type { TeamMember } from "../lib/cms/types";

/**
 * The real team (/about "Meet the guides"). Everyone does a bit of everything, so there
 * are no titles: each card has a short line for now (`line`, editable). Add a `photo`
 * (path under /public) when there are portraits; until then the card shows initials.
 */
const member = (n: number, id: string, name: string, line: string): TeamMember => ({
  id,
  name,
  role: "Guide",
  photo: null,
  funFact: line,
  socials: [],
  order: n,
  placeholder: false,
});

export const realTeam: TeamMember[] = [
  member(1, "saket-raja", "Saket Raja", "Sketches it, builds it, ships it."),
  member(2, "pranav-nigade", "Pranav Nigade", "Takes every climb from first call to launch day."),
  member(3, "vivek-kumar", "Vivek Kumar", "Designs the screens and writes the code behind them."),
];

/**
 * The summit register (/about): one entry per project reached, by year, from the case
 * studies' own dates (content/projects.ts).
 */
export const summitRegister: { year: string; text: string; sig: string }[] = [
  {
    year: "2023",
    text: "The Venture: a brand and social system for MIT-WPU's business council.",
    sig: "the rope team",
  },
  {
    year: "2023",
    text: "Y20 Conclave at MIT-WPU: a full event kit, from stage backdrop to badge.",
    sig: "the rope team",
  },
  {
    year: "2025",
    text: "Draw Five: identity, social and stream kit for MIT-WPU's esports community.",
    sig: "the rope team",
  },
];
