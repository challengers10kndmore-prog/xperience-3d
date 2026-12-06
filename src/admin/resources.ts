import type { AnyRow } from "./db";

export type FieldDef =
  | { name: string; label: string; type: "text" | "textarea" | "url" | "email" | "number"; help?: string; placeholder?: string; required?: boolean }
  | { name: string; label: string; type: "bool"; help?: string }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; help?: string }
  | { name: string; label: string; type: "tags"; help?: string }
  | { name: string; label: string; type: "brand"; help?: string }
  | { name: string; label: string; type: "media"; accept: "video" | "image" | "model" | "any"; loop?: boolean; help?: string };

export type Resource = {
  key: string;
  table: string;
  pk: "id" | "key";
  title: string;
  singular: string;
  description?: string;
  fields: FieldDef[];
  summary: (r: AnyRow) => { primary: string; secondary?: string; thumb?: string | null };
  sortable?: boolean;
  canCreate?: boolean;
  canDelete?: boolean;
  hasMedia?: boolean;
  defaults?: () => AnyRow;
};

export const DISCIPLINES = [
  { value: "modeling", label: "3D Modeling & Products" },
  { value: "rendering", label: "3D Environments & CGI" },
];
export const LIGHTING_PRESETS = [
  { value: "studio", label: "Studio Dark (Product)" },
  { value: "sunset", label: "Warm Interior / Sunset" },
  { value: "rim", label: "Automotive / Neon Rim" },
  { value: "daylight", label: "Physical Daylight" },
];
export const ASPECTS = ["16:9", "9:16", "1:1", "4:5", "21:9"].map((v) => ({ value: v, label: v }));
export const CATEGORIES: Record<string, string[]> = {
  modeling: ["product-viz", "luxury-goods", "exploded-views", "cad-print", "packaging"],
  rendering: ["archviz", "automotive", "lighting-studies", "environments", "naked-eye-led", "commercials"],
};

const str = (v: unknown) => (v == null ? "" : String(v));

export const resources: Resource[] = [
  {
    key: "projects", table: "projects", pk: "id", title: "3D Projects", singular: "3D project", hasMedia: true, sortable: true, canCreate: true, canDelete: true,
    description: "Every 3D model, render and CGI film in your archive. Upload videos, 4K posters, wireframe passes or interactive .GLB models—everything syncs to the CDN automatically.",
    summary: (r) => ({
      primary: str(r.title),
      secondary: `${r.discipline === "modeling" ? "3D Modeling" : "CGI & ArchViz"}${r.category ? ` · ${r.category}` : ""}${r.model_glb_url ? " · .GLB" : ""}${r.is_premium ? " · Premium" : ""}${r.is_featured ? " · Hero" : ""}`,
      thumb: r.poster_url as string | null,
    }),
    defaults: () => ({ discipline: "modeling", aspect_ratio: "16:9", lighting_preset: "studio", published: false, tools: ["Blender", "Cycles"], delivery_formats: [".blend", "4K MP4"], media_status: "published" }),
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug (URL name for /p/:slug)", type: "text", help: "Leave empty to generate automatically from the title." },
      { name: "discipline", label: "3D Discipline", type: "select", options: DISCIPLINES },
      { name: "category", label: "Category", type: "text", help: "e.g. product-viz, archviz, automotive, lighting-studies, luxury-goods, environments" },
      { name: "subcategory", label: "Sub-category / industry", type: "text" },
      { name: "aspect_ratio", label: "Aspect Ratio", type: "select", options: ASPECTS },
      { name: "video_url", label: "3D Render / Commercial Video (MP4/MOV)", type: "media", accept: "video" },
      { name: "source_url", label: "…or a Google Drive link", type: "url", help: "Paste a Drive link (shared as “Anyone with the link”). Generates preview + poster and streams full quality from Drive." },
      { name: "poster_url", label: "Hero Render Still / Poster (4K JPG/PNG/WebP)", type: "media", accept: "image" },
      { name: "model_glb_url", label: "Interactive 3D Model (.GLB / .GLTF)", type: "media", accept: "model", help: "Optional Draco-compressed .glb export from Blender. Enables live 360° orbit + Wireframe/Clay toggles on /p/:slug and Hero 3D Lab." },
      { name: "wireframe_url", label: "Wireframe / Topology Pass (Image or Video)", type: "media", accept: "any", help: "Proves genuine clean quad geometry inside the project inspector." },
      { name: "clay_url", label: "Clay / Matcap Pass (Optional Image or Video)", type: "media", accept: "any" },
      { name: "poly_count", label: "Topology / Poly Count", type: "text", placeholder: "e.g. 94,600 quads" },
      { name: "render_engine", label: "Render Engine", type: "text", placeholder: "e.g. Blender Cycles" },
      { name: "delivery_formats", label: "Deliverable Formats", type: "tags", help: "e.g. .blend, .glb, .fbx, .stl, 4K PNG, MP4" },
      { name: "lighting_preset", label: "3D Viewport Lighting Preset", type: "select", options: LIGHTING_PRESETS },
      { name: "caption", label: "Caption (one line, ~90 chars)", type: "text", help: "Shown on preview cards and Freelancer link previews." },
      { name: "show_caption", label: "Show caption on poster", type: "bool" },
      { name: "full_video_url", label: "Master / 4K download link (optional)", type: "url" },
      { name: "duration_s", label: "Duration (seconds, auto-filled)", type: "number" },
      { name: "description", label: "Short description", type: "textarea" },
      { name: "brief", label: "Brief", type: "textarea" },
      { name: "role", label: "3D Pipeline Role", type: "textarea" },
      { name: "result", label: "Outcome", type: "textarea" },
      { name: "tools", label: "3D Software & Tools", type: "tags" },
      { name: "brand_id", label: "Client brand", type: "brand" },
      { name: "is_xperience_original", label: "Xperience 3D Original", type: "bool" },
      { name: "is_featured", label: "Featured (Hero Cinema Reel & 3D Lab)", type: "bool" },
      { name: "is_premium", label: "Selected 3D Work (Full-screen chapter)", type: "bool" },
      { name: "published", label: "Published", type: "bool" },
    ],
  },
  {
    key: "section-media", table: "section_media", pk: "key", title: "Section media", singular: "section video", hasMedia: true,
    description: "Background loops behind each section (8–10 s, seamless, no audio). Upload a 16:9 desktop and 9:16 mobile version of each.",
    summary: (r) => ({ primary: str(r.label || r.key), secondary: `${r.desktop_url ? "Desktop ✓" : "Desktop: default"} · ${r.mobile_url ? "Mobile ✓" : "Mobile: default"}`, thumb: r.poster_url as string | null }),
    fields: [
      { name: "label", label: "Label", type: "text" },
      { name: "desktop_url", label: "Desktop loop (16:9)", type: "media", accept: "video", loop: true },
      { name: "mobile_url", label: "Mobile loop (9:16)", type: "media", accept: "video", loop: true },
      { name: "poster_url", label: "Poster image (optional)", type: "media", accept: "image" },
      { name: "overlay_opacity", label: "Dark overlay (0 to 1)", type: "number", help: "Higher = darker. Keeps text readable." },
      { name: "prompt", label: "Notes / scene reference", type: "textarea" },
      { name: "published", label: "Show loop", type: "bool" },
    ],
  },
  {
    key: "brands", table: "brands", pk: "id", title: "Brands", singular: "brand", hasMedia: true, sortable: true, canCreate: true, canDelete: true,
    description: "The “Trusted by” wall. Transparent PNG or SVG logos.",
    summary: (r) => ({ primary: str(r.name), secondary: str(r.line), thumb: r.logo_url as string | null }),
    defaults: () => ({ published: true, media_status: "published" }),
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text" },
      { name: "line", label: "What we built", type: "text" },
      { name: "website", label: "Website", type: "url" },
      { name: "logo_url", label: "Logo (transparent PNG or SVG)", type: "media", accept: "image" },
      { name: "published", label: "Published", type: "bool" },
    ],
  },
  {
    key: "testimonials", table: "testimonials", pk: "id", title: "Testimonials", singular: "testimonial", hasMedia: true, sortable: true, canCreate: true, canDelete: true,
    summary: (r) => ({ primary: str(r.name), secondary: [r.role, r.company].filter(Boolean).join(", "), thumb: r.poster_url as string | null }),
    defaults: () => ({ published: false, media_status: "published" }),
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Role", type: "text" },
      { name: "company", label: "Company / Location", type: "text" },
      { name: "brand_id", label: "Brand", type: "brand" },
      { name: "quote", label: "Quote", type: "textarea" },
      { name: "video_url", label: "Video testimonial (optional)", type: "media", accept: "video" },
      { name: "published", label: "Published", type: "bool" },
    ],
  },
  {
    key: "services", table: "services", pk: "id", title: "Services", singular: "service", hasMedia: true, sortable: true, canCreate: true, canDelete: true,
    summary: (r) => ({ primary: str(r.title), secondary: `${str(r.turnaround) || "—"} · from ${str(r.price_from) || "—"}`, thumb: r.poster_url as string | null }),
    defaults: () => ({ published: true, included: [], media_status: "published" }),
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "included", label: "What's included", type: "tags" },
      { name: "turnaround", label: "Typical turnaround", type: "text", placeholder: "e.g. 2–4 days" },
      { name: "price_from", label: "From price (optional)", type: "text", placeholder: "e.g. $250" },
      { name: "loop_url", label: "Hover loop (3–10 s)", type: "media", accept: "video", loop: true },
      { name: "published", label: "Published", type: "bool" },
    ],
  },
  {
    key: "faqs", table: "faqs", pk: "id", title: "FAQs", singular: "FAQ", sortable: true, canCreate: true, canDelete: true,
    summary: (r) => ({ primary: str(r.question), secondary: str(r.answer).slice(0, 90) }),
    defaults: () => ({ published: true }),
    fields: [
      { name: "question", label: "Question", type: "text", required: true },
      { name: "answer", label: "Answer", type: "textarea", required: true },
      { name: "published", label: "Published", type: "bool" },
    ],
  },
  {
    key: "before-after", table: "before_after", pk: "id", title: "Wireframe / Render", singular: "breakdown pair", hasMedia: true, sortable: true, canCreate: true, canDelete: true,
    description: "Wireframe / Clay vs Final Render comparison sliders. Supports both 4K still images (JPG/PNG/WebP) and synced turnarounds (MP4).",
    summary: (r) => ({ primary: str(r.title), secondary: str(r.label), thumb: r.poster_url as string | null }),
    defaults: () => ({ published: false, media_status: "published" }),
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "label", label: "Tab label", type: "text", placeholder: "e.g. Automotive CGI / ArchViz Interior" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "before_url", label: "Before (Wireframe / Clay / Sketch — Image or Video)", type: "media", accept: "any", loop: true },
      { name: "after_url", label: "After (Final 4K Render — Image or Video)", type: "media", accept: "any", loop: true },
      { name: "published", label: "Published", type: "bool" },
    ],
  },
];

export const resourceByKey = (k: string) => resources.find((r) => r.key === k);
