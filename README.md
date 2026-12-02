This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Edit the portfolio

| To change | Edit |
| --- | --- |
| Project entries | [`src/data/projects.ts`](src/data/projects.ts) |
| Employers, roles, and achievements | [`src/data/experience.ts`](src/data/experience.ts) |
| Skills and skill groups | [`src/data/skills.ts`](src/data/skills.ts) |
| Certifications and verification links | [`src/data/certifications.ts`](src/data/certifications.ts) |
| Resume file and email address | [`src/data/profile.ts`](src/data/profile.ts) |
| About, profile, or Contact content | The corresponding component in [`src/components`](src/components) |

Copy an existing entry in a data file and update its fields. For a new certification badge, put the WebP in `public/certification-badges` and set `artwork` to its filename without `.webp`. Set `issuerLogo: true` if the artwork is a wide issuer logo.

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

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
