"use client";

import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { animate, useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import type { ActivityDay } from "@/lib/github-activity";

const shortDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const wheelPause = 200;

function positionCalendar(dialog: HTMLDialogElement, trigger: HTMLButtonElement) {
  const edge = 12;
  const gap = 7;
  const anchor = trigger.getBoundingClientRect();
  const width = dialog.offsetWidth;
  const height = dialog.offsetHeight;
  const left = anchor.left + (anchor.width - width) / 2;
  const below = anchor.bottom + gap;
  const above = Math.max(edge, anchor.top - height - gap);
  const opensAbove = below + height > window.innerHeight - edge && anchor.top > window.innerHeight - anchor.bottom;
  dialog.style.left = `${Math.max(edge, Math.min(left, window.innerWidth - width - edge))}px`;
  dialog.style.top = `${opensAbove ? above : Math.max(edge, Math.min(below, window.innerHeight - height - edge))}px`;
  return opensAbove;
}

export default function ActivityDatePicker({
  days,
  selectedIndex,
  onSelect,
}: {
  days: ActivityDay[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const dayGrid = useRef<HTMLDivElement>(null);
  const monthAnimation = useRef<ReturnType<typeof animate> | null>(null);
  const wheel = useRef({ time: 0, distance: 0, handled: false });
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const dialogId = useId();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(selectedIndex);
  const lastIndex = days.length - 1;
  const selected = days[selectedIndex];
  const selectedLabel = shortDate.format(new Date(selected.date));
  const monthStarts = useMemo(() => days.flatMap(({ date }, index) => (
    index === 0 || date.slice(0, 7) !== days[index - 1].date.slice(0, 7) ? [index] : []
  )), [days]);
  const monthIndex = monthStarts.findLastIndex(start => start <= cursor);
  const first = monthStarts[monthIndex];
  const end = monthStarts[monthIndex + 1] ?? days.length;
  const firstDate = new Date(days[first].date);
  const leadingDays = firstDate.getUTCDay();

  useEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    function preventUnneededScroll(event: WheelEvent) {
      if (event.ctrlKey || !panel) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (horizontal || panel.scrollHeight <= panel.clientHeight) event.preventDefault();
    }
    panel.addEventListener("wheel", preventUnneededScroll, { passive: false });
    return () => panel.removeEventListener("wheel", preventUnneededScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    function updatePosition() {
      const panel = dialog.current;
      const anchor = trigger.current;
      if (!panel?.open || !anchor) return;
      if (!anchor.getClientRects().length) panel.close();
      else positionCalendar(panel, anchor);
    }

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, { passive: true });
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition);
    };
  }, [open]);

  function focusDay(index: number) {
    dialog.current?.querySelector<HTMLButtonElement>(`[data-picker-day="${index}"]`)?.focus({ preventScroll: true });
  }

  function openCalendar() {
    if (!dialog.current || !trigger.current || !surface.current) return;
    wheel.current = { time: 0, distance: 0, handled: false };
    swiped.current = false;
    flushSync(() => {
      setCursor(selectedIndex);
      setOpen(true);
    });
    dialog.current.showModal();
    const opensAbove = positionCalendar(dialog.current, trigger.current);
    focusDay(selectedIndex);

    if (!reduceMotion) {
      surface.current.style.transformOrigin = opensAbove ? "bottom center" : "top center";
      animate(surface.current, {
        transform: [`translateY(${opensAbove ? 4 : -4}px) scale(0.97)`, "translateY(0px) scale(1)"],
        opacity: [0.45, 1],
      }, { duration: 0.21, ease: [0.16, 1, 0.3, 1] });
    }
  }

  function moveCursor(index: number) {
    const next = Math.max(0, Math.min(index, lastIndex));
    flushSync(() => setCursor(next));
    if ((next < first || next >= end) && dialog.current && trigger.current) {
      positionCalendar(dialog.current, trigger.current);
      if (dayGrid.current && !reduceMotion) {
        monthAnimation.current?.stop();
        monthAnimation.current = animate(dayGrid.current, {
          transform: [`translateX(${next < first ? -10 : 10}px)`, "translateX(0px)"],
          opacity: [0.55, 1],
        }, { duration: 0.18, ease: [0.16, 1, 0.3, 1] });
      }
    }
    focusDay(next);
  }

  function indexForMonth(index: number) {
    const start = monthStarts[index];
    const limit = (monthStarts[index + 1] ?? days.length) - 1;
    const dayOfMonth = Number(days[cursor].date.slice(8));
    const firstDayOfMonth = Number(days[start].date.slice(8));
    return Math.max(start, Math.min(start + dayOfMonth - firstDayOfMonth, limit));
  }

  function moveMonth(direction: number) {
    const next = monthIndex + direction;
    if (next >= 0 && next < monthStarts.length) moveCursor(indexForMonth(next));
  }

  function navigateDays(event: KeyboardEvent<HTMLDivElement>) {
    const weekday = new Date(days[cursor].date).getUTCDay();
    const offsets: Partial<Record<string, number>> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday,
    };
    const offset = offsets[event.key];
    if (offset !== undefined) {
      event.preventDefault();
      moveCursor(cursor + offset);
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      moveMonth(event.key === "PageUp" ? -1 : 1);
    }
  }

  function selectAndClose(index: number) {
    onSelect(index);
    dialog.current?.close();
  }

  return (
    <div className="activity-date-controls" role="group" aria-label="Activity by date">
      <button type="button" aria-label="Previous day" disabled={selectedIndex === 0} onClick={() => onSelect(selectedIndex - 1)}>
        <ChevronLeft size={17} aria-hidden="true" />
      </button>
      <button
        ref={trigger}
        type="button"
        className="activity-date-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        aria-label={`Choose activity date, ${selectedLabel}`}
        onClick={openCalendar}
      >
        <CalendarDays size={16} aria-hidden="true" />
        <time dateTime={selected.date}>{selectedLabel}</time>
        <ChevronDown size={13} aria-hidden="true" />
      </button>
      <button type="button" aria-label="Next day" disabled={selectedIndex === lastIndex} onClick={() => onSelect(selectedIndex + 1)}>
        <ChevronRight size={17} aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        id={dialogId}
        className="activity-calendar-dialog"
        aria-label="Choose an activity date"
        onWheel={(event) => {
          if (event.ctrlKey) return;
          const gesture = wheel.current;
          if (event.timeStamp - gesture.time >= wheelPause) {
            gesture.distance = 0;
            gesture.handled = false;
          }
          gesture.time = event.timeStamp;
          if (gesture.handled || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
          gesture.distance += event.deltaX * (event.deltaMode === 1 ? 16 : 1);
          if (Math.abs(gesture.distance) >= 48) {
            gesture.handled = true;
            moveMonth(Math.sign(gesture.distance));
          }
        }}
        onPointerDown={(event) => {
          swiped.current = false;
          if (event.isPrimary && event.pointerType !== "mouse" && event.target !== event.currentTarget) {
            swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          }
        }}
        onPointerCancel={() => { swipe.current = null; }}
        onPointerUp={(event) => {
          const start = swipe.current;
          if (!start || start.id !== event.pointerId) return;
          swipe.current = null;
          const x = event.clientX - start.x;
          const y = event.clientY - start.y;
          if (Math.abs(x) >= 30 && Math.abs(x) > Math.abs(y) * 1.25) {
            swiped.current = true;
            moveMonth(Math.sign(x));
          }
        }}
        onClickCapture={(event) => {
          if (swiped.current && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
            swiped.current = false;
          }
        }}
        onClose={() => {
          setOpen(false);
          if (document.activeElement === document.body) trigger.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
            event.currentTarget.close();
          }
        }}
      >
        <div ref={surface} className="activity-calendar-surface">
          <div className="activity-calendar-header">
            <button type="button" aria-label="Previous month" disabled={monthIndex === 0} onClick={() => moveMonth(-1)}>
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span aria-live="polite">{monthName.format(firstDate)}</span>
            <button type="button" aria-label="Next month" disabled={monthIndex === monthStarts.length - 1} onClick={() => moveMonth(1)}>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="activity-calendar-week" aria-hidden="true">
            {weekdays.map(day => <span key={day}>{day}</span>)}
          </div>
          <div ref={dayGrid} className="activity-calendar-grid" role="group" aria-label="Days of the month" onKeyDown={navigateDays}>
            {Array.from({ length: leadingDays }, (_, index) => <span key={index} aria-hidden="true" />)}
            {days.slice(first, end).map((day, offset) => {
              const index = first + offset;
              const label = fullDate.format(new Date(day.date));
              const count = day.contributions;
              return (
                <button
                  key={day.date}
                  type="button"
                  className="activity-calendar-date"
                  data-picker-day={index}
                  data-level={day.level}
                  aria-label={`${label}, ${count} ${count === 1 ? "contribution" : "contributions"}`}
                  aria-pressed={index === selectedIndex}
                  tabIndex={index === cursor ? 0 : -1}
                  onClick={() => selectAndClose(index)}
                >
                  {Number(day.date.slice(8))}
                </button>
              );
            })}
          </div>
          <div className="activity-calendar-footer">
            <button type="button" className="activity-calendar-latest" onClick={() => selectAndClose(lastIndex)}>Latest date</button>
            <button type="button" className="activity-calendar-close" aria-label="Close calendar" onClick={() => dialog.current?.close()}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
