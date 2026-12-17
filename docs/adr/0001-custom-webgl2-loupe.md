# 0001. Custom WebGL2 Loupe with rAF DOM Reveal

Status: accepted

We need an interactive optical inspection lens with a calibrated metallic bezel, inner ticks, X-Ray wireframe mode, and circular reveal of hidden notes and invisible-ink letters without dragging Three.js into the client bundle or cluttering the hero with a resting magnifying-glass handle. We render an on-demand, handle-less WebGL2 optical reticle (with a 2D Canvas fallback) activated by press-and-hold or the bottom-right `Inspect` toggle, and broadcast active lens coordinates over a ref-backed subscriber to update `clip-path` reveals via `requestAnimationFrame`. This keeps hero visual hierarchy clean, eliminates resting occlusion, and avoids React re-renders during 120fps pointer movement; swapping to Three.js later would require rewriting the reticle renderer module.
