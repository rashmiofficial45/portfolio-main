import { unstable_cache } from "next/cache";
import calendarSnapshot from "@/data/github-contributions.json";
import commitSnapshot from "@/data/github-public-commits.json";
import { githubProfileUrl } from "@/data/profile";
import { countCommitsByDay, parseCommitSearchPage } from "@/lib/github-commit-search";

const username = new URL(githubProfileUrl).pathname.split("/")[1];
const dayInMs = 86_400_000;
const calendarRefreshSeconds = 300;
const commitRefreshSeconds = 3600;

export type ActivityDay = {
  date: string;
  contributions: number;
  level: number;
  commits: number | null;
};

type CalendarDay = Omit<ActivityDay, "commits">;

const savedCalendar = calendarSnapshot.weeks.flat().map(([contributions, level], index) => ({
  date: new Date(Date.parse(calendarSnapshot.start) + index * dayInMs).toISOString().slice(0, 10),
  contributions,
  level,
}));

async function githubFetch(url: URL | string, accept: string) {
  const response = await fetch(url, {
    cache: "no-store",
    headers: { Accept: accept, "Accept-Language": "en-US", "User-Agent": "portfolio-github-activity" },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  return response;
}

async function fetchCalendar() {
  const response = await githubFetch(`https://github.com/users/${username}/contributions`, "text/html");
  const html = await response.text();
  const counts = new Map<string, number>();
  for (const [, id, count] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?\b/g)) {
    counts.set(id, count === "No" ? 0 : Number(count.replaceAll(",", "")));
  }

  const days: CalendarDay[] = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    const level = /\bdata-level="([0-4])"/.exec(tag)?.[1];
    const id = /\sid="([^"]+)"/.exec(tag)?.[1];
    const contributions = id && counts.get(id);
    if (!date || level === undefined || typeof contributions !== "number") continue;
    days.push({ date, level: Number(level), contributions });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  const start = Date.parse(days[0]?.date);
  if (days.length < 365 || new Date(start).getUTCDay() !== 0 ||
      days.some(({ date }, index) => Date.parse(date) !== start + index * dayInMs)) {
    throw new Error("GitHub returned an incomplete contribution calendar");
  }
  return days;
}

function getCalendar() {
  // A new UTC day must not serve the previous day's stale entry on its first visit.
  const today = new Date().toISOString().slice(0, 10);
  return unstable_cache(fetchCalendar, ["github-contribution-calendar", username, today], {
    revalidate: calendarRefreshSeconds,
  })();
}

async function searchCommits(start: string, end: string, page: number) {
  const url = new URL("https://api.github.com/search/commits");
  url.searchParams.set("q", `author:${username} author-date:${start}..${end}`);
  url.searchParams.set("per_page", "100");
  url.searchParams.set("page", String(page));
  const response = await githubFetch(url, "application/vnd.github+json");
  return parseCommitSearchPage(await response.json());
}

const getCommitCounts = unstable_cache(async (start: string, end: string) => {
  const first = await searchCommits(start, end, 1);
  if (first.totalCount > 1000) throw new Error("GitHub commit results exceed the search limit");

  const remaining = Math.max(0, Math.ceil(first.totalCount / 100) - 1);
  const pages = await Promise.all(Array.from({ length: remaining }, (_, index) => searchCommits(start, end, index + 2)));
  return countCommitsByDay(first, pages);
}, ["github-public-commit-counts", username], { revalidate: commitRefreshSeconds });

const savedCounts: Record<string, number | undefined> = commitSnapshot;

function withCommitCounts(calendar: CalendarDay[], counts?: Record<string, number>) {
  return calendar.map(day => ({
    ...day,
    commits: counts ? (counts[day.date] ?? 0) : (savedCounts[day.date] ?? null),
  }));
}

export function getSavedGitHubActivity() {
  return withCommitCounts(savedCalendar);
}

export async function getGitHubActivity() {
  const calendar = await getCalendar();
  const latestDate = calendar[calendar.length - 1].date;
  const yesterday = new Date(Date.now() - dayInMs).toISOString().slice(0, 10);
  if (latestDate < yesterday) throw new Error("GitHub returned an outdated contribution calendar");

  const counts = await getCommitCounts(calendar[0].date, latestDate).catch(() => undefined);
  return withCommitCounts(calendar, counts);
}
