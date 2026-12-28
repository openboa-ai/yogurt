import * as Y from "@openboa/yogurt";
import { useState } from "react";
import { companyRoster } from "./company";
import { type AgentRecord, options, type studioFiles, type View, workspaceViews } from "./fixtures";
import type { useSchedule } from "./schedule";

const searchKinds = ["All", "Agents", "Files", "Views", "Routines"];

export function StudioSearch({
  items,
  files,
  schedule,
  navigate,
  openWork,
  openFile,
  revealColleague,
  close,
}: {
  items: AgentRecord[];
  files: typeof studioFiles;
  schedule: ReturnType<typeof useSchedule>;
  navigate: (view: View) => void;
  openWork: (id: string) => void;
  openFile: (id: string) => void;
  revealColleague: (id: string) => void;
  close: () => void;
}) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("All");
  const baseSearchItems = [
    ...workspaceViews
      .filter((item) => item.id !== "work")
      .map((item) => ({
        id: item.id,
        title: item.label,
        kind: "Views",
        open: () => navigate(item.id),
      })),
    ...items.map((item) => ({
      id: item.id,
      title: item.name,
      kind: "Agents",
      open: () => openWork(item.id),
    })),
    ...schedule.events.map((routine) => ({
      id: routine.id,
      title: routine.title,
      kind: "Routines",
      open: () => {
        if (!schedule.editing) schedule.setDate(routine.date);
        navigate("schedule");
      },
      detail: `${routine.date} · ${routine.time} UTC · ${routine.agent}`,
    })),
  ];
  const fileSearchItems = files.map((item) => ({
    id: item.id,
    title: item.name,
    kind: "Files",
    open: () => openFile(item.id),
  }));
  const companySearchItems = companyRoster.map((person) => ({
    id: person.id,
    title: person.name,
    kind: "Agents",
    open: () => revealColleague(person.id),
  }));
  const matches: { id: string; title: string; kind: string; detail?: string; open: () => void }[] =
    [...baseSearchItems, ...fileSearchItems, ...companySearchItems].filter(
      (item) =>
        (kind === "All" || item.kind === kind) &&
        item.title.toLowerCase().includes(query.toLowerCase()),
    );

  return (
    <Y.Dialog
      title="Search workspace"
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Y.Stack gap={8}>
        <Y.SearchField
          label="Search agents, files, views and routines"
          value={query}
          onValueChange={setQuery}
        />
        <Y.SegmentedControl
          label="Match type"
          options={options(...searchKinds)}
          value={kind}
          onValueChange={setKind}
        />
        {matches.length ? (
          <Y.ScrollArea label="Search results" className="studio-search-results">
            <Y.List label="Matching items">
              {matches.map((item) => (
                <Y.ListRow
                  key={`${item.kind}/${item.id}`}
                  title={item.title}
                  description={item.detail ?? item.kind}
                  leading={
                    item.kind === "Agents" ? (
                      <Y.AgentAvatar
                        agent={items.find((person) => person.id === item.id)?.art ?? item.id}
                        animated={false}
                        label=""
                        size={24}
                      />
                    ) : undefined
                  }
                  onActivate={() => {
                    item.open();
                    close();
                  }}
                />
              ))}
            </Y.List>
          </Y.ScrollArea>
        ) : (
          <Y.EmptyResult
            query={query || kind}
            onClear={() => {
              setQuery("");
              setKind("All");
            }}
          />
        )}
      </Y.Stack>
    </Y.Dialog>
  );
}
