type CommitSearchResult = {
  repositoryId: number;
  sha: string;
  date: string;
};

type CommitSearchPage = {
  totalCount: number;
  commits: CommitSearchResult[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseCommitResult(value: unknown): CommitSearchResult {
  if (!isRecord(value) || !isRecord(value.repository) ||
      !isRecord(value.commit) || !isRecord(value.commit.author)) {
    throw new Error("GitHub returned an invalid commit result");
  }

  const { sha } = value;
  const { id: repositoryId } = value.repository;
  const { date: authorDate } = value.commit.author;
  if (typeof sha !== "string" || !/^(?:[a-f\d]{40}|[a-f\d]{64})$/i.test(sha) ||
      typeof repositoryId !== "number" || !Number.isSafeInteger(repositoryId) || repositoryId < 1 ||
      typeof authorDate !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(authorDate) || !Number.isFinite(Date.parse(authorDate))) {
    throw new Error("GitHub returned an invalid commit result");
  }

  // Date.parse normalizes impossible dates such as February 30 to the next month.
  const date = authorDate.slice(0, 10);
  if (new Date(date).toISOString().slice(0, 10) !== date) {
    throw new Error("GitHub returned an invalid commit date");
  }
  return { repositoryId, sha: sha.toLowerCase(), date };
}

export function parseCommitSearchPage(value: unknown): CommitSearchPage {
  if (!isRecord(value) || value.incomplete_results !== false ||
      typeof value.total_count !== "number" || !Number.isSafeInteger(value.total_count) ||
      value.total_count < 0 || !Array.isArray(value.items)) {
    throw new Error("GitHub returned incomplete commit results");
  }

  return { totalCount: value.total_count, commits: value.items.map(parseCommitResult) };
}

/** Reject incomplete or overlapping pages so a changing search result cannot silently skew daily counts. */
export function countCommitsByDay(firstPage: CommitSearchPage, remainingPages: CommitSearchPage[]): Record<string, number> {
  const counts: Record<string, number> = {};
  const seen = new Set<string>();

  for (const page of [firstPage, ...remainingPages]) {
    if (page.totalCount !== firstPage.totalCount) {
      throw new Error("GitHub commit results changed during the refresh");
    }

    for (const { repositoryId, sha, date } of page.commits) {
      // The same commit SHA can legitimately appear in different repositories.
      const resultId = `${repositoryId}:${sha}`;
      if (seen.has(resultId)) throw new Error("GitHub returned duplicate commit results");
      seen.add(resultId);
      counts[date] = (counts[date] ?? 0) + 1;
    }
  }

  if (seen.size !== firstPage.totalCount) {
    throw new Error("GitHub commit results changed during the refresh");
  }

  return counts;
}
