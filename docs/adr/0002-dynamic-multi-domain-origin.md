# 0002. Dynamic Multi-Domain Origin Resolution

Status: accepted

The portfolio is served across four owned domains (`muttakinhasib.com`, `muttakinhasib.me`, `muttakin.com`, `muttakin.me`) and must reflect the active request origin in `metadataBase`, Open Graph URLs, `sitemap.xml`, and `robots.txt`. We read `x-forwarded-host` / `host` in `getRequestOrigin()` validated against an explicit host allowlist (plus `localhost` and `*.vercel.app`) and disable `cacheComponents` and `partialPrefetching` in `next.config.ts`. Next.js 16.5 `cacheComponents` blocks `headers()` inside root `generateMetadata` on framework routes (`/_not-found`) and requires `partialPrefetching` to be off when disabled; re-enabling `cacheComponents` later would require pinning a single build-time origin.
