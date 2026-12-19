# Rashmi Ranjan Parija’s portfolio

[Visit the portfolio](https://www.rashmiranjanparija.in/) · [Performance case studies](https://www.rashmiranjanparija.in/case-studies/lighthouse) · [RayNote search study](https://www.rashmiranjanparija.in/case-studies/raynote) · [Reading list](https://www.rashmiranjanparija.in/resources)

I built this portfolio in Next.js and TypeScript so visitors can try my projects, inspect the code and see how I measured performance. Press `⌘ K` or `Ctrl K` to jump to a section. Search for `te` to see how a title match like **Tech stack** ranks ahead of a keyword match.

## Case study · Counting a visit once across refreshes

Refreshing a tab should leave the visit count unchanged. I give each browser profile a random identifier. The [Next.js route](src/app/api/views/route.ts) hashes it before storage or forwarding. A unique SQLite key makes retries safe. Clearing site data or switching browsers creates a new identifier, so the count estimates browser profiles and cannot establish unique people.

**Deployment and failure handling.** On Vercel, the route calls a [separate counter service](deploy/portfolio-views/README.md) with a server-side token. Reads can be briefly stale. Writes bypass caching. If the service fails, the portfolio remains usable. The API rejects requests marked cross-site and refuses upstream redirects.

**Measurement.** Across [six local Lighthouse 13.7 runs](docs/local-lighthouse.json) on a production build of the homepage, median Largest Contentful Paint was **904 ms on mobile** and **245 ms on desktop**, with zero layout shift in all six runs. These lab results cover a working copy based on `7f929b3` and include changes beyond that revision. They do not measure the hosted counter’s latency.

**Tests.** Run `node --experimental-strip-types --test tests/views.test.mjs` with Node 22.13 or later. Four [route tests](tests/views.test.mjs) use temporary SQLite storage and a mocked upstream to exercise deduplication, rejection, forwarding and failure behavior.

## Data flow

```mermaid
flowchart LR
  A["Browser ID"] --> B["Next.js validation and hashing"]
  B -->|Local| C["SQLite unique key"]
  B -->|Hosted| D["Private counter service"]
  D --> E["Total"]
  C --> E
```

[Decision record · Count a returning browser once](docs/decisions/001-design.md)

## How the site fits together

- **Navigation and search.** A single [section list](src/app/sections.tsx) supplies the page order, navigation and [command palette](src/components/PortfolioSearch.tsx). Adding a section also makes it searchable.
- **GitHub activity.** The [calendar](src/components/GitHubActivity.tsx) distinguishes [public contributions](src/lib/github-activity.ts) from [public commits](src/lib/github-commit-search.ts). If live data is unavailable, the calendar labels its saved snapshot.
- **Visit counts.** A [first-party API](src/app/api/views/route.ts) counts browser profiles and avoids counting a refresh twice. The [counter guide](deploy/portfolio-views/README.md) explains storage and what happens when someone clears browser data.

## Run locally

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open the [local preview](http://localhost:3000). Run `pnpm check` for ESLint and TypeScript, and `pnpm build` to verify the production build.

### Test the production build locally

Run `pnpm exec playwright install chromium` once, then `pnpm build` and `pnpm start`. In a second terminal, run `pnpm test`. To use an existing Chrome installation, skip the Chromium install and run `PLAYWRIGHT_CHANNEL=chrome pnpm test`. The tests use `127.0.0.1:3000` by default. Set the same `PORT` in both terminals to use another port.

The suite checks all four pages at seven widths, runs axe accessibility checks and exercises search, keyboard navigation, themes and calendar controls. It intercepts the view counter so the tests do not add visits.

## Edit the portfolio

| To change | Edit |
| --- | --- |
| Project entries | [`src/data/projects.ts`](src/data/projects.ts) |
| Employers, roles, and achievements | [`src/data/experience.ts`](src/data/experience.ts) |
| Degrees and schools | [`src/data/education.ts`](src/data/education.ts) |
| Skills and skill groups | [`src/data/skills.ts`](src/data/skills.ts) |
| Certifications and verification links | [`src/data/certifications.ts`](src/data/certifications.ts) |
| Resources, papers, and reading categories | [`src/data/resources.ts`](src/data/resources.ts) |
| Name, headline, location, resume, contact details, and social links | [`src/data/profile.ts`](src/data/profile.ts) |
| About copy | [`src/components/AboutSection.tsx`](src/components/AboutSection.tsx) |

Copy an existing entry in a data file and update its fields. For a new certification badge, put the WebP in `public/certification-badges` and set `artwork` to its filename without `.webp`. Set `issuerLogo: true` if the artwork is a wide issuer logo.

To add a resource, add an item to a group in `src/data/resources.ts`. To add a category such as Writing later, give it a unique `id`, title, and items. The topic links and page sections use the same list.
Set `featuredOrder` on an item to include it in the homepage preview.

Set `highlighted: true` on a skill to emphasize its badge. Put the icon, link, and any accessibility label on that same entry.

### Add or reorder sections

Edit the `sections` array in [`src/app/sections.tsx`](src/app/sections.tsx). Its order controls the page, the top navigation, and search. Every entry appears in search. Add `showInNav: true` to include it in the top navigation.

For a new section, import an icon from `lucide-react` and add an entry to the array.

```tsx
{
  id: "writing",
  title: "Writing",
  content: <p>Technical articles and notes.</p>,
  icon: NotebookPen,
  keywords: "articles blog",
},
```

Use a unique `id` for the section’s link. You can pass any JSX to `content`, including a new component from `src/components`. The shared section layout provides the heading, divider, and spacing. For a handwritten margin note, add `note: { text: "Read more", side: "right" }` to the entry. To add a block inside an existing section, render it in that section’s content component alongside the current content.

### GitHub activity

The site server reads the public GitHub calendar and public commit search for the profile in `src/data/profile.ts`. Visits can trigger a refresh after five minutes for the calendar and one hour for commit counts. The calendar also uses a new cache key each day. The bundled snapshots provide a fallback when GitHub is unavailable and there is no cached response. The chart labels a saved calendar as a snapshot.

### Styles

- [`portfolio.css`](src/app/portfolio.css) owns the shared frame, theme colors, and section styles.
- [`github-activity.css`](src/app/github-activity.css) owns the heatmap and date picker.
- [`portfolio-search.css`](src/app/portfolio-search.css) owns the search dialog.
- [`globals.css`](src/app/globals.css) loads the bundled Geist fonts and provides the Tailwind base styles.

## Deployment

Build the Next.js app with `pnpm build`. The production view counter uses a separate service with persistent SQLite storage. Follow the [counter setup](deploy/portfolio-views/README.md) to configure its HTTPS endpoint and server-side token. Keep both settings on the server.
