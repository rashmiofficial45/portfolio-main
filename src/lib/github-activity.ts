import { unstable_cache } from "next/cache";
import calendarSnapshot from "@/data/github-contributions.json";
import commitSnapshot from "@/data/github-public-commits.json";
import { githubProfileUrl } from "@/data/profile";
import { parseContributionCalendar, type CalendarDay } from "@/lib/github-calendar";
import { countCommitsByDay, parseCommitSearchPage } from "@/lib/github-commit-search";

const username = new URL(githubProfileUrl).pathname.split("/")[1];
const dayInMs = 86_400_000;
const calendarRefreshSeconds = 300;
const commitRefreshSeconds = 3600;

/** A null commit count means unknown. A zero means the lookup found no public commits for this date. */
export type ActivityDay = CalendarDay & { commits: number | null };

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
  return parseContributionCalendar(html);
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

// Reject searches beyond GitHub’s pagination limit before a partial total can enter the cache.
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

  // A failed commit search still leaves a usable contribution grid.
  const counts = await getCommitCounts(calendar[0].date, latestDate).catch(() => undefined);
  return withCommitCounts(calendar, counts);
}
