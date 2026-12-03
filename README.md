# Rashmi Ranjan Parija’s portfolio

A Next.js App Router portfolio with a homepage, a resources library, and a GitHub activity calendar.

## Run locally

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open the [local preview](http://localhost:3000). Run `pnpm check` for ESLint and TypeScript, and `pnpm build` to verify the production build.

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

For a new section, import an icon from `lucide-react` and add an entry like this:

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

The site server reads the public GitHub calendar and public commit search for the profile in `src/data/profile.ts`. The first visit after the hourly cache expires can trigger a background refresh. The bundled snapshots provide a fallback when GitHub is unavailable and there is no cached response. The chart labels a saved calendar as a snapshot.

### Styles

- [`portfolio.css`](src/app/portfolio.css) owns the shared frame, theme colors, and section styles.
- [`github-activity.css`](src/app/github-activity.css) owns the heatmap and date picker.
- [`portfolio-search.css`](src/app/portfolio-search.css) owns the search dialog.
- [`globals.css`](src/app/globals.css) loads the bundled Geist fonts and provides the Tailwind base styles.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
