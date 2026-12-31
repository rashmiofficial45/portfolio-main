import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import PortfolioLayout from "@/components/PortfolioLayout";
import PortfolioSection from "@/components/PortfolioSection";
import {
  fileStoreBenchmark,
  performanceStudiesPath,
  wehubBenchmark,
  wehubDevToolsScores,
} from "@/data/performance-studies";
import styles from "./performance-study.module.css";

export const metadata = pageMetadata(
  performanceStudiesPath,
  "Lighthouse case studies",
  "How I found and fixed slow loading on WeHub and FileStore, with repeated Lighthouse runs, the code changes and the limits of each test.",
);

type BenchmarkRow = readonly [page: string, device: string, before: number, after: number, beforeLcp: number, afterLcp: number];

function seconds(milliseconds: number) {
  return `${(milliseconds / 1000).toFixed(2)} s`;
}

/** The score and LCP medians are independent and can come from different runs. */
function BenchmarkTable({ rows }: { rows: readonly BenchmarkRow[] }) {
  return (
    <table className={styles.table}>
      <caption>Before and after · production medians</caption>
      <thead>
        <tr><th scope="col">Page</th><th scope="col">Performance</th><th scope="col">LCP</th></tr>
      </thead>
      <tbody>
        {rows.map(([page, device, before, after, beforeLcp, afterLcp]) => (
          <tr key={`${page}:${device}`}>
            <th scope="row">{page}<small>{device}</small></th>
            <td>{before} <span aria-hidden="true">→</span><span className="sr-only"> to </span> <strong>{after}</strong></td>
            <td>{seconds(beforeLcp)} <span aria-hidden="true">→</span><span className="sr-only"> to </span> <strong>{seconds(afterLcp)}</strong></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function LighthouseCaseStudiesPage() {
  const [, , wehubBefore, wehubAfter, wehubBeforeLcp, wehubAfterLcp] = wehubBenchmark[0];
  const [, , fileBefore, fileAfter, fileBeforeLcp, fileAfterLcp] = fileStoreBenchmark[0];

  return (
    <PortfolioLayout currentPage={performanceStudiesPath}>
      <header className={`profile-heading ${styles.header}`}>
        <Link className={styles.back} href="/#projects"><ArrowLeft size={15} aria-hidden="true" /> Projects</Link>
        <h1>How I improved Lighthouse performance</h1>
        <p>A low score shows that a page is slow, not why. I measured where WeHub and FileStore kept people waiting, fixed the cause on each site, and reran the same pages on production.</p>
        <nav className={styles.index} aria-label="Case studies">
          <a href="#wehub">WeHub <ArrowDown size={14} aria-hidden="true" /></a>
          <a href="#filestore">FileStore <ArrowDown size={14} aria-hidden="true" /></a>
        </nav>
      </header>

      <PortfolioSection id="wehub" title="WeHub" headingAction={<a target="_blank" rel="noopener" href="https://wehub.rashmiranjanparija.in/">Visit WeHub <ArrowUpRight size={14} aria-hidden="true" /></a>}>
        <div className={styles.study}>
          <p className={styles.lede}>On the public mobile homepage, median Lighthouse performance rose from <strong>{wehubBefore} to {wehubAfter}</strong>. Largest Contentful Paint fell from <strong>{seconds(wehubBeforeLcp)} to {seconds(wehubAfterLcp)}</strong>.</p>

          <div className={styles.evidence}>
            {([
              ["Before", wehubBefore, "wehub-before.webp"],
              ["After", wehubAfter, "wehub-after.webp"],
            ] as const).map(([stage, score, image]) => (
              <figure key={stage}>
                <a href={`/case-studies/lighthouse/${image}`} aria-label={`Open ${stage.toLowerCase()} Lighthouse screenshot at full size`}>
                  <Image
                    src={`/case-studies/lighthouse/${image}`}
                    alt={`Lighthouse report with Performance ${score} and Accessibility, Best Practices, and SEO all at 100`}
                    width={1008}
                    height={188}
                    unoptimized
                  />
                </a>
                <figcaption><strong>{stage}</strong> · Mobile homepage, median-score run</figcaption>
              </figure>
            ))}
          </div>
          <p className={styles.note}>Each screenshot shows one real Lighthouse run with the median Performance score. LCP in the table is the median of the three timings.</p>

          <div className={styles.explanation}>
            <h3>What I found</h3>
            <p>The slow part came before the page itself. Before the release, all 18 public-page audits went through Clerk’s development host before the requested page could render. Learners were paying that redirect cost just to browse the catalog or search.</p>
            <h3>What I changed</h3>
            <ol>
              <li><strong>Fixed the signed-out path.</strong> Browsing should not depend on a sign-in service. I moved WeHub to its production Clerk instance and routed explicit sign-in through the branded account portal. The development-host redirect disappeared from the repeat audits.</li>
              <li><strong>Streamed the public page in sections.</strong> One slow section should not hold back the rest. I let the homepage and navigation render while the sample lesson and catalog loaded. I kept their anchors stable so links still land at the right section as content appears.</li>
              <li><strong>Deferred lesson media.</strong> I rendered the lesson notes on the server, loaded the video player on Play, and lazy-loaded Loom embeds. The trade-off is that player setup moves to the first click. The public-page audits below did not measure playback delay.</li>
            </ol>
          </div>
          <p><strong>Can a payment grant access twice?</strong> I separated the public lesson preview from enrollment. I tested duplicate paid events, failed payments and invalid signatures using simulated Stripe events. Payment services can send the same event more than once, so this matters. A repeated paid event grants one enrollment. Failed payments and invalid signatures leave the classroom locked.</p>
          <p className={styles.note}>These checks cover local fulfillment logic. Completing checkout in a hosted browser and receiving a real sandbox webhook are separate checks.</p>
          <a className={styles.source} href="https://github.com/rashmiofficial45/WeHub/blob/a3f09f5599b0479e7a88b73b3a1b2eb022f992dd/tests/fulfillment.test.mjs">Payment and enrollment tests <ArrowRight size={14} aria-hidden="true" /></a>
          <a className={styles.source} href="https://github.com/rashmiofficial45/WeHub/blob/a3f09f5599b0479e7a88b73b3a1b2eb022f992dd/docs/ENGINEERING.md">WeHub engineering notes <ArrowRight size={14} aria-hidden="true" /></a>
          <BenchmarkTable rows={wehubBenchmark} />
          <p className={styles.note}>Three signed-out navigations per page and device, before and after on Dec 5, 2026. I used fresh Chrome profiles and the same Lighthouse 13.7 simulated presets. The sample course comparison uses the same course URL in both sets. Mobile homepage Performance ranged from 50–89 before and 99–100 after.</p>
          <details className={styles.details}>
            <summary>Chrome DevTools cross-check</summary>
            <table className={styles.table}>
              <caption>Single runs in Chrome DevTools · Lighthouse 13.5</caption>
              <thead><tr><th scope="col">Page</th><th scope="col">Mobile</th><th scope="col">Desktop</th></tr></thead>
              <tbody>{wehubDevToolsScores.map(([page, mobile, desktop]) => (
                <tr key={page}><th scope="row">{page}</th><td>{mobile}</td><td>{desktop}</td></tr>
              ))}</tbody>
            </table>
            <p>Accessibility, Best Practices, and SEO scored 100 in each of these six runs. The mobile Next.js course page still took 3.5 seconds to reach LCP.</p>
          </details>
        </div>
      </PortfolioSection>

      <PortfolioSection id="filestore" title="FileStore" headingAction={<a target="_blank" rel="noopener" href="https://files.rashmiranjanparija.in/">Visit FileStore <ArrowUpRight size={14} aria-hidden="true" /></a>}>
        <div className={styles.study}>
          <p className={styles.lede}>On an empty, signed-in mobile dashboard, median Lighthouse performance rose from <strong>{fileBefore} to {fileAfter}</strong>. Largest Contentful Paint fell from <strong>{seconds(fileBeforeLcp)} to {seconds(fileAfterLcp)}</strong>.</p>

          <div className={styles.evidence} aria-label="Mobile dashboard benchmark summaries">
            {[
              { stage: "Before", score: fileBefore, lcp: fileBeforeLcp },
              { stage: "After", score: fileAfter, lcp: fileAfterLcp },
            ].map(({ stage, score, lcp }) => (
              <div className={styles.snapshot} key={stage}>
                <p>{stage} <span>Mobile dashboard</span></p>
                <dl>
                  <div><dt>Performance</dt><dd>{score}<small> / 100</small></dd></div>
                  <div><dt>Largest Contentful Paint</dt><dd>{seconds(lcp)}</dd></div>
                </dl>
                <div className={styles.track} aria-hidden="true"><span style={{ width: `${lcp / fileBeforeLcp * 100}%` }} /></div>
              </div>
            ))}
          </div>
          <p className={styles.note}>Benchmark summaries from the recorded medians. The horizontal bars compare paint times on the same scale.</p>

          <div className={styles.explanation}>
            <h3>What I found</h3>
            <p>The homepage already scored 100, so testing only that page would have hidden the problem. The costly path began after sign-in, when the workspace waited for client-side initialization before it could show useful content.</p>
            <h3>What I changed</h3>
            <ol>
              <li><strong>Rendered an authenticated snapshot on the server.</strong> I fetched the active workspace’s first file list with a short timeout, so a slow server cannot block the page. If that fetch fails, the live Convex subscription fills in the list. It also keeps workspace data current.</li>
              <li><strong>Kept the first render stable.</strong> I preserved the empty state through hydration and checked the browser’s session before showing file names. I also preloaded the local Manrope font and made the preview search accept input immediately.</li>
              <li><strong>Retested sign-in and search.</strong> Deferring Clerk’s UI preload broke the sign-in dialog, so I restored it. I also checked the expanded search with axe and made the close button’s accessible name match its visible label.</li>
            </ol>
          </div>
          <p><strong>Live updates and access.</strong> A faster dashboard must still show the right files to the right people. I opened three independent browser sessions against a local Convex backend. An admin saw the owner upload a CSV and move it to Trash without refreshing. When the admin restored it, the file reappeared in the owner’s open tab. Both could download the original bytes again. A user in another workspace never saw the file and received a 404 on direct requests.</p>
          <p className={styles.note}>I used synthetic identities with the real dashboard components and a local Convex service. I checked that all three sessions lost download access while the file was in Trash. This isolated test bypassed hosted Clerk, membership webhooks and the Next.js proxy.</p>
          <a className={styles.source} href="https://github.com/rashmiofficial45/file-storage-app/blob/4a31bc093fa26acf79f7c2d27a29a3dbf8cb224f/tests/convex/files.test.ts">Related Convex unit tests <ArrowRight size={14} aria-hidden="true" /></a>
          <BenchmarkTable rows={fileStoreBenchmark} />
          <p className={styles.note}>Three cold-cache runs per page and device with Lighthouse 13.7. The dashboard used a signed-in test account with an empty workspace. A later mobile rerun scored 99 with an LCP of 0.85 seconds.</p>
          <a className={styles.source} href="https://github.com/rashmiofficial45/file-storage-app/commit/bd3b2af2db028e73a2ab31cd00621eab70f465e5">View the FileStore performance change <ArrowRight size={14} aria-hidden="true" /></a>
        </div>
      </PortfolioSection>

      <PortfolioSection id="measurement" title="How I measured">
        <div className={styles.study}>
          <p>Largest Contentful Paint (LCP) measures when the largest visible text or image finishes rendering. I ran each test three times and compared medians, because a single Lighthouse run can mislead. Each comparison uses the same page, device profile, and sign-in state. These are lab measurements. Real-user performance varies with devices, networks, and workspace data.</p>
          <a className={styles.source} href="https://web.dev/articles/lcp">Read how LCP is measured <ArrowRight size={14} aria-hidden="true" /></a>
        </div>
      </PortfolioSection>
    </PortfolioLayout>
  );
}
