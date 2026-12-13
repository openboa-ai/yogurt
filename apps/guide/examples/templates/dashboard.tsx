import {
  AgentAvatar,
  CausalShutter,
  Chart,
  DataTable,
  EmptyResult,
  Heading,
  Inline,
  ProjectMark,
  SearchField,
  SegmentedControl,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarLayout,
  SidebarTrigger,
  Stack,
  Status,
  Text,
  WorkEvent,
} from "@openboa/yogurt";
import { useRef, useState } from "react";

const releases = [
  { id: "2.4", name: "Workspace 2.4", owner: "Studio", state: "In review", tasks: 12 },
  { id: "2.3", name: "Workspace 2.3", owner: "Operations", state: "Published", tasks: 28 },
  { id: "2.2", name: "Workspace 2.2", owner: "Studio", state: "Published", tasks: 24 },
  { id: "2.1", name: "Workspace 2.1", owner: "Studio", state: "Published", tasks: 21 },
];
const columns = [
  { id: "name", label: "Release", sortValue: (row: { id: string }) => row.id },
  { id: "owner", label: "Owner" },
  { id: "state", label: "State" },
  {
    id: "tasks",
    label: "Tasks",
    numeric: true,
    sortValue: (row: { id: string }) => releases.find((item) => item.id === row.id)?.tasks,
  },
];

const week = [
  { id: "mon", label: "Mon", value: 3 },
  { id: "tue", label: "Tue", value: 8 },
  { id: "wed", label: "Wed", value: 6 },
  { id: "thu", label: "Thu", value: 12 },
];
const month = [
  { id: "first", label: "Nov 2", value: 9 },
  { id: "second", label: "Nov 9", value: 18 },
  { id: "third", label: "Nov 16", value: week.reduce((count, day) => count + day.value, 0) },
];

function Delivery() {
  const [period, setPeriod] = useState("week");
  const points = period === "week" ? week : month;
  return (
    <Stack gap={8} className="template-delivery">
      <Inline align="center" justify="between">
        <CausalShutter triggerKey={period}>
          <Heading level={3}>
            {points.reduce((sum, point) => sum + point.value, 0)} tasks completed
          </Heading>
        </CausalShutter>
        <SegmentedControl
          label="Chart period"
          options={[
            { id: "week", label: "This week" },
            { id: "month", label: "This month" },
          ]}
          value={period}
          onValueChange={setPeriod}
        />
      </Inline>
      <CausalShutter mode="dither" triggerKey={period}>
        <Chart
          title="Work completed"
          series={period === "week" ? "Daily" : "Week beginning"}
          unit="tasks"
          source="Sample release register"
          asOf="2026-11-19T12:00:00Z"
          timeLabel="19 Nov · 12:00 UTC"
          points={points}
        />
      </CausalShutter>
    </Stack>
  );
}

export function DashboardPreview() {
  const [section, setSection] = useState("overview");
  const [query, setQuery] = useState("");
  const search = useRef<HTMLDivElement>(null);
  const items = [
    { id: "overview", label: "Overview" },
    { id: "releases", label: "Release register" },
  ];
  const matches = releases.filter((release) =>
    `${release.name} ${release.owner} ${release.state}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="template-navigation">
      <SidebarLayout
        label="Release dashboard"
        variant="flat"
        compactAt={690}
        width="12rem"
        navigation={
          <>
            <SidebarHeader compact={<ProjectMark project="yogurt" label="Fieldwork" size={26} />}>
              <Inline>
                <ProjectMark project="yogurt" label="" size={26} />
                <Text>Fieldwork</Text>
              </Inline>
            </SidebarHeader>
            <SidebarContent label="Release navigation">
              <SidebarGroup label="Workspace">
                {items.map((item) => (
                  <SidebarItem
                    key={item.id}
                    label={item.label}
                    active={section === item.id}
                    onSelect={() => setSection(item.id)}
                  />
                ))}
              </SidebarGroup>
            </SidebarContent>
          </>
        }
      >
        <Stack gap={16} className="template-workspace">
          <Inline>
            <SidebarTrigger />
            <CausalShutter triggerKey={section}>
              <Heading>{items.find((item) => item.id === section)?.label}</Heading>
            </CausalShutter>
          </Inline>
          {section === "overview" && (
            <>
              {releases
                .filter((release) => release.state === "In review")
                .map((release) => (
                  <WorkEvent
                    key={release.id}
                    variant="log"
                    actor={{
                      name: "Theo",
                      avatar: <AgentAvatar seed="Theo" size={22} label="" animated={false} />,
                    }}
                    event={{
                      id: release.id,
                      kind: "review",
                      title: `${release.name} in review`,
                      reference: release.owner,
                      detail: "Requested an archived search example.",
                    }}
                    onOpen={() => {
                      search.current?.querySelector("input")?.focus();
                      setSection("releases");
                      setQuery(release.name);
                    }}
                  />
                ))}
              <Delivery />
            </>
          )}
          <Stack gap={12}>
            <div ref={search}>
              <SearchField label="Find a release" value={query} onValueChange={setQuery} />
            </div>
            <CausalShutter triggerKey={matches.map((release) => release.id).join("/")}>
              {matches.length ? (
                <DataTable
                  caption="Release register"
                  columns={columns}
                  rows={matches.map((release) => ({
                    id: release.id,
                    cells: {
                      name: release.name,
                      owner: release.owner,
                      state: <Status>{release.state}</Status>,
                      tasks: release.tasks,
                    },
                  }))}
                />
              ) : (
                <EmptyResult query={query} onClear={() => setQuery("")} />
              )}
            </CausalShutter>
          </Stack>
        </Stack>
      </SidebarLayout>
    </div>
  );
}
