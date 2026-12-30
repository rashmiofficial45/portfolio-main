"use client";

import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, domAnimation, LazyMotion, useIsPresent, usePresenceData, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { animate } from "motion/mini";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import type { ActivityDay } from "@/lib/github-activity";
import { triggerHaptic } from "@/lib/haptics";

const shortDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const wheelPause = 200;

// Scroll only the picker when a short viewport clips the keyboard focus ring.
function revealFocusedDay(panel: HTMLDialogElement) {
  if (panel.scrollHeight <= panel.clientHeight) return;
  const day = panel.querySelector(".activity-calendar-date:focus");
  if (!day) return;
  const bounds = panel.getBoundingClientRect();
  const { top, bottom } = day.getBoundingClientRect();
  const inset = 4;
  if (top < bounds.top + inset) panel.scrollTop -= bounds.top + inset - top;
  else if (bottom > bounds.bottom - inset) panel.scrollTop += bottom - bounds.bottom + inset;
}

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

function CalendarMonth({
  days, first, leadingDays, cursor, selectedIndex, onKeyDown, onSelect,
}: {
  days: ActivityDay[];
  first: number;
  leadingDays: number;
  cursor: number;
  selectedIndex: number;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onSelect: (index: number) => void;
}) {
  const present = useIsPresent();
  const direction: number = usePresenceData() ?? 0;
  const reduceMotion = useReducedMotion();

  return (
    <m.div
      className="activity-calendar-grid"
      role="group"
      aria-label="Days of the month"
      aria-hidden={!present || undefined}
      inert={!present}
      onKeyDown={onKeyDown}
      initial={reduceMotion ? false : { opacity: 0, x: direction * 22 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, x: direction * -22, transition: { duration: 0.18, ease: "easeIn" } }}
      transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {Array.from({ length: leadingDays }, (_, index) => <span key={index} aria-hidden="true" />)}
      {days.map((day, offset) => {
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
            onClick={() => onSelect(index)}
          >
            {Number(day.date.slice(8))}
          </button>
        );
      })}
    </m.div>
  );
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
  const wheel = useRef({ time: 0, distance: 0, handled: false });
  const swipe = useRef<{ id: number; x: number; y: number; inside: boolean } | null>(null);
  const ignorePointerClick = useRef(false);
  const dialogId = useId();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  // Track the browsed day separately so Escape can dismiss the picker without committing a selection.
  const [cursorDate, setCursorDate] = useState(days[selectedIndex].date);
  const cursorIndex = days.findIndex(day => day.date === cursorDate);
  // If the live calendar drops the week currently being browsed, stay at its nearest edge.
  const cursor = cursorIndex >= 0 ? cursorIndex : cursorDate < days[0].date ? 0 : days.length - 1;
  const [direction, setDirection] = useState(0);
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

  useLayoutEffect(() => {
    const panel = dialog.current;
    const anchor = trigger.current;
    if (!open || !panel || !anchor) return;

    const root = document.documentElement;
    const { scrollX, innerWidth } = window;
    let pageY = window.scrollY;
    root.style.setProperty("--activity-page-top", `${-pageY}px`);
    root.style.setProperty("--activity-page-gutter", `${innerWidth - root.clientWidth}px`);
    root.setAttribute("data-activity-calendar-open", "");

    const updatePosition = () => {
      if (!panel.open) return;
      // A rotation reflows the content above the fixed page. Keep the calendar
      // in view while the dialog is open and restore the adjusted offset on close.
      const visible = anchor.getClientRects().length > 0;
      const activity = anchor.closest("figure") ?? anchor;
      const { top, height } = activity.getBoundingClientRect();
      const margin = parseFloat(getComputedStyle(anchor).scrollMarginTop);
      if (top < margin || top + anchor.offsetHeight > window.innerHeight) {
        const target = Math.max(margin, (window.innerHeight + margin - height) / 2);
        pageY = Math.max(0, pageY + top - target);
        root.style.setProperty("--activity-page-top", `${-pageY}px`);
      }
      if (visible) {
        positionCalendar(panel, anchor);
        revealFocusedDay(panel);
      } else panel.close();
    };
    function closeForHistory() {
      // Release the fixed body before the browser restores its history scroll position.
      panel?.close();
      flushSync(() => setOpen(false));
    }
    window.addEventListener("popstate", closeForHistory);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("popstate", closeForHistory);
      window.removeEventListener("resize", updatePosition);
      root.removeAttribute("data-activity-calendar-open");
      root.style.removeProperty("--activity-page-top");
      root.style.removeProperty("--activity-page-gutter");
      window.scrollTo({ left: scrollX, top: pageY, behavior: "instant" });
    };
  }, [open]);

  useEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    function preventUnneededScroll(event: WheelEvent) {
      if (event.ctrlKey || !panel?.open) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (horizontal || panel.scrollHeight <= panel.clientHeight) event.preventDefault();
    }
    panel.addEventListener("wheel", preventUnneededScroll, { passive: false });
    return () => panel.removeEventListener("wheel", preventUnneededScroll);
  }, []);

  function focusDay(index: number) {
    const panel = dialog.current;
    if (!panel) return;
    panel.querySelector<HTMLButtonElement>(`.activity-calendar-grid:not([inert]) [data-picker-day="${index}"]`)?.focus({ preventScroll: true });
    revealFocusedDay(panel);
  }

  function openCalendar() {
    if (!dialog.current || !trigger.current || !surface.current) return;
    wheel.current = { time: 0, distance: 0, handled: false };
    ignorePointerClick.current = false;
    swipe.current = null;
    flushSync(() => {
      setCursorDate(selected.date);
      setDirection(0);
      setOpen(true);
    });
    triggerHaptic("open");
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
    // Render the destination month synchronously so its day button exists when focus moves.
    const next = Math.max(0, Math.min(index, lastIndex));
    flushSync(() => {
      if (next < first || next >= end) setDirection(Math.sign(next - cursor));
      setCursorDate(days[next].date);
    });
    focusDay(next);
  }

  /** Preserve the day of month where possible, including when the dataset starts or ends mid-month. */
  function indexForMonth(index: number) {
    const start = monthStarts[index];
    const limit = (monthStarts[index + 1] ?? days.length) - 1;
    const dayOfMonth = Number(days[cursor].date.slice(8));
    const firstDayOfMonth = Number(days[start].date.slice(8));
    return Math.max(start, Math.min(start + dayOfMonth - firstDayOfMonth, limit));
  }

  function moveMonth(direction: number) {
    const next = monthIndex + direction;
    if (next >= 0 && next < monthStarts.length) {
      triggerHaptic("step");
      moveCursor(indexForMonth(next));
    }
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
          // Treat momentum events as part of one swipe until the wheel has been quiet for a full pause.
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
          if (!event.isPrimary) return;
          ignorePointerClick.current = false;
          if (event.pointerType === "mouse") return;
          const rect = event.currentTarget.getBoundingClientRect();
          swipe.current = {
            id: event.pointerId, x: event.clientX, y: event.clientY,
            inside: event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom,
          };
        }}
        onPointerCancel={(event) => {
          if (swipe.current?.id !== event.pointerId) return;
          swipe.current = null;
          ignorePointerClick.current = true;
        }}
        onPointerUp={(event) => {
          const start = swipe.current;
          if (!start || start.id !== event.pointerId) return;
          swipe.current = null;
          const x = event.clientX - start.x;
          const y = event.clientY - start.y;
          ignorePointerClick.current = Math.abs(x) >= 12 || Math.abs(y) >= 12;
          if (start.inside && Math.abs(x) >= 30 && Math.abs(x) > Math.abs(y) * 1.25) moveMonth(x > 0 ? -1 : 1);
        }}
        onClickCapture={(event) => {
          if (ignorePointerClick.current && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
            ignorePointerClick.current = false;
          }
        }}
        onClose={event => {
          // A queued close can arrive after a history change or an immediate reopen.
          if (!open || event.currentTarget.open) return;
          flushSync(() => setOpen(false));
          trigger.current?.focus({ preventScroll: true });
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
          <div className="activity-calendar-months">
            {open && (
              <LazyMotion features={domAnimation} strict>
                <AnimatePresence initial={false} custom={direction}>
                  <CalendarMonth
                    key={days[first].date.slice(0, 7)}
                    days={days.slice(first, end)}
                    first={first}
                    leadingDays={leadingDays}
                    cursor={cursor}
                    selectedIndex={selectedIndex}
                    onKeyDown={navigateDays}
                    onSelect={selectAndClose}
                  />
                </AnimatePresence>
              </LazyMotion>
            )}
          </div>
          <div className="activity-calendar-footer">
            <button type="button" className="activity-calendar-latest" onClick={() => selectAndClose(lastIndex)}>Latest date</button>
            <button type="button" className="activity-calendar-close" aria-label="Close calendar" onClick={() => { triggerHaptic("close"); dialog.current?.close(); }}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
