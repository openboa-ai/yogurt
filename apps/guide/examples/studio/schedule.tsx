import * as Y from "@openboa/yogurt";
import { useLayoutEffect, useRef, useState } from "react";
import { face } from "./agent-face";
import { DayScale } from "./day-scale";
import { type AgentRecord, brief, options } from "./fixtures";

interface Routine {
  id: string;
  title: string;
  agent: string;
  date: string;
  time: string;
  enabled: boolean;
}

const morning: Routine = {
  id: "morning-routine",
  title: "Morning source review",
  date: brief.date,
  time: "09:00",
  agent: "Sol",
  enabled: true,
};

const scheduleDate = new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "UTC" });

function RoutineForm({
  agents,
  date,
  event,
  save,
  discard,
}: {
  agents: readonly AgentRecord[];
  date: string;
  event?: Routine;
  save: (item: Routine) => void;
  discard: () => void;
}) {
  const [title, setTitle] = useState(event?.title ?? "");
  const [day, setDay] = useState(date);
  const [time, setTime] = useState(event?.time ?? "09:00");
  const [owner, setOwner] = useState(event?.agent ?? "Sol");
  const assigneeNames = [...new Set(agents.map((person) => person.name))];
  const changed =
    !event ||
    event.title !== title.trim() ||
    event.time !== time ||
    event.agent !== owner ||
    event.date !== day;
  const ready = changed && !!title.trim() && !!time && !!day;
  return (
    <form
      aria-label={event ? "Edit routine" : "New routine"}
      onSubmit={(action) => {
        action.preventDefault();
        if (ready)
          save({
            id: event?.id ?? crypto.randomUUID(),
            title: title.trim(),
            date: day,
            time,
            agent: owner,
            enabled: event?.enabled ?? true,
          });
      }}
    >
      <Y.Stack gap={8}>
        <Y.TextField
          label="Routine name"
          value={title}
          onChange={(action) => setTitle(action.target.value)}
          required
        />
        <div className="studio-routine-inputs">
          <Y.TextField
            label="Date"
            type="date"
            min="0001-01-01"
            max="9999-12-31"
            required
            value={day}
            onChange={(action) => setDay(action.target.value)}
          />
          <Y.TextField
            label="Time"
            type="time"
            required
            value={time}
            onChange={(action) => setTime(action.target.value)}
          />
          <Y.Select
            label="Assign to"
            options={options(...assigneeNames)}
            value={owner}
            onValueChange={setOwner}
          />
        </div>
        <Y.Stack gap={4}>
          {event && changed && (
            <Y.Text variant="meta" mono>
              − {event.date} · {event.time} UTC · {event.agent} · {event.title}
            </Y.Text>
          )}
          <Y.Text variant="help">Only this routine changes in the sample. Times are in UTC.</Y.Text>
        </Y.Stack>
        <Y.ButtonGroup label="Routine actions" justify="end">
          <Y.Button emphasis="quiet" onClick={discard}>
            Cancel
          </Y.Button>
          <Y.Button type="submit" disabled={!ready}>
            {event ? "Save changes" : "Save routine"}
          </Y.Button>
        </Y.ButtonGroup>
      </Y.Stack>
    </form>
  );
}

export function useSchedule() {
  const [date, setDate] = useState(brief.date);
  const [events, setEvents] = useState([morning]);
  const [editing, setEditing] = useState<string>();
  return { date, setDate, events, setEvents, editing, setEditing };
}

export function Schedule({
  agents,
  schedule,
}: {
  agents: readonly AgentRecord[];
  schedule: ReturnType<typeof useSchedule>;
}) {
  const { date, setDate, events, setEvents, editing, setEditing } = schedule;
  const [open, setOpen] = useState(false);
  const pane = useRef<HTMLDivElement>(null);
  const previous = useRef(editing);
  useLayoutEffect(() => {
    if (editing) pane.current?.querySelector<HTMLInputElement>("form input")?.focus();
    else if (previous.current)
      pane.current
        ?.querySelector<HTMLButtonElement>(`[data-routine="${previous.current}"]`)
        ?.focus();
    previous.current = editing;
  }, [editing]);
  const scheduled = events
    .filter((item) => item.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));
  const next = scheduled.find((item) => item.enabled);
  const day = scheduleDate.format(new Date(`${date}T00:00:00Z`));
  function save(item: Routine) {
    setEvents((current) =>
      current.some((entry) => entry.id === item.id)
        ? current.map((entry) => (entry.id === item.id ? item : entry))
        : [...current, item],
    );
    setDate(item.date);
    setOpen(false);
    setEditing(undefined);
  }
  return (
    <div className="studio-split-pane" ref={pane}>
      <Y.Stack gap={12}>
        <Y.Inline className="studio-split">
          <Y.CausalShutter triggerKey={date}>
            <Y.Heading level={3} className="studio-heading">
              {day}
            </Y.Heading>
          </Y.CausalShutter>
          <Y.Button emphasis="soft" onClick={() => setOpen(true)} disabled={!!editing}>
            <Y.Icon name="plus" size={14} />
            Add routine
          </Y.Button>
        </Y.Inline>
        <Y.Stack gap={12} className="studio-panel">
          <Y.Text variant="help">Next run on this date · Sample schedule</Y.Text>
          <Y.CausalShutter triggerKey={`${next?.time} ${next?.agent} ${next?.title}`}>
            <Y.Stack aria-live="polite" aria-atomic="true">
              <Y.Heading level={3} className="studio-heading">
                {next ? `${next.time} UTC` : "No active routines"}
              </Y.Heading>
              {next && (
                <Y.Inline>
                  {face(next.agent, 24, agents, true)}
                  <Y.Text variant="label">{next.agent}</Y.Text>
                  <Y.Text>{next.title}</Y.Text>
                </Y.Inline>
              )}
            </Y.Stack>
          </Y.CausalShutter>
          <DayScale events={scheduled} />
        </Y.Stack>
        {scheduled.length === 0 && <Y.Text variant="help">Nothing scheduled.</Y.Text>}
        {scheduled.map((item) => (
          <Y.CausalShutter key={item.id} triggerKey={Number(editing === item.id)}>
            {editing === item.id ? (
              <RoutineForm
                agents={agents}
                date={date}
                event={item}
                save={save}
                discard={() => setEditing(undefined)}
              />
            ) : (
              <div className="studio-routine-row">
                {face(item.agent, 26, agents)}
                <Y.Switch
                  label={`${item.time} · ${item.title}`}
                  help={item.agent}
                  checked={item.enabled}
                  onCheckedChange={(enabled) =>
                    setEvents((current) =>
                      current.map((entry) =>
                        entry.id === item.id ? { ...entry, enabled } : entry,
                      ),
                    )
                  }
                />
                <Y.IconButton
                  data-routine={item.id}
                  label={`Edit ${item.title}`}
                  icon="edit"
                  emphasis="quiet"
                  disabled={!!editing}
                  onClick={() => setEditing(item.id)}
                />
              </div>
            )}
          </Y.CausalShutter>
        ))}
      </Y.Stack>
      <Y.Stack className="studio-panel" gap={8}>
        <Y.Heading level={4}>Calendar</Y.Heading>
        <div inert={!!editing}>
          <Y.Calendar
            key={date.slice(0, 7)}
            label="Schedule date"
            value={date}
            onValueChange={setDate}
          />
        </div>
        {editing && (
          <Y.Text variant="help">Save or cancel this edit before switching dates.</Y.Text>
        )}
      </Y.Stack>
      <Y.Dialog title="Add routine" open={open} onOpenChange={setOpen}>
        {open && (
          <RoutineForm agents={agents} date={date} save={save} discard={() => setOpen(false)} />
        )}
      </Y.Dialog>
    </div>
  );
}
