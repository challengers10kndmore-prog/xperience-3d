// Bundled showcase stand-ins shown when a fresh Supabase database has no published projects yet.
// Uses Daniel's 6 real 3D studio renders so Xperience 3D launches production-ready from day one.
import type { Project } from "./types";
import { bundledProjects } from "./defaults";

export type SiteProject = Project & { placeholder?: boolean };

export const placeholderProjects: SiteProject[] = bundledProjects.map((p) => ({ ...p }));

export function siteProjects(projects: Project[]): SiteProject[] {
  const real = projects.filter((p) => p.video_url || p.poster_url || p.model_glb_url);
  return real.length ? real : placeholderProjects;
}

export const premiumOf = (ps: SiteProject[]) =>
  ps.filter((p) => p.is_premium).sort((a, b) => (a.premium_order ?? 99) - (b.premium_order ?? 99)).slice(0, 6);

export const featuredOf = (ps: SiteProject[]) => ps.filter((p) => p.is_featured).slice(0, 7);

/** Stable hue pair per project for generated poster art. */
export function artFor(id: string, discipline: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = discipline === "modeling" ? "#2F6BFF" : "#C84BFF";
  const angle = h % 360;
  const x = 20 + (h % 60), y = 20 + ((h >> 3) % 60);
  return `radial-gradient(70% 60% at ${x}% ${y}%, ${a}66, transparent 70%), radial-gradient(60% 50% at ${100 - x}% ${100 - y}%, #7C3AED55, transparent 70%), linear-gradient(${angle}deg, #100E1A, #07060D)`;
}
