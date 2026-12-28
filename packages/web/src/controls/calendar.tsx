"use client";
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  Calendar as SDKCalendar,
} from "@ui-sdk/react/calendar";
import { cx, Icon } from "../foundation/foundation.js";

type DateValue = {
  label: string;
  value?: string;
  onValueChange: (date: string) => void;
  min?: string;
  max?: string;
  className?: string;
};

function validIsoDate(value?: string): string | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [y, m, d] = value.split("-").map(Number);
  if (y === undefined || m === undefined || d === undefined) return undefined;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return undefined;
  }
  return value;
}

export function Calendar({ label, value, min, max, onValueChange, className }: DateValue) {
  const selected = validIsoDate(value) ?? null;
  const minDate = validIsoDate(min);
  const maxDate = validIsoDate(max);

  return (
    <SDKCalendar
      aria-label={label}
      className={cx("yg-calendar", className)}
      onFocusCapture={({ currentTarget, target }) => {
        if (currentTarget.scrollWidth > currentTarget.clientWidth) {
          target.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }}
      value={selected}
      defaultMonth={(selected ?? minDate)?.slice(0, 7)}
      min={minDate}
      max={maxDate}
      showOutsideDays={false}
      onValueChange={(next) => {
        if (typeof next === "string" && next) onValueChange(next);
      }}
    >
      <div className="yg-calendar-header">
        <CalendarPrevious
          className="yg-button yg-icon-button yg-calendar-nav"
          data-emphasis="quiet"
          aria-label="Previous month"
        >
          <Icon name="back" size={14} />
        </CalendarPrevious>
        <CalendarHeading className="yg-calendar-heading" />
        <CalendarNext
          className="yg-button yg-icon-button yg-calendar-nav"
          data-emphasis="quiet"
          aria-label="Next month"
        >
          <Icon name="next" size={14} />
        </CalendarNext>
      </div>
      <CalendarGrid className="yg-calendar-grid">
        <CalendarWeekdays className="yg-calendar-weekdays">
          {(index) => <CalendarWeekday index={index} className="yg-calendar-weekday" />}
        </CalendarWeekdays>
        <CalendarWeeks className="yg-calendar-weeks">
          {(cell) => <CalendarDay value={cell.date} className="yg-calendar-day" />}
        </CalendarWeeks>
      </CalendarGrid>
    </SDKCalendar>
  );
}
