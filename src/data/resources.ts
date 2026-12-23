export const resourcesPath = "/resources";

export type Resource = {
  title: string;
  source: string;
  description: string;
  href: string;
  featuredOrder?: number;
};

type ResourceGroup = {
  id: string;
  title: string;
  items: Resource[];
};

export const resourceGroups: ResourceGroup[] = [
  {
    id: "frontend",
    title: "Frontend engineering",
    items: [
      {
        title: "Render and Commit",
        source: "React documentation",
        description: "Understand what triggers a render and when React actually updates the DOM.",
        href: "https://react.dev/learn/render-and-commit",
      },
      {
        title: "You Might Not Need an Effect",
        source: "React documentation",
        description: "Decide whether logic belongs in a render, an event handler, or an effect that synchronizes with an external system.",
        href: "https://react.dev/learn/you-might-not-need-an-effect",
      },
      {
        title: "Server and Client Components",
        featuredOrder: 3,
        source: "Next.js 15 documentation",
        description: "Keep data access on the server and use client components where the interface needs state or browser APIs.",
        href: "https://nextjs.org/docs/15/app/getting-started/server-and-client-components",
      },
      {
        title: "Caching in Next.js",
        featuredOrder: 4,
        source: "Next.js 15 documentation",
        description: "Trace how the App Router caches data and rendered routes, then choose what to revalidate after a write.",
        href: "https://nextjs.org/docs/15/app/guides/caching",
      },
      {
        title: "Testing Library Guiding Principles",
        source: "Testing Library documentation",
        description: "Write UI tests around how people use the page so the tests survive changes to component internals.",
        href: "https://testing-library.com/docs/guiding-principles/",
      },
    ],
  },
  {
    id: "backend-data",
    title: "Backend & data",
    items: [
      {
        title: "Best Practices for Data Modeling in MongoDB",
        featuredOrder: 5,
        source: "MongoDB Database Manual",
        description: "Use application access patterns to decide when to embed related data and when to reference it.",
        href: "https://www.mongodb.com/docs/manual/data-modeling/best-practices/",
      },
      {
        title: "Dynamo: Amazon’s Highly Available Key-value Store",
        source: "Amazon Science · SOSP 2007",
        description: "See the trade-offs Amazon made to keep reads and writes available during failures, including how it handled conflicting versions.",
        href: "https://www.amazon.science/publications/dynamo-amazons-highly-available-key-value-store",
      },
    ],
  },
  {
    id: "ai-research",
    title: "AI research",
    items: [
      {
        title: "Joi-Bench-Task",
        source: "He et al. · November 2026 preprint",
        description: "Tests whether voice agents keep track of unfinished work when a user interrupts or changes the request.",
        href: "https://arxiv.org/abs/2611.12118",
      },
      {
        title: "LongMemEval-V2",
        source: "Wu et al. · 2026 preprint",
        description: "Tests whether agents remember workflow rules, interface behavior, and recurring failures across sessions.",
        href: "https://arxiv.org/abs/2605.12493",
      },
      {
        title: "InterDeepResearch",
        source: "Pan et al. · 2026 preprint",
        description: "Explores an interface that lets users steer an AI research task while it runs and follow its findings back to evidence.",
        href: "https://arxiv.org/abs/2603.12608",
      },
      {
        title: "DesignBench",
        featuredOrder: 2,
        source: "Xiao et al. · 2025 paper, revised 2026",
        description: "Benchmarks how well AI models create, edit, and repair frontend code in frameworks such as React.",
        href: "https://arxiv.org/abs/2506.06251",
      },
      {
        title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
        source: "Lewis et al. · NeurIPS 2020",
        description: "Shows how a language model can use passages from an external document index when generating an answer.",
        href: "https://arxiv.org/abs/2005.11401",
      },
      {
        title: "Attention Is All You Need",
        featuredOrder: 1,
        source: "Vaswani et al. · NeurIPS 2017",
        description: "Introduces the Transformer and explains how self-attention connects tokens within a sequence.",
        href: "https://arxiv.org/abs/1706.03762",
      },
    ],
  },
];

/** Set featuredOrder to include a resource on the homepage independently of its position in the library. */
export const featuredResources = resourceGroups
  .flatMap(group => group.items)
  .filter(resource => resource.featuredOrder !== undefined)
  .sort((first, second) => (first.featuredOrder ?? 0) - (second.featuredOrder ?? 0));
