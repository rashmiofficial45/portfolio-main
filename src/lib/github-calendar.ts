const dayInMs = 86_400_000;

export type CalendarDay = {
  date: string;
  contributions: number;
  level: number;
};

export function isCalendarRange(days: CalendarDay[]) {
  // The grid starts on Sunday and covers a rolling year, including partial weeks.
  if (days.length < 365 || days.length > 54 * 7) return false;
  const start = Date.parse(days[0]?.date);
  return new Date(start).getUTCDay() === 0 &&
    days.every((day, index) => day?.date === new Date(start + index * dayInMs).toISOString().slice(0, 10));
}

/** Join tooltips to cells by ID because markup order can differ from chronological order. */
export function parseContributionCalendar(html: string): CalendarDay[] {
  const counts = new Map<string, number>();
  for (const [, id, count] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|\d+|\d{1,3}(?:,\d{3})+) contributions?\b/g)) {
    counts.set(id, count === "No" ? 0 : Number(count.replaceAll(",", "")));
  }

  const days: CalendarDay[] = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    const level = /\bdata-level="([0-4])"/.exec(tag)?.[1];
    const id = /\sid="([^"]+)"/.exec(tag)?.[1];
    const contributions = id ? counts.get(id) : undefined;
    // Dropping a broken final cell would silently make yesterday look like today.
    if (!date || level === undefined || contributions === undefined || !Number.isSafeInteger(contributions)) {
      throw new Error("GitHub returned an invalid contribution calendar cell");
    }
    days.push({ date, level: Number(level), contributions });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  if (!isCalendarRange(days)) {
    throw new Error("GitHub returned an incomplete contribution calendar");
  }
  return days;
}
