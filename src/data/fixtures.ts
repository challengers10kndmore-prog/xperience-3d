import type { Manifest } from "./types";

const t = "2026-12-05T00:00:00.000Z";
export const fixtureManifest: Manifest = {
  version: 1,
  generated_at: t,
  maintenance: { enabled: false, message: null },
  data: {
    site_settings: {
      id: 1, hero_headline: "From the manifest.", hero_cues: {}, hero_sub: "sub", hero_cta_primary: "Explore the 3D reel", hero_cta_secondary: "Start a 3D project",
      credit_line: "An Xperience 3D production · Founded by Daniel Ogbeifun Osewe", tagline: "MODEL · LIGHT · RENDER", contact_email: "hi@example.com",
      whatsapp: null, seo_title: "t", seo_description: "d", og_image_url: null, maintenance: false, maintenance_message: null,
      stats: [], tools: [], copy: {}, layout: {}, updated_at: t,
    },
    projects: [
      {
        id: "p1", title: "AURA X1 Breakdown", slug: "aura-x1-breakdown", discipline: "modeling", category: "product-viz", subcategory: null, aspect_ratio: "16:9",
        duration_s: 19, description: "d", brief: "b", role: "r", result: "res", tools: ["Blender"], brand_id: null, is_featured: true, is_premium: true,
        premium_order: 1, is_xperience_original: true, sort_order: 1, published: true, video_url: "v/p1.mp4", poster_url: "p/p1.jpg",
        teaser_url: "t/p1.mp4", full_video_url: null, source_url: null, media_status: "published", media_synced_at: t, created_at: t, updated_at: t,
        caption: null, show_caption: false, cover_url: null, og_url: null,
        model_glb_url: null, wireframe_url: null, clay_url: null, poly_count: "94,600 quads", render_engine: "Blender Cycles", delivery_formats: [".blend", ".glb"], lighting_preset: "studio",
      },
      {
        id: "p2", title: "SVJ Unleashed", slug: "svj-unleashed", discipline: "rendering", category: "automotive", subcategory: null, aspect_ratio: "16:9",
        duration_s: 15, description: null, brief: null, role: null, result: null, tools: [], brand_id: null, is_featured: false, is_premium: false,
        premium_order: null, is_xperience_original: false, sort_order: 2, published: true, video_url: "v/p2.mp4", poster_url: "p/p2.jpg",
        teaser_url: null, full_video_url: "https://github.com/o/r/releases/download/m/p2.mp4", source_url: null, media_status: "published", media_synced_at: t, created_at: t, updated_at: t,
        caption: null, show_caption: false, cover_url: null, og_url: null,
        model_glb_url: null, wireframe_url: null, clay_url: null, poly_count: null, render_engine: null, delivery_formats: [], lighting_preset: "studio",
      },
    ],
    brands: [],
    section_media: [{ key: "hero", label: "Hero", prompt: null, desktop_url: "s/hero-desktop.mp4", mobile_url: "s/hero-mobile.mp4", poster_url: "s/hero-desktop.jpg", overlay_opacity: 0.5, frames: {}, published: true, media_status: "published", media_synced_at: t, created_at: t, updated_at: t }],
    testimonials: [],
    services: [],
    faqs: [],
    before_after: [],
  },
};
