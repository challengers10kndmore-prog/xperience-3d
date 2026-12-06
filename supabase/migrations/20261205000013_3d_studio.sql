-- Xperience 3D: 3D Modeling, .GLB Interactive Viewport & Multi-Pass Breakdown Extensions
alter table public.projects
  add column if not exists model_glb_url text,
  add column if not exists wireframe_url text,
  add column if not exists clay_url text,
  add column if not exists poly_count text,
  add column if not exists render_engine text,
  add column if not exists delivery_formats text[] not null default '{}',
  add column if not exists lighting_preset text not null default 'studio';

comment on column public.projects.model_glb_url is 'Optional Draco-compressed .glb/.gltf model served in the interactive 3D viewport.';
comment on column public.projects.wireframe_url is 'Wireframe / quad-topology pass image or video for breakdown comparisons.';
comment on column public.projects.clay_url is 'Clay / Matcap lighting pass image or video.';
comment on column public.projects.delivery_formats is 'Deliverable 3D formats shown on the project spec strip (e.g. .blend, .glb, .fbx, 4K MP4).';
