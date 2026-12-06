-- Xperience 3D: initial studio seed (editable anytime in /admin)
insert into public.site_settings (id, hero_headline, hero_sub, hero_cta_primary, hero_cta_secondary, credit_line, tagline,
  contact_email, whatsapp, seo_title, seo_description, maintenance, maintenance_message, stats, tools, copy)
values (1,
  'Form, lit and rendered to sell.',
  'I''m Daniel Ogbeifun Osewe. I craft clean-topology 3D models, photoreal product CGI, architectural interiors and 3D commercials built to sell before anything is manufactured.',
  'Explore the 3D reel', 'Start a 3D project',
  'An Xperience 3D production · Founded by Daniel Ogbeifun Osewe',
  'MODEL · LIGHT · RENDER',
  null, null,
  'Xperience 3D | 3D Modeling, Product CGI & Architectural Visualization by Daniel Ogbeifun Osewe',
  'Photorealistic 3D product renders, architectural interiors, automotive CGI and 3D commercials by Daniel Ogbeifun Osewe at Xperience 3D.',
  false, 'Rendering a few final frames. Back very soon.',
  '[
    {"key":"renders","label":"4K CGI deliverables","value":40,"suffix":"+"},
    {"key":"industries","label":"3D verticals","value":6,"suffix":""},
    {"key":"turnaround","label":"Avg. turnaround","value":4,"suffix":" days"},
    {"key":"rating","label":"Client satisfaction","value":100,"suffix":"%"}
  ]'::jsonb,
  '[
    {"name":"Blender","group":"modeling"},{"name":"Cinema 4D","group":"modeling"},{"name":"Substance 3D","group":"modeling"},
    {"name":"Three.js","group":"modeling"},{"name":"ZBrush","group":"modeling"},
    {"name":"Cycles","group":"rendering"},{"name":"Octane","group":"rendering"},{"name":"After Effects","group":"rendering"},
    {"name":"DaVinci Resolve","group":"rendering"},{"name":"Unreal Engine","group":"rendering"}
  ]'::jsonb,
  '{
    "manifesto":{"text":"A 3D render is only as strong as its geometry.\nLighting exposes every shortcut.\nMaterials decide whether buyers believe it.\nClean topology underneath. Photoreal cinema on top.\nThis is Xperience 3D."},
    "premium":{"headline":"Selected 3D work.","sub":"Flagship commercials, product breakdowns and architectural lighting studies with full technical specs."},
    "crafts":{"headline":"Two crafts. One pipeline.","ai":"Hard-surface product models, exploded hardware assemblies, luxury packaging and print-ready CAD built with clean quad topology.","editing":"Photoreal architectural interiors, automotive CGI, smart-lighting studies and full 3D commercial direction ready for broadcast and web."},
    "beforeAfter":{"headline":"Mesh in. Photoreal out.","sub":"Drag across to compare underlying geometry and edge topology against the final lit 4K render."},
    "library":{"headline":"The 3D archive.","sub":"Spin the studio ring or filter by discipline, industry and format."},
    "process":{"headline":"From reference to 4K render, in five passes.","steps":[
      {"title":"Brief & references","text":"Send product photos, CAD drawings, floor plans or dimensions. We lock angles, scale and deliverable formats up front."},
      {"title":"Blockout & topology","text":"Clean quad geometry modeled to real-world scale. You approve silhouettes and camera framing in clay before shading starts."},
      {"title":"Shaders & materials","text":"Physically based glass, brushed aluminum, walnut wood, marble, leather stitching and custom foil labels built for close-ups."},
      {"title":"Lighting & animation","text":"Calibrated studio softboxes, architectural Kelvin profiles or dynamic camera paths rendered in Cycles with natural depth."},
      {"title":"Grade & delivery","text":"Color-finished 4K stills, ready-to-run MP4 commercials, and organized .blend, .glb, .fbx or .stl source files."}]},
    "toolkit":{"headline":"The 3D pipeline.","sub":"Precision modeling and PBR texturing on the left, cinema-grade rendering and compositing on the right."},
    "proof":{"headline":"Buyers don''t hire a render button. They hire realism that converts."},
    "services":{"headline":"3D production offers."},
    "faq":{"headline":"3D production FAQs."},
    "finale":{"headline":"Have a product, space or concept? Let''s render it real.","cta":"Start a 3D project"}
  }'::jsonb)
on conflict (id) do nothing;

insert into public.services (slug, title, description, included, turnaround, price_from, sort_order) values
  ('product-viz', '3D Product Modeling & 4K Renders', 'Photorealistic e-commerce hero stills, exploded hardware views and studio turntable loops built from photos or CAD.',
    array['Clean quad 3D modeling','4K PBR shaders & label mapping','Studio hero stills + transparent PNGs','Source .blend / .glb / .fbx files'], '2–4 days', '$250', 1),
  ('archviz', 'Architectural & Interior Visualization', 'Luxury kitchens, villas, exterior elevations and realistic Kelvin lighting demonstrations built from floor plans.',
    array['Full interior or exterior modeling','Daylight, dusk & custom Kelvin lighting','4K architectural stills or walkthroughs','Material & finish variations'], '4–7 days', '$450', 2),
  ('cgi-ads', '3D Product Commercials & CGI Ads', 'High-impact 15–30s 3D launch commercials, exploded-view reveals and naked-eye LED animations with sound and grade.',
    array['Storyboard & camera blockout','3D animation & fluid/particle FX','Cinema color grade & sound design','16:9, 9:16 & custom LED exports'], '5–10 days', '$500', 3),
  ('web-cad', 'Interactive Web .GLB & Print-Ready Assets', 'Optimized Draco .GLB models for Three.js/Shopify 3D viewers and watertight manifold .STL models for prototyping.',
    array['Clean low/mid-poly retopology','Baked PBR texture maps','Draco .glb web optimization','Manifold .stl / .step checks'], '2–5 days', '$200', 4)
on conflict (slug) do nothing;

insert into public.faqs (question, answer, sort_order) values
  ('What do you need from me to start a 3D project?', 'Product photos from a few angles, rough dimensions, label artwork, or 2D floor plans/CAD drawings are all I need to model accurately.', 1),
  ('Do I receive the 3D source files as well as final renders?', 'Yes. Depending on your project, you receive organized .blend, .fbx, .obj, web-ready .glb, or 3D-printable .stl files alongside 4K stills and MP4s.', 2),
  ('How do I know the model is genuine 3D and not AI-generated?', 'Every project goes through a clay and wireframe approval pass first, so you inspect real geometry, scale and camera angles before final rendering.', 3),
  ('How long does a 3D render or commercial take?', 'Product stills and turntables typically ship in 2–4 days; full architectural interiors or 15–30s 3D commercials take 5–10 days.', 4),
  ('Can you match exact brand colors, glass, wood or lighting temperatures?', 'Yes. I calibrate shaders to real physical values—including exact Pantone/HEX brand labels and architectural Kelvin lighting profiles (e.g. 2700K–5000K).', 5);

insert into public.brands (slug, name, line, sort_order) values
  ('xanctum', 'Xanctum', '3D brand visuals and commercial product direction', 1),
  ('jobcondi', 'Jobcondi', 'Motion identity and product launch visuals', 2),
  ('xpers-streaming', 'Xpers Streaming', '3D broadcast motion and launch trailers', 3)
on conflict (slug) do nothing;

insert into public.section_media (key, label, prompt) values
  ('hero','Hero 3D Backdrop','Dark architectural studio floor with subtle volumetric rim light.'),
  ('manifesto','Manifesto','Wireframe geometry dissolving into photoreal lit surfaces.'),
  ('premium-intro','Selected 3D Work','Dark studio cyclorama with dramatic rim lighting.'),
  ('crafts-ai','Two Crafts: 3D Modeling & Products','Exploded hardware product geometry under cool cyan studio rim lighting.'),
  ('crafts-editing','Two Crafts: 3D Environments & CGI','Warm architectural interior and automotive CGI cinematics.'),
  ('library','3D Archive','Studio cyclorama grid with floating 3D renders.'),
  ('process','Process','Clay mesh transitioning through PBR shading into final lit render.'),
  ('toolkit','Toolkit','Blender, Cycles and Substance shader spheres rotating in dark studio.'),
  ('proof','Proof','Dark luxury architectural interior in soft bokeh.'),
  ('service-ai-ad','Service: Product Viz','4K studio product turntable.'),
  ('service-music','Service: ArchViz','Warm architectural lighting sweep.'),
  ('service-social','Service: CGI Ads','Exploded-view commercial reveal.'),
  ('service-longform','Service: Web .GLB / CAD','Wireframe to PBR shaded mesh rotation.'),
  ('finale','Finale','Dark studio horizon with subtle volumetric glow.')
on conflict (key) do nothing;
