import { unstable_cache } from "next/cache";
import calendarSnapshot from "@/data/github-contributions.json";
import commitSnapshot from "@/data/github-public-commits.json";
import { githubProfileUrl } from "@/data/profile";

const username = new URL(githubProfileUrl).pathname.split("/")[1];
const dayInMs = 86_400_000;
const refreshOptions = { revalidate: 3600 };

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

const getCalendar = unstable_cache(async () => {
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
}, ["github-contribution-calendar", username], refreshOptions);

type CommitSearchPage = {
  total_count: number;
  incomplete_results: boolean;
  items: { commit: { author: { date: string } } }[];
};

async function searchCommits(start: string, end: string, page: number): Promise<CommitSearchPage> {
  const url = new URL("https://api.github.com/search/commits");
  url.searchParams.set("q", `author:${username} author-date:${start}..${end}`);
  url.searchParams.set("per_page", "100");
  url.searchParams.set("page", String(page));
  const response = await githubFetch(url, "application/vnd.github+json");
  const result = await response.json() as CommitSearchPage;
  if (result.incomplete_results !== false || !Number.isInteger(result.total_count) ||
      result.total_count < 0 || !Array.isArray(result.items)) {
    throw new Error("GitHub returned incomplete commit results");
  }
  return result;
}

const getCommitCounts = unstable_cache(async (start: string, end: string) => {
  const first = await searchCommits(start, end, 1);
  if (first.total_count > 1000) throw new Error("GitHub commit results exceed the search limit");

  const remaining = Math.max(0, Math.ceil(first.total_count / 100) - 1);
  const pages = await Promise.all(Array.from({ length: remaining }, (_, index) => searchCommits(start, end, index + 2)));
  const items = [first, ...pages].flatMap(page => page.items);
  if (items.length !== first.total_count) throw new Error("GitHub commit results changed during the refresh");

  const counts: Record<string, number> = {};
  for (const item of items) {
    const date = item.commit.author.date.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("GitHub returned an invalid commit date");
    counts[date] = (counts[date] ?? 0) + 1;
  }
  return counts;
}, ["github-public-commit-counts", username], refreshOptions);

export async function getGitHubActivity() {
  const liveCalendar = await getCalendar().catch(() => null);
  const calendar = liveCalendar ?? savedCalendar;
  const counts = await getCommitCounts(calendar[0].date, calendar[calendar.length - 1].date).catch(() => null);
  const savedCounts: Record<string, number | undefined> = commitSnapshot;

  return {
    days: calendar.map(day => ({
      ...day,
      commits: counts ? (counts[day.date] ?? 0) : (savedCounts[day.date] ?? null),
    })),
    savedCalendar: !liveCalendar,
  };
}
