import evidence from "../../public/case-studies/inframind/benchmark-evidence.json";

export const infraMindPath = "/case-studies/inframind";
export const infraMindRepository = "https://github.com/rashmiofficial45/InfraMind";
export const infraMindDemo = "https://inframind.rashmiranjanparija.in/#explore";

function median(sorted: number[]) {
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function seconds(ms: number) {
  return (Math.round(ms / 10) / 100).toFixed(2);
}

function summarize(cases: typeof evidence.newQuestions) {
  function measure(version: "before" | "after") {
    const results = cases.map(row => row[version]);
    const times = results.map(result => result.ms).sort((a, b) => a - b);
    // A correct refusal counts as a pass when the documents lack the requested evidence.
    const passed = results.filter(({ grade }) => grade === "Complete" || grade === "Correct abstention");
    return {
      passes: passed.length,
      median: seconds(median(times)),
      p95: seconds(times[Math.ceil(times.length * 0.95) - 1]),
    };
  }

  return { count: cases.length, before: measure("before"), after: measure("after") };
}

const { newQuestions, regression, staging, typing } = evidence;
/** Calculations and follow-ups are subsets of the new questions. Report regression cases separately. */
export const infraMindStudy = {
  example: staging.example,
  questions: summarize(newQuestions),
  calculations: summarize(newQuestions.filter(row => row.category === "calc")),
  followUps: summarize(newQuestions.filter(row => row.category === "follow")),
  regression: summarize(regression),
  typing: {
    before: median([...typing.before].sort((a, b) => a - b)),
    after: median([...typing.after].sort((a, b) => a - b)),
    trials: typing.before.length,
  },
};
