import {
  ActionMenu,
  Button,
  Calendar,
  Card,
  Dialog,
  Heading,
  Icon,
  Inline,
  Popover,
  ProjectMark,
  RecordFacts,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarLayout,
  SidebarSubmenu,
  SidebarTrigger,
  Stack,
  Status,
  Text,
} from "@openboa/yogurt";
import { type ReactNode, useState } from "react";

const destinations = [
  {
    id: "overview",
    label: "Overview",
    icon: "home",
    detail: "See work in progress and the next release.",
  },
  {
    id: "brief",
    label: "Release brief",
    icon: "copy",
    detail: "Review the scope and decisions for the next release.",
  },
  {
    id: "notes",
    label: "Review notes",
    icon: "menu",
    detail: "Read feedback collected during the release review.",
  },
  {
    id: "archive",
    label: "Archive",
    icon: "bookmark",
    detail: "Find completed work and past decisions.",
  },
  {
    id: "settings",
    label: "Settings",
    icon: "person",
    detail: "Manage preferences for this workspace.",
  },
] as const;

type Destination = (typeof destinations)[number];

const noTriggerLayouts = new Set(["dialog", "popover", "dual", "nested-panes"]);

function DestinationRows({
  items,
  current,
  onChoose,
}: {
  items: readonly Destination[];
  current: string;
  onChoose: (value: string) => void;
}) {
  return (
    <>
      {items.map((item) => (
        <SidebarItem
          key={item.id}
          label={item.label}
          active={item.id === current}
          onSelect={() => onChoose(item.id)}
          icon={<Icon name={item.icon} />}
        />
      ))}
    </>
  );
}

function NavigationDirectory({
  id,
  current,
  date,
  project,
  onDateChange,
  onProjectSelect,
  onChoose,
}: {
  id: string;
  current: string;
  date: string;
  project: string;
  onDateChange: (value: string) => void;
  onProjectSelect: (name: string) => void;
  onChoose: (value: string) => void;
}) {
  const rows = (items: readonly Destination[]) => (
    <DestinationRows items={items} current={current} onChoose={onChoose} />
  );

  switch (id) {
    case "calendar":
      return (
        <Stack gap={16}>
          <Calendar label="Scheduled work" value={date} onValueChange={onDateChange} />
          <Text variant="help">Selected {date}</Text>
          {rows(destinations.slice(0, 2))}
        </Stack>
      );
    case "nested-panes":
      return (
        <SidebarGroup label="Projects">
          {["Studio", "Operations"].map((name) => (
            <SidebarItem
              key={name}
              label={name}
              active={project === name}
              onSelect={() => onProjectSelect(name)}
            />
          ))}
        </SidebarGroup>
      );
    case "dropdown":
      return (
        <>
          {rows(destinations.slice(0, 1))}
          <ActionMenu
            label="Release documents"
            items={destinations.slice(1, 3)}
            onSelect={onChoose}
          />
          {rows(destinations.slice(3))}
        </>
      );
    case "collapsible":
      return (
        <>
          <SidebarSubmenu label="Workspace" defaultOpen>
            {rows(destinations.slice(0, 3))}
          </SidebarSubmenu>
          <SidebarSubmenu label="Administration">{rows(destinations.slice(3))}</SidebarSubmenu>
        </>
      );
    case "files":
      return (
        <SidebarSubmenu label="Project files" defaultOpen>
          <SidebarSubmenu label="Release 2.4" defaultOpen>
            {rows(destinations.slice(1, 3))}
          </SidebarSubmenu>
          <SidebarSubmenu label="Past releases">{rows(destinations.slice(3, 4))}</SidebarSubmenu>
        </SidebarSubmenu>
      );
    case "nested":
      return (
        <>
          {rows(destinations.slice(0, 1))}
          <SidebarGroup label="Release documents">{rows(destinations.slice(1, 3))}</SidebarGroup>
          {rows(destinations.slice(3))}
        </>
      );
    case "floating":
    case "expandable":
      return (
        <>
          {rows(destinations.slice(0, 1))}
          <SidebarSubmenu
            label="Release documents"
            defaultOpen={id === "floating"}
            containsCurrent={current === "brief" || current === "notes"}
          >
            {rows(destinations.slice(1, 3))}
          </SidebarSubmenu>
          {rows(destinations.slice(3))}
        </>
      );
    default:
      return (
        <>
          <SidebarGroup label="Workspace">{rows(destinations.slice(0, 3))}</SidebarGroup>
          {id !== "secondary" && (
            <SidebarGroup label="Administration">{rows(destinations.slice(3))}</SidebarGroup>
          )}
        </>
      );
  }
}

function NavigationWorkspaceBody({
  id,
  detail,
  date,
  project,
  current,
  onOpenPicker,
  onChoose,
}: {
  id: string;
  detail: Destination;
  date: string;
  project: string;
  current: string;
  onOpenPicker: () => void;
  onChoose: (value: string) => void;
}) {
  return (
    <Stack gap={24} className="template-workspace">
      <Inline className={id === "sticky" ? "template-sticky" : undefined}>
        {!noTriggerLayouts.has(id) && <SidebarTrigger />}
        <Heading>{detail.label}</Heading>
        {id === "dialog" && (
          <Button emphasis="soft" onClick={onOpenPicker}>
            Find a destination
          </Button>
        )}
        {id === "popover" && (
          <Popover label="Workspace directory">
            <SidebarContent label="Workspace destinations">
              <DestinationRows items={destinations} current={current} onChoose={onChoose} />
            </SidebarContent>
          </Popover>
        )}
      </Inline>
      <Text>{detail.detail}</Text>
      {id === "calendar" && <Status>Schedule for {date}</Status>}
      {id === "nested-panes" && <Status>{project} workspace</Status>}
      <Card title="Release 2.4" description="Product operations">
        <Stack gap={12}>
          <Status>In review</Status>
          <Text>Share the brief after the remaining feedback is resolved.</Text>
        </Stack>
      </Card>
      {id === "sticky" &&
        ["Earlier this week", "Decisions", "Release history", "Follow-up"].map((title) => (
          <Card key={title} title={title}>
            <Text>Keep this context within the selected workspace.</Text>
          </Card>
        ))}
    </Stack>
  );
}

function NavigationMainPane({
  id,
  project,
  documents,
  task,
  detail,
  content,
  onSelectTask,
}: {
  id: string;
  project: string;
  documents: readonly Destination[];
  task: string;
  detail: Destination;
  content: ReactNode;
  onSelectTask: (value: string) => void;
}) {
  if (id === "nested-panes") {
    return (
      <Stack gap={8}>
        <Inline>
          <SidebarTrigger label="Toggle projects" />
        </Inline>
        <SidebarLayout
          label="Project documents"
          width="11rem"
          compactAt={490}
          variant="flat"
          collapse="hide"
          navigation={
            <SidebarContent label={`${project} documents`}>
              {documents.map((item) => (
                <SidebarItem
                  key={item.id}
                  label={item.label}
                  active={task === item.id}
                  onSelect={() => onSelectTask(item.id)}
                />
              ))}
            </SidebarContent>
          }
        >
          <Stack gap={8}>
            <Inline>
              <SidebarTrigger label="Toggle documents" />
            </Inline>
            {content}
          </Stack>
        </SidebarLayout>
      </Stack>
    );
  }
  if (id === "dual") {
    return (
      <Stack>
        <Inline>
          <SidebarTrigger label="Toggle workspace directory" />
        </Inline>
        <SidebarLayout
          label="Release inspector"
          edge="end"
          width="13rem"
          navigation={
            <SidebarContent label="Release details">
              <RecordFacts
                title={detail.label}
                facts={[
                  { id: "owner", label: "Owner", value: "Studio" },
                  { id: "state", label: "State", value: "In review" },
                ]}
                source="Release register"
                asOf="2026-11-21T12:00:00Z"
              />
            </SidebarContent>
          }
        >
          <Stack gap={8}>
            <Inline>
              <SidebarTrigger label="Toggle release inspector" />
            </Inline>
            {content}
          </Stack>
        </SidebarLayout>
      </Stack>
    );
  }
  return <>{content}</>;
}

export function NavigationPreview({ id }: { id: string }) {
  const [current, setCurrent] = useState<string>("overview");
  const [date, setDate] = useState("2026-11-21");
  const [picker, setPicker] = useState(false);
  const [task, setTask] = useState("brief");
  const [project, setProject] = useState("Studio");
  const selected = destinations.find((item) => item.id === current) ?? destinations[0];
  const documents = project === "Studio" ? destinations.slice(1, 3) : destinations.slice(2, 4);
  const choose = (value: string) => {
    setCurrent(value);
    setPicker(false);
  };

  const identity = (
    <Inline>
      <ProjectMark project="yogurt" label="" size={26} />
      <Text>Fieldwork</Text>
    </Inline>
  );
  const nav = (
    <>
      <SidebarHeader compact={<ProjectMark project="yogurt" label="Fieldwork" size={26} />}>
        {identity}
      </SidebarHeader>
      <SidebarContent label="Workspace destinations">
        <NavigationDirectory
          id={id}
          current={current}
          date={date}
          project={project}
          onDateChange={setDate}
          onProjectSelect={(name) => {
            setProject(name);
            setTask(name === "Studio" ? "brief" : "notes");
          }}
          onChoose={choose}
        />
      </SidebarContent>
      {id === "secondary" && (
        <SidebarFooter
          compact={
            <DestinationRows items={destinations.slice(4)} current={current} onChoose={choose} />
          }
        >
          <SidebarGroup label="Support">
            <DestinationRows items={destinations.slice(3)} current={current} onChoose={choose} />
          </SidebarGroup>
        </SidebarFooter>
      )}
    </>
  );
  const detail =
    id === "nested-panes" ? (destinations.find((item) => item.id === task) ?? selected) : selected;
  const content = (
    <NavigationWorkspaceBody
      id={id}
      detail={detail}
      date={date}
      project={project}
      current={current}
      onOpenPicker={() => setPicker(true)}
      onChoose={choose}
    />
  );

  if (id === "popover" || id === "dialog")
    return (
      <div className="template-navigation">
        {content}
        {id === "dialog" && (
          <Dialog title="Find a destination" open={picker} onOpenChange={setPicker}>
            <SidebarContent label="Workspace destinations">
              <DestinationRows items={destinations} current={current} onChoose={choose} />
            </SidebarContent>
          </Dialog>
        )}
      </div>
    );

  return (
    <div className="template-navigation" data-layout={id}>
      <SidebarLayout
        label="Workspace"
        navigation={nav}
        edge={id === "trailing" ? "end" : "start"}
        width={id === "calendar" ? "18rem" : "13rem"}
        compactAt={630}
        variant={id === "floating" || id === "secondary" ? "inset" : "flat"}
        collapse={id === "icon-rail" ? "rail" : "hide"}
      >
        <NavigationMainPane
          id={id}
          project={project}
          documents={documents}
          task={task}
          detail={detail}
          content={content}
          onSelectTask={setTask}
        />
      </SidebarLayout>
    </div>
  );
}
