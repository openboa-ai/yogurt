import {
  type AgentSummary,
  Breadcrumb,
  Button,
  CausalShutter,
  Dialog,
  Heading,
  Icon,
  Inline,
  ProjectMark,
  RadioGroup,
  SegmentedControl,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarLayout,
  SidebarSubmenu,
  SidebarTrigger,
  Stack,
  Text,
  TextField,
  WorkEvent,
} from "@openboa/yogurt";
import { useState } from "react";
import samples from "../../../catalog/specimens/components.json";
import { AgentSidebar } from "../../../packages/recipes/agent-sidebar/web";
import { ProjectSidebar } from "../../../packages/recipes/project-sidebar/web";

const agents: AgentSummary[] = [
  {
    id: "kai",
    name: "Kai",
    role: "Release lead",
    state: "waiting",
    art: "Kai",
    pinned: true,
    unread: true,
  },
  { id: "sol", name: "Sol", role: "Research lead", state: "working", art: "Sol" },
];
const projectSample = samples["project-sidebar"];
const sections = projectSample.sections.map((section) => ({
  ...section,
  icon: <Icon name={section.id === "delivery" ? "check" : "copy"} />,
}));

type View = { id: string; title: string; owner: string };
type Task = View & { detail: string };

const sampleTasks: Task[] = [
  {
    id: "brief",
    owner: "kai",
    title: "Revise the release brief",
    detail: "Include only verified observations.",
  },
  {
    id: "evidence",
    owner: "sol",
    title: "Check the research register",
    detail: "Find the two missing source links.",
  },
];

function WorkEditor({
  agent,
  task,
  onSave,
  onClose,
}: {
  agent?: AgentSummary;
  task?: Task;
  onSave: (draft: Omit<Task, "id">) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [detail, setDetail] = useState(task?.detail ?? "");
  const [owner, setOwner] = useState(agent?.id ?? "kai");
  const valid = title.trim() && (!agent || detail.trim());
  const heading = agent ? `${task ? "Edit" : "New"} task for ${agent.name}` : "New project view";
  return (
    <Dialog
      title={heading}
      description="Changes stay in this preview."
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!valid) return;
          onSave({ owner, title: title.trim(), detail: detail.trim() });
        }}
      >
        <Stack gap={8}>
          <TextField
            label={agent ? "Task title" : "View name"}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
          {agent ? (
            <TextField
              label="Expected result"
              value={detail}
              onChange={(event) => setDetail(event.target.value)}
              required
            />
          ) : (
            <RadioGroup
              label="Owner"
              options={agents.map(({ id, name }) => ({ id, label: name }))}
              value={owner}
              onValueChange={setOwner}
            />
          )}
          <Inline>
            <Button type="submit" disabled={!valid}>
              {task ? "Save changes" : agent ? "Create task" : "Create view"}
            </Button>
            <Button emphasis="quiet" type="button" onClick={onClose}>
              Cancel
            </Button>
          </Inline>
        </Stack>
      </form>
    </Dialog>
  );
}

function SidebarNavigation({
  id,
  selected,
  setSelected,
  views,
  create,
}: {
  id: string;
  selected: string;
  setSelected: (id: string) => void;
  views: View[];
  create: () => void;
}) {
  return id === "agent-sidebar" ? (
    <AgentSidebar agents={agents} currentId={selected} onSelect={setSelected} onNew={create} />
  ) : id === "project-sidebar" ? (
    <ProjectSidebar
      title={projectSample.title}
      mark="meatball"
      sections={
        views.length ? [...sections, { id: "saved", title: "Saved views", items: views }] : sections
      }
      currentId={selected}
      onSelect={setSelected}
      onAdd={create}
      footer={<Text variant="meta">{projectSample.footer}</Text>}
    />
  ) : (
    <>
      <SidebarHeader compact={<ProjectMark project="yogurt" size={24} label="" />}>
        <Inline>
          <ProjectMark project="yogurt" size={24} label="" />
          <Heading level={3}>Yogurt</Heading>
        </Inline>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup label="Workspace">
          <SidebarItem
            label="Overview"
            icon={<Icon name="info" />}
            active={selected === "overview"}
            onSelect={() => setSelected("overview")}
          />
          <SidebarSubmenu label="Work" icon={<Icon name="menu" />} defaultOpen>
            <SidebarItem
              label="Review queue"
              active={selected === "queue"}
              onSelect={() => setSelected("queue")}
            />
          </SidebarSubmenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <Text variant="meta">Team workspace</Text>
      </SidebarFooter>
    </>
  );
}

export function SidebarExample({ id }: { id: string }) {
  const [selected, setSelected] = useState(
    id === "agent-sidebar" ? "kai" : id === "project-sidebar" ? "reviews" : "overview",
  );
  const [edge, setEdge] = useState<"start" | "end">("start");
  const [collapsed, setCollapsed] = useState(false);
  const [tasks, setTasks] = useState(sampleTasks);
  const [views, setViews] = useState<View[]>([]);
  const [editor, setEditor] = useState<string>();
  const agent = id === "agent-sidebar" ? agents.find((item) => item.id === selected) : undefined;
  const view = views.find((item) => item.id === selected);
  const owner = agent ?? agents.find((item) => item.id === view?.owner);
  function save(draft: Omit<Task, "id">) {
    if (!agent) {
      const id = `view-${views.length}`;
      setViews([...views, { id, title: draft.title, owner: draft.owner }]);
      setSelected(id);
    } else if (editor === "new") {
      setTasks([...tasks, { ...draft, id: `task-${tasks.length}` }]);
    } else {
      setTasks(tasks.map((item) => (item.id === editor ? { ...item, ...draft } : item)));
    }
    setEditor(undefined);
  }

  const active =
    agent?.name ??
    view?.title ??
    sections.flatMap((section) => section.items).find((item) => item.id === selected)?.title ??
    (selected === "queue" ? "Review queue" : "Overview");

  return (
    <Stack gap={8}>
      {id === "sidebar-layout" && (
        <SegmentedControl
          label="Sidebar position"
          value={edge}
          options={[
            { id: "start", label: "Start" },
            { id: "end", label: "End" },
          ]}
          onValueChange={(value) => setEdge(value === "end" ? "end" : "start")}
        />
      )}
      <SidebarLayout
        label={id === "agent-sidebar" ? "Agents" : "Project navigation"}
        edge={edge}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        navigation={
          <SidebarNavigation
            id={id}
            selected={selected}
            setSelected={setSelected}
            views={views}
            create={() => setEditor("new")}
          />
        }
      >
        <Stack className="sidebar-sample-main">
          <Inline>
            <SidebarTrigger />
            <Breadcrumb
              items={[
                { id: "workspace", href: `#${id}`, label: "Workspace" },
                { id: selected, href: `#${id}`, label: active },
              ]}
            />
          </Inline>
          <Stack gap={4}>
            <CausalShutter triggerKey={selected}>
              <Heading>{active}</Heading>
            </CausalShutter>
            <Text variant="help">
              {agent?.role ??
                (view ? `Tasks owned by ${owner?.name}` : `Review the latest work in ${active}.`)}
            </Text>
          </Stack>
          {owner &&
            tasks
              .filter((task) => task.owner === owner.id)
              .map((task) => (
                <WorkEvent
                  key={task.id}
                  actor={{ name: owner.name }}
                  variant="log"
                  event={{ id: task.id, kind: "task", title: task.title, detail: task.detail }}
                  onOpen={agent ? setEditor : undefined}
                />
              ))}
          {id === "sidebar-layout" && (
            <Button
              emphasis="quiet"
              onClick={() => setSelected(selected === "overview" ? "queue" : "overview")}
            >
              {selected === "overview" ? "Open review queue" : "Return to overview"}
            </Button>
          )}
        </Stack>
      </SidebarLayout>
      {editor && (
        <WorkEditor
          agent={agent}
          task={tasks.find((item) => item.id === editor)}
          onSave={save}
          onClose={() => setEditor(undefined)}
        />
      )}
    </Stack>
  );
}
