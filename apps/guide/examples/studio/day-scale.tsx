import { cssVars } from "@openboa/yogurt";

interface DayEvent {
  id: string;
  time: string;
  enabled: boolean;
  title: string;
}

const ticks = Array.from({ length: 49 }, (_, index) => {
  const x = `${(index / 48) * 100}%`;
  const major = index % 12 === 0;
  return (
    <g key={x}>
      <line x1={x} x2={x} y1={major ? 10 : index % 2 ? 20 : 16} y2={24} />
      {major && (
        <text x={x} y={44}>
          {String(index / 2).padStart(2, "0")}
        </text>
      )}
    </g>
  );
});

function position(time: string) {
  const [hours, minutes] = time.split(":");
  return `${((Number(hours) * 60 + Number(minutes)) / 1440) * 100}%`;
}

/** A point denotes a start time. Coincident starts share the same tick. */
export function DayScale({ events }: { events: readonly DayEvent[] }) {
  const labels = events.map(
    ({ time, title, enabled }) => `${time} ${title}${enabled ? "" : " (off)"}`,
  );
  return (
    <figure
      className="studio-day-scale"
      aria-label={`Routine starts in UTC · ${labels.join(", ") || "None"}`}
    >
      <svg width="100%" height={48} aria-hidden="true">
        {ticks}
      </svg>
      {events.map(({ id, time, enabled }) => (
        <span
          key={id}
          aria-hidden="true"
          data-enabled={enabled}
          style={cssVars({ "--studio-start": position(time) })}
        />
      ))}
    </figure>
  );
}
