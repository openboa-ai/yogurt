import {
  Heading,
  Icon,
  Inline,
  Link,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarLayout,
  SidebarTrigger,
  Stack,
} from "@openboa/yogurt";
import blocks from "@openboa/yogurt/blocks";
import { lazy } from "react";
import "./workflows.css";

const DecisionWorkflow = lazy(() =>
  import("./decision").then((m) => ({ default: m.DecisionWorkflow })),
);
const RequestWorkflow = lazy(() =>
  import("./request").then((m) => ({ default: m.RequestWorkflow })),
);
const RecordsWorkflow = lazy(() =>
  import("./records").then((m) => ({ default: m.RecordsWorkflow })),
);
const patterns = new Set(blocks.map((block) => block.id));
export const flows = [
  {
    id: "records",
    render: RecordsWorkflow,
    label: "Find a record",
    icon: "search",
    components: [
      ["sidebar-layout", "Sidebar layout"],
      ["search-field", "Search field"],
      ["select", "Select"],
      ["list-row", "List row"],
      ["collection-browser", "Collection browser"],
    ],
  },
  {
    id: "request",
    render: RequestWorkflow,
    label: "Write a request",
    icon: "next",
    components: [
      ["button", "Button"],
      ["composer", "Composer"],
      ["streaming-reply", "Streaming reply"],
      ["task-list", "Task list"],
    ],
  },
  {
    id: "decision",
    render: DecisionWorkflow,
    label: "Review a decision",
    icon: "check",
    components: [
      ["record-facts", "Record facts"],
      ["confirm-dialog", "Confirm dialog"],
      ["decision-review", "Decision review"],
    ],
  },
] as const;

export function Workflows({ flow }: { flow: (typeof flows)[number] }) {
  const Workflow = flow.render;
  return (
    <main className="workflow-body">
      <SidebarLayout
        label="Workflows"
        width="12rem"
        drawerAt={760}
        variant="flat"
        navigation={
          <SidebarContent label="Workflows">
            <SidebarGroup label="Workflows">
              {flows.map((item) => (
                <SidebarItem
                  key={item.id}
                  href={`/examples/${item.id}`}
                  active={item.id === flow.id}
                  label={item.label}
                  icon={<Icon name={item.icon} />}
                />
              ))}
            </SidebarGroup>
          </SidebarContent>
        }
      >
        <Stack gap={16} className="workflow-content">
          <Inline>
            <SidebarTrigger />
            <Heading level={1}>{flow.label}</Heading>
          </Inline>
          <Workflow />
          <nav aria-label="Components used">
            <Inline>
              {flow.components.map(([part, label]) => (
                <Link
                  key={part}
                  emphasis="soft"
                  href={`/${patterns.has(part) ? "patterns" : "components"}/${part}`}
                >
                  {label}
                </Link>
              ))}
            </Inline>
          </nav>
        </Stack>
      </SidebarLayout>
    </main>
  );
}
