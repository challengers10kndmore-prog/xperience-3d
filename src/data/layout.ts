/** Home page sections Daniel can reorder / hide in admin > Website customization. The hero is always first, the footer last. */
export const HOME_SECTIONS = [
  { key: "work", label: "3D Archive (turning ring)", hint: "Every published 3D film and render on a turning 3D ring, with play / pause / next." },
  { key: "premium", label: "Selected 3D work (chapters)", hint: "3 to 6 flagship 3D productions as pinned full-screen chapters." },
  { key: "manifesto", label: "Manifesto", hint: "The 3D studio statement, revealed on scroll." },
  { key: "crafts", label: "Two crafts", hint: "3D Modeling & Products / 3D Environments & CGI split screen." },
  { key: "before-after", label: "Wireframe / Render Breakdowns", hint: "Draggable mesh topology vs final 4K render comparison slider." },
  { key: "process", label: "Process", hint: "The five 3D production passes from brief to final render." },
  { key: "toolkit", label: "3D Toolkit", hint: "Modeling & rendering pipeline marquees." },
  { key: "proof", label: "Proof", hint: "Stats, brands and verified client reviews." },
  { key: "services", label: "Services", hint: "3D production packages and deliverables." },
  { key: "faq", label: "FAQ", hint: "3D workflow, source file and turnaround FAQs." },
  { key: "contact", label: "Contact (finale)", hint: "Call to action and direct project inquiry form." },
] as const;

export type SectionKey = (typeof HOME_SECTIONS)[number]["key"];
export type Layout = { order?: string[]; hidden?: string[] };

export const DEFAULT_ORDER: SectionKey[] = ["work", "before-after", "premium", "crafts", "manifesto", "process", "toolkit", "proof", "services", "faq", "contact"];
const KNOWN = new Set<string>(HOME_SECTIONS.map((s) => s.key));

/** Saved order first (unknown keys dropped), then any sections added since, at the end. */
export function orderedSections(layout?: Layout | null): SectionKey[] {
  const saved = (layout?.order ?? []).filter((k) => KNOWN.has(k)) as SectionKey[];
  const out = [...new Set(saved)];
  for (const k of DEFAULT_ORDER) if (!out.includes(k)) out.push(k);
  return out;
}

export function visibleSections(layout?: Layout | null): SectionKey[] {
  const hidden = new Set(layout?.hidden ?? []);
  return orderedSections(layout).filter((k) => !hidden.has(k));
}
