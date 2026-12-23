export const performanceStudiesPath = "/case-studies/lighthouse";

export const wehubDevToolsScores = [
  ["Homepage", 96, 100],
  ["Next.js Routing and Rendering", 91, 99],
  ["Search for “python”", 100, 100],
] as const;

/** Both benchmark tables use page, device, before/after performance scores, then before/after LCP in milliseconds. */
export const wehubBenchmark = [
  ["Homepage", "Mobile", 76, 100, 3322, 1476],
  ["Homepage", "Desktop", 86, 99, 1664, 852],
  ["Search for “python”", "Mobile", 85, 96, 3058, 2685],
  ["Search for “python”", "Desktop", 88, 100, 1524, 627],
  ["Sample course", "Mobile", 78, 95, 4405, 2886],
  ["Sample course", "Desktop", 79, 97, 2191, 1234],
] as const;

export const fileStoreBenchmark = [
  ["Signed-in dashboard", "Mobile", 88, 100, 3981, 839],
  ["Signed-in dashboard", "Desktop", 99, 100, 846, 289],
  ["Homepage", "Mobile", 100, 100, 980, 984],
  ["Homepage", "Desktop", 100, 100, 336, 333],
] as const;
