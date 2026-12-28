import * as Y from "@openboa/yogurt";
import { useState } from "react";
import samples from "../../../../../catalog/specimens/components.json";
import { sectionHref } from "../../routing";
import { mark, menuFeedback, projects, SampleStatus } from "./example-data";
import { MatrixRow, SpecimenMatrix } from "./specimen-matrix";

function ActionMenuExample({ variation }: { variation: boolean }) {
  const [note, setNote] = useState("");
  return (
    <Y.Stack>
      {variation ? (
        <Y.ActionMenu
          label={samples.menu.label}
          items={samples.menu.items.map((item) => ({
            ...item,
            disabled: item.id === "archive",
          }))}
          onSelect={(actionId) => setNote(menuFeedback[actionId] ?? "")}
        />
      ) : (
        <SpecimenMatrix>
          <MatrixRow label="Button">
            <Y.ActionMenu
              label={samples.menu.label}
              items={samples.menu.items}
              onSelect={(actionId) => setNote(menuFeedback[actionId] ?? "")}
            />
          </MatrixRow>
          <MatrixRow label="Overflow">
            <Y.ActionMenu
              label="Member row actions"
              triggerVariant="more"
              selectionIndicator="leading"
              items={[
                { id: "edit", label: "Can edit", checked: true },
                { id: "view", label: "Can view" },
                { id: "remove", label: "Remove access", tone: "danger", separatorBefore: true },
              ]}
              onSelect={(actionId) => setNote(`Selected ${actionId}.`)}
            />
          </MatrixRow>
        </SpecimenMatrix>
      )}
      <SampleStatus note={note} />
    </Y.Stack>
  );
}

function OverlayPanelExample({ kind }: { kind: "dialog" | "sheet" }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(samples.dialog.value);
  const [note, setNote] = useState("");
  const Panel = kind === "dialog" ? Y.Dialog : Y.Sheet;
  return (
    <SpecimenMatrix>
      <MatrixRow label={kind === "sheet" ? "Sheet" : "Interactive"}>
        <Y.Button emphasis="soft" onClick={() => setOpen(true)}>
          {samples.dialog.title}
        </Y.Button>
        <Panel open={open} onOpenChange={setOpen} title={samples.dialog.title}>
          <Y.TextField
            label={samples.dialog.label}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <Y.Button
            onClick={() => {
              setOpen(false);
              setNote(samples.dialog.saved);
            }}
          >
            {samples.dialog.submit}
          </Y.Button>
        </Panel>
        <SampleStatus note={note} />
      </MatrixRow>
    </SpecimenMatrix>
  );
}

function TabsExample() {
  const [choice, setChoice] = useState("sourdough");
  return (
    <SpecimenMatrix>
      <MatrixRow label="Underline" stack>
        <Y.Tabs
          label="Project details"
          presentation="underline"
          value={choice}
          onValueChange={setChoice}
          items={projects.map((p) => ({
            ...p,
            panel: (
              <Y.Inline>
                {mark(p.id)}
                {p.label} workspace
              </Y.Inline>
            ),
          }))}
        />
      </MatrixRow>
      <MatrixRow label="Solid" stack>
        <Y.Tabs
          presentation="pill"
          label="Workspace view"
          value={choice}
          onValueChange={setChoice}
          items={projects.map((p) => ({
            ...p,
            panel: <Y.Text variant="help">Showing {p.label} records.</Y.Text>,
          }))}
        />
      </MatrixRow>
    </SpecimenMatrix>
  );
}

export function NavigationOverlayExample({ id, variation }: { id: string; variation: boolean }) {
  const [choice, setChoice] = useState("sourdough");
  const [count, setCount] = useState(1);
  const [note, setNote] = useState("");
  const [filter, setFilter] = useState("all");
  const mode = {
    options: projects,
    label: samples["segmented-control"].label,
    value: choice,
    onValueChange: setChoice,
  };

  switch (id) {
    case "link":
      return <Y.Link href={sectionHref("components", "record-facts")}>View record details</Y.Link>;
    case "breadcrumb":
      return (
        <Y.Breadcrumb
          items={[
            { id: "home", label: "Library", href: sectionHref("components", "button") },
            { id: "records", label: "Records", href: sectionHref("components", "list") },
            { id: "view", label: "Weekly review", href: sectionHref("components", "record-facts") },
          ]}
        />
      );
    case "tabs":
      return <TabsExample />;
    case "segmented-control":
      return (
        <SpecimenMatrix>
          <MatrixRow label="Interactive">
            <Y.SegmentedControl {...mode} />
          </MatrixRow>
          <MatrixRow label="Coordinate rail">
            <Y.SegmentedControl variant="rail" {...mode} />
          </MatrixRow>
          <MatrixRow label="Disabled item">
            <Y.SegmentedControl
              label="Project filter"
              value={filter}
              onValueChange={setFilter}
              options={[
                { id: "recent", label: "Recent" },
                { id: "all", label: "All" },
                { id: "archived", label: "Archived", disabled: true },
              ]}
            />
          </MatrixRow>
        </SpecimenMatrix>
      );
    case "pagination":
      return <Y.Pagination page={count} pages={5} onPageChange={setCount} />;
    case "disclosure-row":
      return (
        <Y.Disclosure label={samples["disclosure-row"].label}>
          <Y.Text variant="help">{samples["disclosure-row"].body}</Y.Text>
        </Y.Disclosure>
      );
    case "action-menu":
      return <ActionMenuExample variation={variation} />;
    case "popover":
      return (
        <SpecimenMatrix>
          <MatrixRow label="Bottom">
            <Y.Popover label={samples.popover.label}>
              <Y.Text>{samples.popover.body}</Y.Text>
            </Y.Popover>
          </MatrixRow>
          <MatrixRow label="Top">
            <Y.Popover label="Keyboard shortcuts" side="top">
              <Y.Text>Press Escape to dismiss and return focus to the trigger.</Y.Text>
            </Y.Popover>
          </MatrixRow>
        </SpecimenMatrix>
      );
    case "dialog":
    case "sheet":
      return <OverlayPanelExample kind={variation ? "sheet" : id} />;
    case "tooltip":
      return (
        <Y.Tooltip label="Add a saved view">
          {(props) => (
            <Y.IconButton
              {...props}
              icon="plus"
              label="Add a view"
              onClick={() => setNote("View added.")}
            />
          )}
        </Y.Tooltip>
      );
    default:
      return note ? <SampleStatus note={note} /> : null;
  }
}
