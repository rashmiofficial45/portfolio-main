import { ArrowLeft, ArrowRight, ArrowUpRight, Download } from "lucide-react";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import PortfolioLayout from "@/components/PortfolioLayout";
import PortfolioSection from "@/components/PortfolioSection";
import evidence from "../../../../public/case-studies/raynote/benchmark-evidence.json";
import styles from "../lighthouse/performance-study.module.css";

const pagePath = "/case-studies/raynote";
const repository = "https://github.com/rashmiofficial45/RayNote";
const archive = `${repository}/blob/${evidence.archiveCommit}`;
const cacheChange = "36a5b88c5c3138e491f11afbdb9f800dd648ca11";
const startupChange = "fd38197d193d7cde2d6f03666e0d9b6015267f4a";
const { search, cache, nativeAudit } = evidence;

export const metadata = pageMetadata(
  pagePath,
  "RayNote macOS performance case study",
  "How I reduced first-keystroke search latency and bounded RayNote’s editor cache, with benchmark evidence from macOS.",
);

/** Each archived trial has five samples. Sort a copy to preserve the recorded run order. */
function medianOfFive(samples: number[]) {
  return [...samples].sort((first, second) => first - second)[2];
}

function mib(bytes: number) {
  return (bytes / 1024 ** 2).toFixed(2);
}

export default function RayNoteCaseStudyPage() {
  const firstKeystroke = search.timingsMs[0];
  const coldLaunch = medianOfFive(nativeAudit.coldLaunchMs);
  const warmLaunch = medianOfFive(nativeAudit.warmLaunchMs);
  const showHide = nativeAudit.showHideTotalMs / nativeAudit.showHideCycles;

  return (
    <PortfolioLayout currentPage={pagePath}>
      <header className={`profile-heading ${styles.header}`}>
        <Link className={styles.back} href="/#projects"><ArrowLeft size={15} aria-hidden="true" /> Projects</Link>
        <h1>Optimizing RayNote for macOS</h1>
        <p>RayNote is a floating notebook I built so I could capture an idea without leaving the app I was in. I focused on search, note switching, and opening the panel.</p>
        <nav className={styles.index} aria-label="RayNote links">
          <a href="https://raynote.rashmiranjanparija.in/#preview" target="_blank" rel="noopener">Web demo <ArrowUpRight size={14} aria-hidden="true" /></a>
          <a href={repository} target="_blank" rel="noopener">Source code <ArrowUpRight size={14} aria-hidden="true" /></a>
        </nav>
      </header>

      <PortfolioSection id="search" title="Keep the first keystroke responsive">
        <div className={styles.study}>
          <p className={styles.lede}>The archived SQLite benchmark for typing <code>a</code> went from <strong>{(firstKeystroke.before / 1000).toFixed(2)} seconds</strong> to <strong>{firstKeystroke.after} ms</strong>.</p>
          <div className={styles.explanation}>
            <h3>What I found</h3>
            <p>Every search token became a prefix query. A single letter matched common words throughout the library, and SQLite generated body snippets before the app could rank the matches. That work held the database connection while the user was still typing.</p>
            <h3>The trade-off</h3>
            <p>In the build I benchmarked, I routed queries shorter than three characters through cached note titles and previews. Longer queries kept full-text matching through FTS5, with body text loaded when a ranked result needed a snippet. Short queries cover less of the document, and the full-word query “performance” slowed from 0.32 ms to 3.017 ms.</p>
          </div>
          <table className={styles.table}>
            <caption>Archived SQLite search benchmark, in milliseconds</caption>
            <thead><tr><th scope="col">Query</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
            <tbody>
              {search.timingsMs.map(({ query, before, after }) => (
                <tr key={query}><th scope="row"><code>{query}</code></th><td>{before.toFixed(2)}</td><td>{after.toFixed(3)}</td></tr>
              ))}
            </tbody>
          </table>
          <p className={styles.note}>The Oct 11, 2026 report recorded {search.iterations} timed Rust iterations against {search.notes} notes with about {search.indexedTextMb} MB of indexed text. The timings cover the database search path. Keypress-to-paint latency was outside this benchmark.</p>
          <p><strong>What if I press Return before results arrive?</strong> In a test with a simulated 650 ms response, I pressed Return twice during a search. The picker waited for the current result and opened it once. A separate test checked that a failed query could not open a stale result.</p>
          <a className={styles.source} href={`${repository}/blob/main/src/components/__tests__/auditSearchModal.test.tsx`}>Search regression tests <ArrowRight size={14} aria-hidden="true" /></a>
          <a className={styles.source} href={`${archive}/smart_search_latency_fix.md`}>Search benchmark report <ArrowRight size={14} aria-hidden="true" /></a>
          <a className={styles.source} href={`${repository}/commit/${search.sourceCommit}`}>Search implementation <ArrowRight size={14} aria-hidden="true" /></a>
        </div>
      </PortfolioSection>

      <PortfolioSection id="cache" title="Bound the note cache">
        <div className={styles.study}>
          <p>I reused the editor when switching notes and cached recently opened documents. The cache counted smaller strings while retaining larger document payloads, so its byte counter understated how much text it held. I included the retained strings in the estimate and evicted the least recently used entries as the cache filled.</p>
          <table className={styles.table}>
            <caption>Isolated cache profile, Nov 2, 2026</caption>
            <thead><tr><th scope="col">Metric</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
            <tbody>
              <tr><th scope="row">Retained string estimate</th><td>{mib(cache.baseline.retainedStringBytes)} MiB</td><td>{mib(cache.fixed.retainedStringBytes)} MiB</td></tr>
              <tr><th scope="row">Cached entries</th><td>{cache.baseline.entries}</td><td>{cache.fixed.entries}</td></tr>
              <tr><th scope="row">Median time for 100,000 lookups</th><td>{cache.baseline.medianLookup100kMs.toFixed(2)} ms</td><td>{cache.fixed.medianLookup100kMs.toFixed(2)} ms</td></tr>
            </tbody>
          </table>
          <p className={styles.note}>The isolated fixture measured retained strings and lookup time. The native audit measured process footprint separately and found that WebKit could retain hundreds of megabytes after extended switching through large notes.</p>
          <a className={styles.source} href={`${archive}/benchmarks/audits/2026-11-02/cache-profile.json`}>Raw cache samples <ArrowRight size={14} aria-hidden="true" /></a>
          <a className={styles.source} href={`${repository}/commit/${cacheChange}`}>Cache accounting change and tests <ArrowRight size={14} aria-hidden="true" /></a>
        </div>
      </PortfolioSection>

      <PortfolioSection id="launch" title="Measure the native app">
        <div className={styles.study}>
          <p>The Oct 30, 2026 audit ran the packaged app on an Apple M3 Mac with 8 GB of unified memory. It measured from the macOS open command until the harness detected both the native and WebKit processes. The panel cycle measurement includes the harness’s two 25 ms pauses per cycle.</p>
          <table className={styles.table}>
            <caption>Archived macOS release-build results</caption>
            <thead><tr><th scope="col">Workload</th><th scope="col">Result</th></tr></thead>
            <tbody>
              <tr><th scope="row">Cold launch, median of five</th><td>{coldLaunch.toFixed(1)} ms</td></tr>
              <tr><th scope="row">Warm relaunch, median of five</th><td>{warmLaunch.toFixed(1)} ms</td></tr>
              <tr><th scope="row">Show and hide, mean across {nativeAudit.showHideCycles} cycles</th><td>{showHide.toFixed(1)} ms per cycle</td></tr>
            </tbody>
          </table>
          <p>In a later change, I deferred the SQLite search-index check until body search needed it and reduced work in initial window setup. The launch audit predates that change, so it establishes a measured baseline for the packaged app. A paired launch run would be needed to quantify the later change.</p>
          <a className={styles.source} href={`${archive}/benchmarks/audits/2026-10-30-dff5449/raw/benchmark_a_launch.json`}>Raw launch samples <ArrowRight size={14} aria-hidden="true" /></a>
          <a className={styles.source} href={`${archive}/benchmarks/audits/2026-10-30-dff5449/scripts/audit_suite.ts#L164-L239`}>macOS benchmark harness <ArrowRight size={14} aria-hidden="true" /></a>
          <a className={styles.source} href={`${repository}/commit/${startupChange}`}>Startup implementation <ArrowRight size={14} aria-hidden="true" /></a>
          <a className={styles.source} href={`${pagePath}/benchmark-evidence.json`} download>Download benchmark evidence <Download size={14} aria-hidden="true" /></a>
        </div>
      </PortfolioSection>
    </PortfolioLayout>
  );
}
