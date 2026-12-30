"use client";

import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import ActivityDatePicker from "@/components/ActivityDatePicker";
import { githubProfileUrl } from "@/data/profile";
import { isCalendarRange } from "@/lib/github-calendar";
import type { ActivityDay } from "@/lib/github-activity";
import { triggerHaptic } from "@/lib/haptics";

const month = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
function commitLabel(count: number | null) {
  if (count === null) return "Commit count unavailable";
  return count + (count === 1 ? " public commit" : " public commits");
}

function contributionLabel(count: number) {
  return count + (count === 1 ? " contribution" : " contributions");
}

// Keep the selection inside the horizontal scroller without moving the page.
function revealDay(grid: HTMLDivElement | null, index?: number) {
  const selector = index === undefined ? "[data-selected]" : `[data-day="${index}"]`;
  const cell = grid?.querySelector<HTMLButtonElement>(selector);
  if (!grid || !cell) return;

  const { left, right } = cell.getBoundingClientRect();
  const visibleLeft = grid.getBoundingClientRect().left + grid.clientLeft;
  const visibleRight = visibleLeft + grid.clientWidth;
  const padding = parseFloat(getComputedStyle(grid).paddingLeft);
  if (left < visibleLeft + padding) grid.scrollLeft += left - visibleLeft - padding;
  else if (right > visibleRight - padding) grid.scrollLeft += right - visibleRight + padding;
  return cell;
}

/** Validate the entire replacement before discarding the saved grid and its date positions. */
function isActivitySeries(value: unknown): value is ActivityDay[] {
  return Array.isArray(value) && isCalendarRange(value) && value.every(day =>
    Number.isSafeInteger(day.contributions) && day.contributions >= 0 &&
    Number.isInteger(day.level) && day.level >= 0 && day.level <= 4 &&
    (day.commits === null || (Number.isSafeInteger(day.commits) && day.commits >= 0))
  );
}

export default function GitHubActivity({ initialDays }: { initialDays: ActivityDay[] }) {
  const [liveDays, setLiveDays] = useState<ActivityDay[] | null>(null);
  const focusedGrid = useRef<Element | null>(null);

  useLayoutEffect(() => {
    // A live refresh can remove the focused date. Keep keyboard navigation in the same grid.
    const grid = focusedGrid.current;
    if (grid && (document.activeElement === document.body || document.activeElement?.closest("[inert]"))) {
      grid.querySelector<HTMLButtonElement>('button[tabindex="0"]:not([inert] *)')?.focus({ preventScroll: true });
    }
    focusedGrid.current = null;
  }, [liveDays]);

  useEffect(() => {
    const controller = new AbortController();

    async function refresh() {
      const response = await fetch("/api/github-activity", { signal: controller.signal });
      if (!response.ok) return;
      const days: unknown = await response.json();
      if (controller.signal.aborted || !isActivitySeries(days)) return;
      focusedGrid.current = document.activeElement?.closest(".contribution-calendar, .activity-calendar-months") ?? null;
      setLiveDays(days);
    }

    void refresh().catch(() => {
      // The saved calendar is still available if GitHub cannot be reached.
    });
    return () => controller.abort();
  }, []);

  const days = liveDays ?? initialDays;
  return <GitHubActivityCalendar
    days={days}
    savedCalendar={liveDays === null}
  />;
}

function GitHubActivityCalendar({ days, savedCalendar }: { days: ActivityDay[]; savedCalendar: boolean }) {
  const figure = useRef<HTMLElement>(null);
  const calendar = useRef<HTMLDivElement>(null);
  const lastDayIndex = days.length - 1;
  // The rolling calendar can gain or lose a week when live data replaces the snapshot.
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const selectedIndex = days.findIndex(day => day.date === selectedDate);
  const focusedDay = selectedIndex >= 0 ? selectedIndex : selectedDate && selectedDate < days[0].date ? 0 : lastDayIndex;
  const [active, setActive] = useState<{ day: number; date: string; x: number; y: number; below: boolean } | null>(null);
  const selectedDay = days[focusedDay];
  const tooltipDay = active && days[active.day]?.date === active.date ? days[active.day] : null;
  const total = days.reduce((sum, day) => sum + day.contributions, 0);
  const weekCount = Math.ceil(days.length / 7);
  const monthLabels = days.flatMap((day, index) => {
    if (index % 7 !== 0) return [];
    const sunday = new Date(day.date);
    return sunday.getUTCDate() <= 7 ? [{ label: month.format(sunday), week: index / 7 }] : [];
  });

  const showDay = useCallback((day: number, cell: HTMLElement) => {
    const box = figure.current?.getBoundingClientRect();
    if (!box) return;

    const target = cell.getBoundingClientRect();
    const x = target.left + target.width / 2 - box.left;
    const headerBottom = document.querySelector(".portfolio-header")?.getBoundingClientRect().bottom ?? 0;
    const below = target.top - headerBottom < 104 && window.innerHeight - target.bottom > target.top - headerBottom;
    setActive(x < 0 || x > box.width ? null : {
      day, date: days[day].date, x, y: (below ? target.bottom : target.top) - box.top, below,
    });
  }, [days]);

  // Moving a tooltip does not change the buttons or their accessible date labels.
  const dayButtons = useMemo(() => days.map((day, index) => (
    <button
      type="button"
      className="calendar-day"
      key={day.date}
      style={{ gridColumn: Math.floor(index / 7) + 1, gridRow: (index % 7) + 2 }}
      data-level={day.level}
      data-day={index}
      data-selected={index === focusedDay ? "" : undefined}
      tabIndex={index === focusedDay ? 0 : -1}
      aria-label={date.format(new Date(day.date)) + ", " + commitLabel(day.commits) + ", " + contributionLabel(day.contributions)}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") setActive(null);
        else showDay(index, event.currentTarget);
      }}
      onFocus={(event) => {
        setSelectedDate(day.date);
        if (event.currentTarget.matches(":focus-visible")) showDay(index, event.currentTarget);
      }}
      onClick={() => setSelectedDate(day.date)}
    />
  )), [days, focusedDay, showDay]);

  useEffect(() => {
    const grid = calendar.current;
    if (!grid) return;
    const updateSelection = () => {
      const cell = revealDay(grid);
      if (cell?.matches(":focus-visible")) showDay(Number(cell.dataset.day), cell);
      else setActive(null);
    };
    const observer = new ResizeObserver(updateSelection);
    observer.observe(grid);
    // A rapid rotation and back can reset scrollLeft between two identical
    // observations. A height-only toolbar resize should leave manual scrolling alone.
    let width = window.innerWidth;
    let height = window.innerHeight;
    function handleResize() {
      if (width !== window.innerWidth || height === window.innerHeight) updateSelection();
      width = window.innerWidth;
      height = window.innerHeight;
    }
    window.addEventListener("resize", handleResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [showDay]);

  function chooseDate(index: number) {
    setSelectedDate(days[index].date);
    setActive(null);
    revealDay(calendar.current, index);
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
    const next = event.key === "Home" ? 0 : event.key === "End" ? lastDayIndex :
      Math.max(0, Math.min(lastDayIndex, focusedDay + (offset ?? 0)));
    triggerHaptic("step");
    revealDay(calendar.current, next)?.focus({ preventScroll: true });
  }

  return (
    <figure ref={figure} className="activity-figure">
      <div className="activity-date-panel">
        <ActivityDatePicker days={days} selectedIndex={focusedDay} onSelect={chooseDate} />
        <p className="activity-date-result" role="status">
          <time className="sr-only" dateTime={selectedDay.date}>{date.format(new Date(selectedDay.date))}</time>
          <span><strong>{commitLabel(selectedDay.commits)}</strong> · {contributionLabel(selectedDay.contributions)}</span>
        </p>
      </div>
      <div
        ref={calendar}
        className="contribution-calendar"
        role="group"
        aria-label="Daily GitHub activity. Use arrow keys to navigate dates."
        style={{ gridTemplateColumns: `repeat(${weekCount}, minmax(var(--calendar-cell-min, 0px), 1fr))` }}
        onKeyDown={navigateCalendar}
        onScroll={(event) => {
          if (!active || !tooltipDay) return;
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
        {dayButtons}
      </div>
      {active && tooltipDay && (
        <div
          className="activity-tooltip"
          data-below={active.below || undefined}
          aria-hidden="true"
          style={{ left: "clamp(90px, " + active.x + "px, calc(100% - 90px))", top: active.y }}
        >
          <span>{date.format(new Date(tooltipDay.date))}</span>
          <strong>{commitLabel(tooltipDay.commits)}</strong>
          <span>{contributionLabel(tooltipDay.contributions)}</span>
        </div>
      )}
      <figcaption className="activity-caption">
        <span className="calendar-scroll-hint">Scroll for more dates</span>
        <span className="activity-summary">
          {total.toLocaleString("en-US")} public contributions · {date.format(new Date(days[0].date))} – {date.format(new Date(days[days.length - 1].date))}
          {savedCalendar && " · Saved snapshot"}
        </span>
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
