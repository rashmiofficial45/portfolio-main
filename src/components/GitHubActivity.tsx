"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import activity from "@/data/github-contributions.json";
import publicCommits from "@/data/github-public-commits.json";
import { githubProfileUrl } from "@/data/profile";

const month = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const start = new Date(activity.start);
const end = new Date(activity.end);
const dayInMs = 86_400_000;
// GitHub's public commit search snapshot, grouped by author date.
const commitCounts: Record<string, number | undefined> = publicCommits;
const days = activity.weeks.flat().map(([contributions, level], index) => {
  const day = new Date(start.getTime() + index * dayInMs);
  return { contributions, level, label: date.format(day), commits: commitCounts[day.toISOString().slice(0, 10)] ?? 0 };
});
const total = days.reduce((sum, day) => sum + day.contributions, 0);
const monthLabels = activity.weeks.flatMap((_, week) => {
  const sunday = new Date(start.getTime() + week * 7 * dayInMs);
  return sunday.getUTCDate() <= 7
    ? [{ label: month.format(sunday), week }]
    : [];
});

function commitLabel(count: number) {
  return count + (count === 1 ? " public commit" : " public commits");
}

function contributionLabel(count: number) {
  return count + (count === 1 ? " contribution" : " contributions");
}

export default function GitHubActivity() {
  const figure = useRef<HTMLElement>(null);
  const calendar = useRef<HTMLDivElement>(null);
  const [focusedDay, setFocusedDay] = useState(days.length - 1);
  const [active, setActive] = useState<{ day: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const grid = calendar.current;
    if (grid) grid.scrollLeft = grid.scrollWidth - grid.clientWidth;
  }, []);

  function showDay(day: number, cell: HTMLElement) {
    const box = figure.current?.getBoundingClientRect();
    if (!box) return;

    const target = cell.getBoundingClientRect();
    const x = target.left + target.width / 2 - box.left;
    setActive(x < 0 || x > box.width ? null : { day, x, y: target.top - box.top });
  }

  function navigateCalendar(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      setActive(null);
      return;
    }

    const offsets: Partial<Record<string, number>> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 };
    const offset = offsets[event.key];
    if (offset === undefined && event.key !== "Home" && event.key !== "End") return;

    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? days.length - 1 :
      Math.max(0, Math.min(days.length - 1, focusedDay + (offset ?? 0)));
    event.currentTarget.querySelector<HTMLButtonElement>('[data-day="' + next + '"]')?.focus();
  }

  return (
    <figure ref={figure} className="activity-figure">
      <div
        ref={calendar}
        className="contribution-calendar"
        role="group"
        aria-label="Daily GitHub activity. Use arrow keys to navigate dates."
        style={{ gridTemplateColumns: `repeat(${activity.weeks.length}, minmax(var(--calendar-cell-min, 0px), 1fr))` }}
        onKeyDown={navigateCalendar}
        onScroll={(event) => {
          if (!active) return;
          const cell = event.currentTarget.querySelector<HTMLElement>(`[data-day="${active.day}"]`);
          if (cell) showDay(active.day, cell);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "touch") return;
          const focused = document.activeElement;
          if (focused instanceof HTMLButtonElement && event.currentTarget.contains(focused) && focused.matches(":focus-visible")) {
            showDay(focusedDay, focused);
          } else {
            setActive(null);
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
        }}
      >
        {monthLabels.map(({ label, week }) => (
          <span aria-hidden="true" className="calendar-month" key={week} style={{ gridColumn: (week + 1) + " / span 4" }}>
            {label}
          </span>
        ))}
        {days.map(({ contributions, level, label, commits }, index) => (
          <button
            type="button"
            className="calendar-day"
            key={index}
            style={{ gridColumn: Math.floor(index / 7) + 1, gridRow: (index % 7) + 2 }}
            data-level={level}
            data-day={index}
            tabIndex={index === focusedDay ? 0 : -1}
            aria-label={label + ", " + commitLabel(commits) + ", " + contributionLabel(contributions)}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") showDay(index, event.currentTarget);
            }}
            onFocus={(event) => {
              setFocusedDay(index);
              showDay(index, event.currentTarget);
            }}
            onClick={(event) => showDay(index, event.currentTarget)}
          />
        ))}
      </div>
      {active && (
        <div
          className="activity-tooltip"
          aria-hidden="true"
          style={{ left: "clamp(90px, " + active.x + "px, calc(100% - 90px))", top: active.y }}
        >
          <span>{days[active.day].label}</span>
          <strong>{commitLabel(days[active.day].commits)}</strong>
          <span>{contributionLabel(days[active.day].contributions)}</span>
        </div>
      )}
      <figcaption className="activity-caption">
        <span className="calendar-scroll-hint">Scroll for more dates</span>
        <span className="activity-summary">{total.toLocaleString("en-US")} public contributions · {date.format(start)} – {date.format(end)}</span>
        <span className="calendar-legend" aria-hidden="true">
          Less
          {[0, 1, 2, 3, 4].map((level) => <span className="calendar-day" key={level} data-level={level} />)}
          More
        </span>
        <a className="activity-profile-caption" href={githubProfileUrl} target="_blank" rel="noopener">
          View profile <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}
