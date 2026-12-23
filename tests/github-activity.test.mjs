import assert from "node:assert/strict";
import { test } from "node:test";
import { parseContributionCalendar } from "../src/lib/github-calendar.ts";
import { countCommitsByDay, parseCommitSearchPage } from "../src/lib/github-commit-search.ts";

// A Sunday start, a leap day and an incomplete final week, in reverse order.
const calendar = Array.from({ length: 367 }, (_, index) => {
  const date = new Date(Date.UTC(2024, 0, 7 + index)).toISOString().slice(0, 10);
  const text = ["No contributions", "1 contribution", "1,234 contributions"][index] ?? "No contributions";
  return `<td data-date="${date}" id="day-${index}" data-level="${[0, 1, 4][index] ?? 0}"></td>
    <tool-tip for="day-${index}">${text} on ${date}</tool-tip>`;
}).reverse().join("");

test("calendar orders GitHub cells by date and reads contribution counts by tooltip ID", () => {
  const days = parseContributionCalendar(calendar);
  assert.equal(days.length, 367);
  assert.deepEqual(days.slice(0, 3), [
    { date: "2024-01-07", contributions: 0, level: 0 },
    { date: "2024-01-08", contributions: 1, level: 1 },
    { date: "2024-01-09", contributions: 1234, level: 4 },
  ]);
  assert.equal(days[53].date, "2024-02-29");
  assert.equal(days.at(-1).date, "2025-01-07");
});

test("calendar refuses invalid data even if 365 earlier days still look complete", () => {
  for (const html of [
    calendar.replace('for="day-366"', 'for="missing"'),
    calendar.replace('data-level="0"', 'data-level="5"'),
    calendar.replace("1,234 contributions", "1,,2 contributions"),
    calendar.replace('data-date="2024-03-01"', 'data-date="2024-02-30"'),
    calendar.replace('data-date="2024-02-29"', 'data-date="2024-02-28"'),
    "<html>Unavailable</html>",
  ]) assert.throws(() => parseContributionCalendar(html), /calendar/);
});

function item(id, sha, date = "2024-02-29T22:45:00Z") {
  return { repository: { id }, sha: sha.repeat(40), commit: { author: { date } } };
}

function page(total, ...items) {
  return parseCommitSearchPage({ incomplete_results: false, total_count: total, items });
}

test("commit counts aggregate pages and keep matching SHAs in different repositories", () => {
  const first = page(3, item(1, "a"), item(2, "a"));
  const next = page(3, item(1, "b", "2024-03-01T10:00:00Z"));
  assert.deepEqual(countCommitsByDay(first, [next]), { "2024-02-29": 2, "2024-03-01": 1 });
  assert.deepEqual(countCommitsByDay(page(0), []), {});
});

test("incomplete, shifting and duplicated commit pages cannot produce partial totals", () => {
  const first = page(2, item(1, "a"));
  assert.throws(() => parseCommitSearchPage({ total_count: 0, items: [], incomplete_results: true }), /incomplete/);
  assert.throws(() => countCommitsByDay(first, []), /changed/);
  assert.throws(() => countCommitsByDay(first, [page(3, item(1, "b"))]), /changed/);
  assert.throws(() => countCommitsByDay(first, [page(2, item(1, "A"))]), /duplicate/);
});

test("commit search rejects malformed IDs, SHAs and impossible dates", () => {
  assert.throws(() => page(1, item(0, "a")), /invalid/);
  assert.throws(() => page(1, item(1, "x")), /invalid/);
  assert.throws(() => page(1, item(1, "a", "2026-02-30T12:00:00Z")), /invalid/);
});
