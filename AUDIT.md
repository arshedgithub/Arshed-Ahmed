# Audit: arshedahmed.com

Status: **Phase 0 is incomplete.** The live-site checks and code review below are done. The local build fails on this
machine, so Lighthouse and axe baselines have not been recorded yet.

Measured 2026-11-05, on branch `feat/premium-polish` at `c2a1629`, which is `a706f7c` plus the language dialog.

## Blocker: the local build fails

`next build` failed twice with the same error:

```
Node.js subprocess crashed while evaluating loaders [@tailwindcss/turbopack]
Node.js process exited with exit code: 0xc0000409
```

| Resource | Reading |
| --- | --- |
| Disk free on C: | 397 MB at the start, about 200 MB after the failed attempts (238 GB drive) |
| Memory commit free | 364 MB to 1.6 GB of 31.7 GB |
| Chrome | 112 processes using 8.7 GB |

Running the Tailwind scan and compile on their own succeeds, so `globals.css` is probably not the cause. The likely
cause is memory: the page file cannot grow on a full disk, and PowerShell and `npm install` also crashed or ran out of
memory during this session. This has not been proven, and a build after freeing resources will confirm it.

## Live site: redirects, status codes and cache headers

| URL | Status | Target or cache |
| --- | --- | --- |
| `https://arshedahmed.com/` | 308 | `https://www.arshedahmed.com/` |
| `https://arshedahmed.com/ar` | 308 | `https://www.arshedahmed.com/ar` |
| `https://arshedahmed.com/ar/` | 308 | `https://www.arshedahmed.com/ar/`, which then redirects again (2 hops) |
| `https://arshedahmed.com/sitemap.xml` | 308 | `https://www.arshedahmed.com/sitemap.xml` |
| `https://arshedahmed.com/robots.txt` | 308 | `https://www.arshedahmed.com/robots.txt` |
| `https://www.arshedahmed.com/` | 200 | `x-vercel-cache: HIT`, `age: 21832` |
| `https://www.arshedahmed.com/ar` | 200 | `x-vercel-cache: HIT`, `age: 21829` |
| `https://www.arshedahmed.com/ar/` | 308 | `/ar` |
| `https://www.arshedahmed.com/projects/slmarket` | 200 | `x-vercel-cache: HIT`, `age: 2899` |
| `https://www.arshedahmed.com/projects/slmarket/` | 308 | `/projects/slmarket` |
| `https://www.arshedahmed.com/ar/projects/slmarket` | 200 | `x-vercel-cache: HIT`, `age: 13672` |
| `https://www.arshedahmed.com/sitemap.xml` | 200 | `x-vercel-cache: MISS`, `age: 0` |
| `https://www.arshedahmed.com/robots.txt` | 200 | `x-vercel-cache: MISS`, `age: 0` |
| `https://www.arshedahmed.com/nope` | 404 | English 404 |
| `https://www.arshedahmed.com/ar/nope` | 404 | Arabic 404 route |

- HTML pages send `cache-control: public, max-age=0, must-revalidate` and `x-nextjs-stale-time: 300`.
- The only security header seen is `strict-transport-security: max-age=63072000`, which Vercel adds. There is no CSP,
  `X-Content-Type-Options`, `Referrer-Policy` or `Permissions-Policy`.

## Findings

### Canonical host

Canonical, hreflang, `og:url`, the sitemap and robots.txt all point at the apex, but the apex redirects to www with a
308. Search engines are therefore sent to a canonical URL that redirects away. The code is already consistent; the
remaining fix is in the Vercel domain settings. A redirect in code would loop until that setting is changed.

### Homepage freshness

The staleness **could not be reproduced**:

- The home page, Arabic home page and SLMarket case study all carry the same build ID, `j50wHVjs70oM7Lv4FAIWD`.
- The live English home page contains "Ajman" and the language switcher.
- HTML has `max-age=0, must-revalidate`, so browsers revalidate each load.
- The different `age` values are per-route CDN entries, not different builds.
- The Ajman text was first committed at 07:30 +04:00 on 2026-11-05 (`a706f7c`). The home page's `age` puts its cache
  entry at about 07:50 +04:00, so a view before that deploy would have shown the older page.

Most likely explanation, not proven: the page was viewed before that deploy, or from a cached client copy. On phones
the switcher is also hidden inside the menu, which can look like it is missing.

**Related risk:** `origin/main` (`782ea4e`) has no Arabic or `next-intl` code, yet production serves it. Production is
therefore not built from the current `main`. Check the production branch in Vercel; merging or pushing to the wrong
branch could change what is live.

### Metadata lengths

| Page | Title | Description |
| --- | --- | --- |
| EN home | 54 | 155 |
| EN slmarket | 59 | **157** |
| EN ai-business-support-saas | 54 | **156** |
| EN ai-cv-builder | 55 | **159** |
| EN whatsapp-ai-order-bot | 60 | 146 |
| AR home | 58 | 151 |
| AR slmarket | 55 | 140 |
| AR ai-business-support-saas | 55 | 138 |
| AR ai-cv-builder | 59 | 150 |
| AR whatsapp-ai-order-bot | 59 | 130 |

The requested English home title is **64 characters**, above the 60-character limit in the same brief.

### Sitemap

It has 10 URLs with `xhtml:link` alternates. All 10 share one `lastmod`, because every page's sources include
`messages` and `src/lib/site.ts`.

### Content that conflicts with the verified claims

- The proof strip says "3 SaaS products", "3 products launched solo" and "4+ years". The verified claim is 2 products
  shipped solo.
- The Arabic switcher label is `EN`, not `English`.

### Bugs found in the code

- `src/lib/contact-schema.ts`: `_gotcha` uses `.max(0)`, so a filled honeypot fails validation. The "pretend it worked"
  branches in the form and API route can never run.
- `src/components/motion/reveal.tsx`: content is rendered with `opacity: 0` until JavaScript runs, so it stays hidden
  without JavaScript. Its 450 ms duration is also above the 250 ms limit.
- `src/components/ui/architecture-diagram.tsx`: the alt text is assembled from sentence fragments, which produces the
  ungrammatical Arabic in the brief.
- `src/components/sections/hero.tsx`: `preload` and `fetchPriority` are used together, which the Next.js 16 image docs
  advise against.

### Decisions to confirm

- **First-visit language dialog:** it covers the page before a recruiter sees anything, which works against the
  6-second scan.
- **Arabic Open Graph image:** `next/og` cannot shape Arabic, according to the repo's own notes. A dynamic route would
  render it incorrectly, so Arabic stays a generated PNG.

## Not yet measured

- Lighthouse, mobile and desktop, on `/`, `/ar` and one case study per locale.
- axe on the same pages.
- A comparison of the live HTML with a local build of the repo.
