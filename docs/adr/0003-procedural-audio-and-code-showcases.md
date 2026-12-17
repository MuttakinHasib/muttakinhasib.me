# 0003. Procedural Web Audio and Code-Built Showcases

Status: accepted

To eliminate static image and audio assets while making every engineering showcase authentic and inspectable, all 16 UI sound effects are synthesized lazily via the Web Audio API (`src/lib/sound.ts`) and every showcase, capability widget, and note diagram is built interactively in HTML, CSS, SVG, and Canvas. Zero `.mp3`, `.wav`, or recycled raster assets are shipped in `public/` (aside from the resume PDF). Replacing code-built showcases with static media later would sacrifice live interactivity and X-Ray inspectability.
