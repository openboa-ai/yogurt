import {
  ActionMenu,
  AgentAvatar,
  Button,
  Calendar,
  Card,
  CausalShutter,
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
  WorkEvent,
} from "@openboa/yogurt";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import {
  type DirectionDraft,
  WorkDirection,
} from "../../../../packages/recipes/work-direction/web";

const destinations = [
  {
    id: "overview",
    label: "Overview",
    icon: "home",
    detail: "Release 2.4",
    state: "In review",
    note: "The team can finish testing while the brief is under review.",
  },
  {
    id: "brief",
    label: "Release brief",
    icon: "copy",
    detail: "Release 2.4 · Scope",
    state: "Draft",
    note: "Include the new workspace search. Keep the billing changes out of this release.",
  },
  {
    id: "notes",
    label: "Review notes",
    icon: "menu",
    detail: "Release 2.4 · Search",
    state: "In review",
    note: "Show how to find an archived document by its previous name.",
  },
  {
    id: "archive",
    label: "Archive",
    icon: "bookmark",
    detail: "Release 2.3",
    state: "Published",
    note: "Added keyboard navigation to the document picker.",
  },
  {
    id: "settings",
    label: "Settings",
    icon: "person",
    detail: "Release notifications",
    state: "Mentions only",
    note: "Only direct mentions interrupt the team during review.",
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

function ReleaseDocument({ detail }: { detail: Destination }) {
  const [brief, setBrief] = useState<DirectionDraft>({
    objectId: "workspace-2.4",
    revision: "1",
    value: destinations[1].note,
  });
  const [draft, setDraft] = useState<DirectionDraft>();
  const sentence = useRef<HTMLDivElement>(null);
  const editing = draft !== undefined;
  const previous = useRef(editing);
  useLayoutEffect(() => {
    if (previous.current === editing) return;
    previous.current = editing;
    sentence.current?.querySelector<HTMLElement>(editing ? "textarea" : "button")?.focus();
  }, [editing]);

  if (detail.id === "archive" || detail.id === "settings") {
    return (
      <Stack gap={12}>
        <Inline justify="between">
          <Heading level={3}>{detail.detail}</Heading>
          <Status>{detail.state}</Status>
        </Inline>
        <Text>{detail.note}</Text>
      </Stack>
    );
  }

  const notes = detail.id === "notes";
  return (
    <Stack gap={16}>
      <Inline justify="between">
        <Heading level={3}>{detail.detail}</Heading>
        <Status>{detail.state}</Status>
      </Inline>
      {detail.id === "overview" && <Text>{detail.note}</Text>}
      <div ref={sentence}>
        <CausalShutter triggerKey={draft && !notes ? "editing" : brief.revision}>
          {draft && !notes ? (
            <WorkDirection
              title="Release 2.4"
              label="Release scope"
              observed={brief}
              draft={draft}
              scope="Updates the private brief and the scope shown with review notes."
              unchanged="Existing feedback and published releases stay unchanged."
              onChange={setDraft}
              onSave={(next) => {
                setBrief({ ...next, revision: String(Number(brief.revision) + 1) });
                setDraft(undefined);
              }}
              onDiscard={() => setDraft(undefined)}
            />
          ) : (
            <Card className="yg-direction">
              <Stack gap={8}>
                <div className="yg-direction-heading">
                  <Text variant="label">Release scope</Text>
                  <Text variant="meta" mono>
                    Private · rev {brief.revision}
                  </Text>
                </div>
                {notes ? (
                  <Text>{brief.value}</Text>
                ) : (
                  <Button
                    className="yg-direction-read"
                    emphasis="quiet"
                    aria-label={`Edit release scope. ${brief.value}`}
                    onClick={() => setDraft(brief)}
                  >
                    <span>{brief.value}</span>
                    <Icon name="edit" size={16} />
                  </Button>
                )}
              </Stack>
            </Card>
          )}
        </CausalShutter>
      </div>
      <Stack gap={6}>
        <Heading level={4}>Review history</Heading>
        <WorkEvent
          variant="log"
          actor={{
            name: "Mira",
            avatar: <AgentAvatar seed="Mira" size={22} animated={false} label="" />,
          }}
          event={{
            id: "test",
            kind: "task",
            reference: "rev 1",
            title: "Tested search on shared documents",
          }}
        />
        <WorkEvent
          variant="log"
          actor={{
            name: "Theo",
            avatar: <AgentAvatar seed="Theo" size={22} animated={false} label="" />,
          }}
          event={{
            id: "review",
            kind: "review",
            reference: "rev 1",
            title: "Requested an archived search example",
            detail: notes ? detail.note : undefined,
          }}
        />
        {brief.revision !== "1" && (
          <WorkEvent
            variant="log"
            actor={{ name: "You" }}
            event={{
              id: "revision",
              kind: "artifact",
              reference: `rev ${brief.revision}`,
              title: "Changed the private release scope",
            }}
          />
        )}
      </Stack>
    </Stack>
  );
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
    <Stack gap={16} className="template-workspace">
      <Inline className={id === "sticky" ? "template-sticky" : undefined}>
        {!noTriggerLayouts.has(id) && <SidebarTrigger />}
        <CausalShutter triggerKey={detail.id}>
          <Heading>{detail.label}</Heading>
        </CausalShutter>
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
      {id === "calendar" && (
        <CausalShutter triggerKey={date}>
          <Status>Schedule for {date}</Status>
        </CausalShutter>
      )}
      {id === "nested-panes" && (
        <CausalShutter triggerKey={project}>
          <Status>{project} workspace</Status>
        </CausalShutter>
      )}
      <CausalShutter triggerKey={detail.id}>
        <ReleaseDocument detail={detail} />
      </CausalShutter>
      {id === "sticky" &&
        [
          ["Earlier this week", "Studio added search for active and archived documents."],
          ["Decisions", "The release stays limited to workspace search."],
          ["Release history", "Version 2.3 shipped the keyboard picker."],
          ["Follow-up", "Add the archived search example to the brief."],
        ].map(([title, note]) => (
          <Stack key={title} gap={4}>
            <Heading level={4}>{title}</Heading>
            <Text>{note}</Text>
          </Stack>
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
                  { id: "state", label: "State", value: detail.state },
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
