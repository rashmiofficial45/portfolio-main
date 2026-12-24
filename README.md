# Rashmi Ranjan Parija’s portfolio

[Visit the portfolio](https://www.rashmiranjanparija.in/) · [InfraMind PDF evaluation](https://www.rashmiranjanparija.in/case-studies/inframind) · [Performance case studies](https://www.rashmiranjanparija.in/case-studies/lighthouse) · [RayNote search study](https://www.rashmiranjanparija.in/case-studies/raynote) · [Reading list](https://www.rashmiranjanparija.in/resources)

I built this portfolio in Next.js and TypeScript so visitors can try my projects, inspect the code and see how I measured performance. Press `⌘ K` or `Ctrl K` to jump to a section. Search for `te` to see how a title match like **Tech stack** ranks ahead of a keyword match.

[Portfolio checks](.github/workflows/quality.yml) cover dependency audits, lint, TypeScript, automated tests and the production bundle. [Browser regressions](tests/portfolio.test.cjs) exercise keyboard navigation, project disclosures, benchmark placement and certificate grouping.

## Case study · Counting a visit once across refreshes

Refreshing a tab should leave the visit count unchanged. I give each browser profile a random identifier. The [Next.js route](src/app/api/views/route.ts) hashes it before storage or forwarding. A unique SQLite key makes retries safe. Clearing site data or switching browsers creates a new identifier, so the count estimates browser profiles and cannot establish unique people.

**Deployment and failure handling.** On Vercel, the route calls a [separate counter service](deploy/portfolio-views/README.md) with a server-side token. Reads can be briefly stale. Writes bypass caching. If the service fails, the portfolio remains usable. The API rejects requests marked cross-site and refuses upstream redirects.

**Measurement.** Across [six local Lighthouse 13.7 runs](docs/local-lighthouse.json) on a production build of the homepage, median Largest Contentful Paint was **904 ms on mobile** and **245 ms on desktop**, with zero layout shift in all six runs. These lab results cover a working copy based on `7f929b3` and include changes beyond that revision. They do not measure the hosted counter’s latency.

**Tests.** Run `node --experimental-strip-types --test tests/*.test.mjs` with Node 22.13 or later. The [route tests](tests/views.test.mjs) use temporary SQLite storage and a mocked upstream to exercise deduplication, rejection, forwarding and failure behavior. The [GitHub activity tests](tests/github-activity.test.mjs) cover calendar parsing and commit counts across pages.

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

The suite checks all five pages at eight widths, runs axe accessibility checks and exercises search, keyboard navigation, themes, calendar controls and résumé links. It intercepts the view counter so the tests do not add visits.

### Rebuild the résumé

Edit the copy and links in [`resume/build.py`](resume/build.py). Keep the project names, dates and credentials in sync with the portfolio data. Run these commands from the repository root.

```bash
python3 -m venv /tmp/portfolio-resume
/tmp/portfolio-resume/bin/python -m pip install reportlab==4.4.10
/tmp/portfolio-resume/bin/python resume/build.py
```

The script writes `public/resume2.pdf` and checks that the content fits on one page. Review the rendered PDF, extracted text and link destinations after editing.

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
| Résumé text, layout and clickable links | [`resume/build.py`](resume/build.py) |
| About copy | [`src/components/AboutSection.tsx`](src/components/AboutSection.tsx) |

Copy an existing entry in a data file and update its fields. For a new certification badge, put the WebP in `public/certification-badges` and set `artwork` to its filename without `.webp`. Set `issuerLogo: true` if the artwork is a wide issuer logo. Add each credential to either Cloud or Development. The total uses both lists. Project order follows the data array. Keep benchmark results in expanded case studies and use the summary for the project’s purpose.

To add a resource, add an item to a group in `src/data/resources.ts`. To add a category such as Writing later, give it a unique `id`, title, and items. The topic links and page sections use the same list.
Set `featuredOrder` on an item to include it in the homepage preview.

Set `highlighted: true` on a skill to emphasize its badge. Put the icon, link, and any accessibility label on that same entry.

### Add or reorder sections

Start in [the homepage section list](src/app/sections.tsx). Each entry renders once, in array order. The hero comes first and the footer comes last.

| Where it should appear | Where to put it |
| --- | --- |
| A new titled section between two existing sections | Insert an entry between their objects in [sections.tsx](src/app/sections.tsx). |
| Inside one section, under its existing heading | Find its `content` component in the section list. Add your component inside it, or group both in a fragment as shown below. |
| Beside a section title | Set `headingSuffix` for an inline count or `headingAction` for a link or button. The optional `note` adds a handwritten annotation. |
| Above the hero or between the hero and About | Insert JSX before or after `<HeroSection />` in [page.tsx](src/app/page.tsx). |
| Inside each project card | Use [Projects.tsx](src/components/Projects.tsx). Place visible text in `project-heading`, expanded content in `project-details`, and supporting links in `project-links`. |
| Once below all projects | Add a sibling after `<ProjectsSection />` in the entry’s `content`. Keep it outside the project loop. |
| In the header beside search and theme | Insert a control in [PortfolioControls.tsx](src/components/PortfolioControls.tsx). For a section link, set `showInNav` instead. |
| On every page, just above the footer | Insert JSX after `{children}` inside `main` in [PortfolioLayout.tsx](src/components/PortfolioLayout.tsx). For footer content, edit [Footer.tsx](src/components/Footer.tsx). |
| On a separate page | Follow [the Resources page](src/app/resources/page.tsx). Create `src/app/writing/page.tsx` for `/writing`, set `currentPage`, add metadata and register the public path in [sitemap.ts](src/app/sitemap.ts). |

#### Example — add Writing between Resources and Contact

1. Create `src/components/WritingSection.tsx`. The shared wrapper supplies the heading, divider and spacing.

```tsx
export default function WritingSection() {
  return <p>Technical articles and engineering notes.</p>;
}
```

2. Import the component in [sections.tsx](src/app/sections.tsx) and add `NotebookPen` to the existing `lucide-react` import.

```tsx
import WritingSection from "@/components/WritingSection";
```

3. Insert this object immediately before the entry with `id: "contact"`.

```tsx
{
  id: "writing",
  title: "Writing",
  content: <WritingSection />,
  icon: NotebookPen,
  keywords: "articles blog",
},
```

Writing now appears at `/#writing` and in command search. Add `showInNav: true` for a header link. Set `href: "/writing"` only if you have created that page and want both search and navigation to open it. The homepage still renders the section body.

#### Example — add a block inside About

Import your new component in [sections.tsx](src/app/sections.tsx). Replace only the About entry’s `content` field with the following JSX. The new block appears after the About text and before the Projects divider, with no extra heading or search entry.

```tsx
content: (
  <>
    <AboutSection />
    <WritingSection />
  </>
),
```

Keep static content in server components. For a widget that needs state, event handlers or browser APIs, put `"use client"` at the top of the widget file. The section list imports server-side activity data and must stay on the server.

For custom styles, use a CSS module next to the component or set the entry’s `className` and scope its rules in [portfolio.css](src/app/portfolio.css). Reuse the theme variables. Check both themes, narrow screens, keyboard focus and command search before shipping.

### GitHub activity

The site server reads the public GitHub calendar and public commit search for the profile in `src/data/profile.ts`. Visits can trigger a refresh after five minutes for the calendar and one hour for commit counts. The calendar also uses a new cache key each day. The bundled snapshots provide a fallback when GitHub is unavailable and there is no cached response. The chart labels a saved calendar as a snapshot.

### Styles

- [`portfolio.css`](src/app/portfolio.css) owns the shared frame, theme colors, and section styles.
- [`github-activity.css`](src/app/github-activity.css) owns the heatmap and date picker.
- [`portfolio-search.css`](src/app/portfolio-search.css) owns the search dialog.
- [`globals.css`](src/app/globals.css) loads the bundled Geist fonts and provides the Tailwind base styles.

## Deployment

Build the Next.js app with `pnpm build`. The production view counter uses a separate service with persistent SQLite storage. Follow the [counter setup](deploy/portfolio-views/README.md) to configure its HTTPS endpoint and server-side token. Keep both settings on the server.
