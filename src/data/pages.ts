/** Standalone pages, one per home section (plus the 3D discipline pages). */
export const PAGES = [
  { path: "/work", label: "Work", eyebrow: "3D Portfolio", title: "3D Archive", intro: "Every published 3D model, product render, architectural visualization and CGI film.", media: "library", header: true },
  { path: "/selected-work", label: "Selected", eyebrow: "Flagship 3D", title: "Selected 3D work", intro: "The flagship renders and commercials I'd show first, with full technical specs.", media: "premium-intro", header: true },
  { path: "/services", label: "Services", eyebrow: "3D Production", title: "Services", intro: "Clear 3D offers, clear turnaround, clean source files.", media: "service-ai-ad", header: true },
  { path: "/process", label: "Process", eyebrow: "3D Pipeline", title: "Process", intro: "From reference photos or CAD to 4K render, in five passes.", media: "process", header: true },
  { path: "/about", label: "About", eyebrow: "Xperience 3D", title: "About", intro: "Clean topology underneath. Photoreal cinema on top.", media: "manifesto", header: true },
  { path: "/clients", label: "Clients", eyebrow: "Proof", title: "Clients", intro: "Buyers don't hire a render button. They hire realism that converts.", media: "proof", header: true },
  { path: "/before-after", label: "Breakdowns", eyebrow: "Mesh in, photoreal out", title: "Wireframe / Render", intro: "Compare underlying edge topology against the final lit 4K render.", media: "crafts-editing", header: false },
  { path: "/toolkit", label: "Toolkit", eyebrow: "The 3D Pipeline", title: "Toolkit", intro: "Precision modeling and PBR texturing paired with cinema-grade rendering.", media: "toolkit", header: false },
  { path: "/faq", label: "FAQ", eyebrow: "Questions", title: "FAQ", intro: "Source files, formats, topology checks, turnaround and revisions.", media: "finale", header: false },
  { path: "/contact", label: "Contact", eyebrow: "Start a 3D project", title: "Contact", intro: "Have a product, space or concept? Let's render it real.", media: "finale", header: false },
] as const;

export type PagePath = (typeof PAGES)[number]["path"];
export const pageByPath = (p: string) => PAGES.find((x) => x.path === p);
