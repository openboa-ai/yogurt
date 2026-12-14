"use client";
import {
  Badge,
  Button,
  Card,
  EmptyResult,
  FilterBar,
  List,
  ListHeader,
  ListRow,
  type RoutineRecord,
  RoutineRow,
  Skeleton,
  Stack,
  Tabs,
  type Tone,
} from "@openboa/yogurt";
import { type ReactNode, useState } from "react";

type Category = "routines" | "skills" | "connections";
type CapabilityState = "ready" | "restricted" | "connected" | "disconnected";

function parseCategory(value: string): Category | undefined {
  if (value === "routines" || value === "skills" || value === "connections") {
    return value;
  }
  return undefined;
}

export interface CapabilityRecord {
  id: string;
  title: string;
  detail: string;
  state: CapabilityState;
}

const states = {
  ready: { label: "Ready", tone: "success" },
  restricted: { label: "Restricted", tone: "warning" },
  connected: { label: "Connected", tone: "success" },
  disconnected: { label: "Disconnected", tone: "neutral" },
} satisfies Record<CapabilityState, { label: string; tone: Tone }>;

function CapabilityRows({
  group,
  items,
  onInspect,
}: {
  group: "skills" | "connections";
  items: readonly CapabilityRecord[];
  onInspect?: (group: Category, id: string) => void;
}) {
  return (
    <List label={group} divided>
      {items.map((item) => {
        const state = states[item.state];
        return (
          <ListRow
            key={item.id}
            title={item.title}
            inlineMeta={<Badge tone={state.tone}>{state.label}</Badge>}
            description={item.detail}
            actions={
              onInspect ? (
                <Button
                  emphasis="quiet"
                  size="compact"
                  aria-label={`Inspect ${item.title}`}
                  onClick={() => onInspect(group, item.id)}
                >
                  Details
                </Button>
              ) : undefined
            }
          />
        );
      })}
    </List>
  );
}

export function OperationsLibrary({
  routines,
  skills,
  connections,
  loading,
  onInspect,
  onEditRoutine,
  onRunRoutine,
  onAdd,
}: {
  routines: readonly RoutineRecord[];
  skills: readonly CapabilityRecord[];
  connections: readonly CapabilityRecord[];
  loading?: boolean;
  onInspect?: (group: Category, id: string) => void;
  onEditRoutine?: (id: string) => void;
  onRunRoutine?: (id: string) => void;
  onAdd?: (group: Category) => void;
}) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Category>("routines");
  const term = query.trim().toLowerCase();
  const matches = (text: string) => text.toLowerCase().includes(term);
  const visible = {
    routines: routines.filter((r) => matches(`${r.title} ${r.cadence}`)),
    skills: skills.filter((s) => matches(`${s.title} ${s.detail}`)),
    connections: connections.filter((c) => matches(`${c.title} ${c.detail}`)),
  };
  function panel(group: Category, contents: ReactNode) {
    if (loading) return <Skeleton label={`Loading ${group}`} />;
    if (visible[group].length > 0) return contents;
    if (term) return <EmptyResult query={query.trim()} onClear={() => setQuery("")} />;
    return (
      <EmptyResult
        title={`No ${group} yet`}
        action={
          onAdd && (
            <Button emphasis="soft" onClick={() => onAdd(group)}>
              {group === "routines"
                ? "Add a routine"
                : group === "skills"
                  ? "Add a skill"
                  : "Add a connection"}
            </Button>
          )
        }
      />
    );
  }
  return (
    <Card className="yg-operations-library" density="compact">
      <Stack gap={6}>
        <div className="yg-operations-toolbar">
          <ListHeader
            title="Operations"
            action={
              !loading && (
                <Badge>
                  {`${visible[tab].length} ${visible[tab].length === 1 ? tab.slice(0, -1) : tab}`}
                </Badge>
              )
            }
          />
          <FilterBar
            label="Search operations"
            placeholder="Search routines, skills, or connections..."
            hiddenLabel
            size="compact"
            query={query}
            onQueryChange={setQuery}
          />
        </div>
        <div aria-busy={loading || undefined}>
          <Tabs
            label="Operations type"
            presentation="underline"
            value={tab}
            onValueChange={(id) => {
              const next = parseCategory(id);
              if (next) setTab(next);
            }}
            items={[
              {
                id: "routines",
                label: "Routines",
                panel: panel(
                  "routines",
                  <ul className="yg-operations-list" aria-label="Routines">
                    {visible.routines.map((routine) => (
                      <li key={routine.id}>
                        <RoutineRow
                          routine={routine}
                          onInspect={onInspect && ((id) => onInspect("routines", id))}
                          onEdit={onEditRoutine}
                          onRun={onRunRoutine}
                        />
                      </li>
                    ))}
                  </ul>,
                ),
              },
              {
                id: "skills",
                label: "Skills",
                panel: panel(
                  "skills",
                  <CapabilityRows group="skills" items={visible.skills} onInspect={onInspect} />,
                ),
              },
              {
                id: "connections",
                label: "Connections",
                panel: panel(
                  "connections",
                  <CapabilityRows
                    group="connections"
                    items={visible.connections}
                    onInspect={onInspect}
                  />,
                ),
              },
            ]}
          />
        </div>
      </Stack>
    </Card>
  );
}
