import { ArrowLeft, ArrowRight, ArrowUpRight, Download } from "lucide-react";
import Link from "next/link";
import PortfolioLayout from "@/components/PortfolioLayout";
import PortfolioSection from "@/components/PortfolioSection";
import { infraMindDemo, infraMindPath, infraMindRepository, infraMindStudy } from "@/data/inframind";
import { pageMetadata } from "@/lib/page-metadata";
import styles from "../lighthouse/performance-study.module.css";

// Pin implementation links to the revisions discussed here so later releases cannot change the evidence.
const serverBuild = `${infraMindRepository}/blob/bd722ac52f9ca2ad514e3708dbeb35456c9311c1`;
const chatCommit = "950b23269ff52294b1123de6dc89aa5268d76255";
// The final release tag includes the later routing report and its limitations.
const finalBuild = `${infraMindRepository}/blob/efb570f75bc70c29d7efd4d7708665f0d1625bda`;
const { questions, calculations, followUps, regression, example, typing } = infraMindStudy;

export const metadata = pageMetadata(
  infraMindPath,
  "InfraMind PDF answers and React performance case study",
  "How I made AI answers about PDFs easier to check, moved table math into tested code and measured the change on 50 questions, with failures and raw data.",
);

export default function InfraMindCaseStudyPage() {
  const first = example["Q1 2024 USD"];
  const second = example["Q2 2024 USD"];
  const increase = ((second - first) / first) * 100;

  return (
    <PortfolioLayout currentPage={infraMindPath}>
      <header className={`profile-heading ${styles.header}`}>
        <Link className={styles.back} href="/#projects"><ArrowLeft size={15} aria-hidden="true" /> Projects</Link>
        <h1>Optimizing InfraMind</h1>
        <p>An AI answer about a report is only useful if you can check it. I built InfraMind to link each claim to its source page. After I moved table math into tested code and improved follow-ups, passes rose from {questions.before.passes} to {questions.after.passes} of {questions.count} on staging, and the median wait fell from {questions.before.median} s to {questions.after.median} s.</p>
        <nav className={styles.index} aria-label="InfraMind links">
          <a href={infraMindDemo} target="_blank" rel="noopener">Guest demo <ArrowUpRight size={14} aria-hidden="true" /></a>
          <a href={infraMindRepository} target="_blank" rel="noopener">Source code <ArrowUpRight size={14} aria-hidden="true" /></a>
        </nav>
      </header>

      <PortfolioSection id="calculations" title="From table to answer">
        <div className={styles.study}>
          <p className={styles.lede}>“{example.question}”</p>
          <p>This question looks simple, but it needs the right page, the right row and correct arithmetic. Keyword and semantic search already found the right page. Version 3.1.1 then returned the entire table and left the math to the reader, because its calculator missed that “2024” applied to both quarters.</p>
          <div className={styles.snapshot}>
            <p>Blue mug receipts <span>{example.id} · {example.source}</span></p>
            <dl>
              <div><dt>Q1 2024</dt><dd>${first.toLocaleString("en-US")}</dd></div>
              <div><dt>Q2 2024</dt><dd>${second.toLocaleString("en-US")}</dd></div>
            </dl>
            <p>({second.toLocaleString("en-US")} − {first.toLocaleString("en-US")}) ÷ {first.toLocaleString("en-US")} × 100 <strong>{increase}% increase</strong></p>
          </div>
          <div className={styles.explanation}>
            <h3>How I changed the calculation</h3>
            <p>I kept arithmetic away from the language model, because code gives the same result every time and can be tested. The calculator now applies the year to both quarters and matches the product to a single row. It requires one column per quarter, matching currency symbols and a nonzero starting value. When those checks pass, the server computes the change and cites the table without waiting for the model. If any check fails, the calculator returns no result.</p>
            <h3>How I handled follow-ups</h3>
            <p>“And the next quarter?” means nothing on its own. I reuse the subject of the previous question, but only when it identifies a single period. The date logic also handles the jump from Q4 to Q1 of the next year.</p>
          </div>
          <a className={styles.source} href={`${serverBuild}/server/derived.ts#L279-L328`}>Calculation logic <ArrowRight size={14} aria-hidden="true" /></a>
          <a className={styles.source} href={`${serverBuild}/server/reliability312.test.ts#L37-L76`}>Table and follow-up tests <ArrowRight size={14} aria-hidden="true" /></a>
        </div>
      </PortfolioSection>

      <PortfolioSection id="results" title="Testing the changes">
        <div className={styles.study}>
          <p className={styles.lede}>InfraMind passed <strong>{questions.after.passes} of {questions.count}</strong> new questions, up from <strong>{questions.before.passes}</strong>. Calculations accounted for {calculations.after.passes - calculations.before.passes} of the {questions.after.passes - questions.before.passes} additional passes. Median wait for those {calculations.count} calculation questions fell from {calculations.before.median} s to {calculations.after.median} s.</p>
          <table className={styles.table}>
            <caption>Oracle Cloud staging · Five synthetic PDFs · Dec 17, 2026</caption>
            <thead><tr><th scope="col">Measure</th><th scope="col">3.1.1</th><th scope="col">3.1.2</th></tr></thead>
            <tbody>
              <tr><th scope="row">Total passes</th><td>{questions.before.passes}/{questions.count}</td><td>{questions.after.passes}/{questions.count}</td></tr>
              <tr><th scope="row">Calculations passed</th><td>{calculations.before.passes}/{calculations.count}</td><td>{calculations.after.passes}/{calculations.count}</td></tr>
              <tr><th scope="row">Follow-ups passed</th><td>{followUps.before.passes}/{followUps.count}</td><td>{followUps.after.passes}/{followUps.count}</td></tr>
              <tr><th scope="row">Median wait</th><td>{questions.before.median} s</td><td>{questions.after.median} s</td></tr>
              <tr><th scope="row">95th percentile wait</th><td>{questions.before.p95} s</td><td>{questions.after.p95} s</td></tr>
            </tbody>
          </table>
          <p className={styles.note}>I set a strict bar. A pass required a complete answer, or a justified refusal when the evidence was missing. Partial answers earned no credit. One reviewer familiar with the documents graded both versions, so these results cover the tested layouts and question patterns, not every PDF.</p>
          <div className={styles.explanation}>
            <h3>What still needed work</h3>
            <p>The newer version still failed {questions.count - questions.after.passes} of {questions.count} questions. It passed all four follow-ups, but their median wait rose from {followUps.before.median} s to {followUps.after.median} s. Both versions answered a question about the length of a glazing course with the clay’s drying time. The citation was accurate, yet it answered a different question. A real source does not guarantee a relevant answer.</p>
            <p>The final release answers more questions with exact lookups instead of the model. On a separate set of 24 synthetic questions, frozen before that change, passes rose from 11 to 22 and the median wait fell from 24.6 s to 0.16 s. Model calls dropped from 21 to 3, which explains the speed. The model itself did not get faster, and that question set is not public. The report lists the remaining failures.</p>
          </div>
          <details className={styles.details}>
            <summary>Method and {regression.count}-question retest</summary>
            <p>I sent one request at a time to a private workspace on a shared Ollama server. Timings include failed waits. I used the nearest rank for the 95th percentile. Server load and warm caches could affect the comparison.</p>
            <p>In a separate comparison with an earlier run, passes rose from {regression.before.passes} to {regression.after.passes} out of {regression.count}. I tested 30 questions each at 1, 10, 25, 50 and 100 files and excluded 20 repeated checks. Both runs included two stream timeouts.</p>
          </details>
          <a className={styles.source} href={`${infraMindPath}/benchmark-evidence.json`} download>Download scores and timings <Download size={14} aria-hidden="true" /></a>
          <a className={styles.source} href={`${finalBuild}/docs/FINAL-PRODUCTION-REPORT.md`}>Final release report <ArrowRight size={14} aria-hidden="true" /></a>
          <a className={styles.source} href={`${finalBuild}/docs/KNOWN-LIMITATIONS.md`}>Known limitations <ArrowRight size={14} aria-hidden="true" /></a>
        </div>
      </PortfolioSection>

      <PortfolioSection id="chat" title="Keeping chat responsive">
        <div className={styles.study}>
          <p className={styles.lede}>Median browser task time for typing ten characters fell from <strong>{typing.before} ms</strong> to <strong>{typing.after} ms</strong> in a local Chromium test.</p>
          <p>A long conversation should not make typing slower. Each keystroke made React render every earlier answer again, including large Markdown tables. In 3.1.3 I memoized completed answers and kept citation callbacks stable, so React could skip messages that had not changed.</p>
          <p>I also fixed how scrolling works during an answer. The view follows the latest text until the reader scrolls up to check a citation, and they can jump back to the live answer when ready.</p>
          <p className={styles.note}>I ran {typing.trials} trials per build with eight simulated, table-heavy replies already on screen. Each sample measures browser work for the whole typing sequence. No model request ran during the test.</p>
          <a className={styles.source} href={`${infraMindRepository}/commit/${chatCommit}`}>React rendering changes <ArrowRight size={14} aria-hidden="true" /></a>
          <a className={styles.source} href={`${infraMindRepository}/blob/${chatCommit}/e2e/copilot-formatting.spec.ts#L93-L141`}>Streaming and scrolling test <ArrowRight size={14} aria-hidden="true" /></a>
        </div>
      </PortfolioSection>
    </PortfolioLayout>
  );
}
