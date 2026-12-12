import * as Y from "@openboa/yogurt";
import { type ReactNode, useEffect, useRef, useState } from "react";
import samples from "../../../catalog/specimens/components.json";
import { sectionHref } from "../routing";
import { AgentMotionExample } from "./agent-motion-example";
import { ExtendedExample } from "./extended-examples";

export function SpecimenMatrix({ children }: { children: ReactNode }) {
  return <div className="specimen-matrix">{children}</div>;
}

export function MatrixRow({
  label,
  stack = false,
  children,
}: {
  label: string;
  stack?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="specimen-matrix-row">
      <Y.Text variant="meta" className="specimen-matrix-label">
        {label}
      </Y.Text>
      <div className="specimen-matrix-cells" data-stack={stack || undefined}>
        {children}
      </div>
    </div>
  );
}

type ProjectOption = Y.Option & { id: Y.Project };
const projectIds: readonly Y.Project[] = ["openboa", "yogurt", "sourdough", "meatball", "coffee"];
function isProject(id: string): id is Y.Project {
  return projectIds.some((project) => project === id);
}
const projects: ProjectOption[] = samples["segmented-control"].options.flatMap((option) =>
  isProject(option.id) ? [{ ...option, id: option.id }] : [],
);
const observation = {
  source: "Local sample",
  asOf: "2026-11-20T09:00:00Z",
  timeLabel: "Nov 20, 09:00 UTC",
};
const points = samples.readings.points;
const records = samples.records;
const titles = Array.from({ length: 8 }, (_, i) => `Review ${i + 1}`);
const controlSizes = ["compact", "regular", "comfortable", "spacious", "touch"] as const;
const facts = [
  { id: "views", label: "Saved views", value: 12 },
  { id: "coverage", label: "Coverage", value: 5, unit: "days" },
];

const capitalize = (word: string) => (word[0]?.toUpperCase() ?? "") + word.slice(1);
const mark = (project: Y.Project = "sourdough") => <Y.ProjectMark project={project} size={32} />;

const menuFeedback: Record<string, string> = {
  rename: "Renaming view.",
  duplicate: "View duplicated.",
  archive: "View archived.",
};

function SampleStatus({ note }: { note: string }) {
  return (
    <span className="sample-response" role="status">
      {note}
    </span>
  );
}

function SavedViewsList({
  query,
  variation,
  active,
  onOpen,
}: {
  query: string;
  variation: boolean;
  active: boolean;
  onOpen: (title: string) => void;
}) {
  return (
    <Y.List label="Saved views">
      {records
        .filter((r) => r.title.toLowerCase().includes(query.toLowerCase()))
        .map((r) => (
          <Y.ListRow
            key={r.id}
            title={r.title}
            leading={variation ? mark() : undefined}
            description={variation ? "Sourdough" : undefined}
            trailing={active ? r.day : undefined}
            onActivate={() => onOpen(r.title)}
          />
        ))}
    </Y.List>
  );
}

function SampleReadingsTable() {
  return (
    <Y.DataTable
      caption={samples.readings.label}
      columns={[
        { id: "label", label: samples.readings.day },
        {
          id: "value",
          label: samples.readings.reviews,
          numeric: true,
          sortValue: (row) => (typeof row.cells.value === "number" ? row.cells.value : null),
        },
      ]}
      rows={points.map((p) => ({
        id: p.id,
        cells: { label: p.label, value: p.value },
      }))}
    />
  );
}

function usePendingSave() {
  const [pending, setPending] = useState(false);
  const [note, setNote] = useState("");
  const lock = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function save() {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    setNote("");
    timer.current = setTimeout(() => {
      lock.current = false;
      setPending(false);
      setNote("View saved.");
    }, 480);
  }

  return { pending, note, setNote, save };
}

function ButtonExample({ variation }: { variation: boolean }) {
  const { pending, note, setNote, save } = usePendingSave();
  const primary = (
    <Y.Button pending={pending} onClick={save}>
      {samples.button.label}
    </Y.Button>
  );
  return (
    <Y.Stack gap={variation ? 16 : 10}>
      {variation ? (
        <>
          <Y.Stack gap={8}>
            <Y.Text variant="help">Emphasis</Y.Text>
            <Y.ButtonGroup label="Button emphasis">
              {primary}
              <Y.Button emphasis="soft" onClick={() => setNote("Draft kept.")}>
                Keep as draft
              </Y.Button>
              <Y.Button emphasis="quiet" onClick={() => setNote("Changes discarded.")}>
                Discard
              </Y.Button>
            </Y.ButtonGroup>
          </Y.Stack>
          <Y.Stack gap={8}>
            <Y.Text variant="help">Size</Y.Text>
            <Y.ButtonGroup label="Button sizes">
              {controlSizes.map((size) => {
                const label = capitalize(size);
                return (
                  <Y.Button
                    key={size}
                    size={size}
                    emphasis="soft"
                    onClick={() => setNote(`${label} action selected.`)}
                  >
                    {label}
                  </Y.Button>
                );
              })}
            </Y.ButtonGroup>
          </Y.Stack>
          <Y.Stack gap={8}>
            <Y.Text variant="help">Shape</Y.Text>
            <Y.ButtonGroup label="Button shapes">
              <Y.Button emphasis="soft" onClick={() => setNote("Draft opened.")}>
                Open draft
              </Y.Button>
              <Y.Button emphasis="soft" shape="pill" onClick={() => setNote("Draft kept.")}>
                Keep draft
              </Y.Button>
            </Y.ButtonGroup>
          </Y.Stack>
        </>
      ) : (
        <SpecimenMatrix>
          <MatrixRow label="Emphasis">
            <Y.ButtonGroup label="View actions">
              {primary}
              <Y.Button emphasis="soft" onClick={() => setNote("Draft kept.")}>
                Keep draft
              </Y.Button>
              <Y.Button emphasis="quiet" onClick={() => setNote("Changes discarded.")}>
                Discard
              </Y.Button>
            </Y.ButtonGroup>
          </MatrixRow>
          <MatrixRow label="Tones">
            <Y.Button tone="brand" onClick={() => setNote("Invitation sent.")}>
              Invite member
            </Y.Button>
            <Y.Button tone="danger" onClick={() => setNote("Access removed.")}>
              Remove
            </Y.Button>
            <Y.Button tone="danger" emphasis="soft" onClick={() => setNote("Session revoked.")}>
              Revoke
            </Y.Button>
          </MatrixRow>
          <MatrixRow label="Sizes">
            <Y.Button size="compact" emphasis="soft" onClick={() => setNote("Compact clicked.")}>
              Compact
            </Y.Button>
            <Y.Button size="regular" emphasis="soft" onClick={() => setNote("Regular clicked.")}>
              Regular
            </Y.Button>
            <Y.Button
              size="comfortable"
              emphasis="soft"
              onClick={() => setNote("Comfortable clicked.")}
            >
              Comfortable
            </Y.Button>
            <Y.Button size="touch" emphasis="soft" onClick={() => setNote("Touch clicked.")}>
              Touch
            </Y.Button>
          </MatrixRow>
          <MatrixRow label="States">
            <Y.Button disabled>Disabled</Y.Button>
            <Y.Button emphasis="soft" disabled>
              Disabled soft
            </Y.Button>
            <Y.Button emphasis="quiet" disabled>
              Disabled quiet
            </Y.Button>
            <Y.Button shape="pill" emphasis="soft" onClick={() => setNote("Pill clicked.")}>
              Pill
            </Y.Button>
          </MatrixRow>
        </SpecimenMatrix>
      )}
      <SampleStatus note={note} />
    </Y.Stack>
  );
}

function ButtonGroupExample() {
  const { pending, note, setNote, save } = usePendingSave();
  return (
    <Y.Stack gap={10}>
      <SpecimenMatrix>
        <MatrixRow label="Decision">
          <Y.ButtonGroup label="Review actions">
            <Y.Button emphasis="quiet" onClick={() => setNote("Changes discarded.")}>
              Discard
            </Y.Button>
            <Y.Button pending={pending} onClick={save}>
              {samples.button.label}
            </Y.Button>
          </Y.ButtonGroup>
        </MatrixRow>
        <MatrixRow label="Brand CTA">
          <Y.ButtonGroup label="Publish actions">
            <Y.Button emphasis="soft" onClick={() => setNote("Draft saved.")}>
              Save draft
            </Y.Button>
            <Y.Button tone="brand" onClick={() => setNote("Published.")}>
              Publish
            </Y.Button>
          </Y.ButtonGroup>
        </MatrixRow>
      </SpecimenMatrix>
      <SampleStatus note={note} />
    </Y.Stack>
  );
}

function IconButtonExample({ variation }: { variation: boolean }) {
  const [count, setCount] = useState(1);
  const [note, setNote] = useState("");
  return (
    <Y.Stack gap={12}>
      {variation ? (
        <Y.Inline>
          <Y.IconButton
            label="Add a view"
            icon="plus"
            emphasis="soft"
            onClick={() => setCount((n) => n + 1)}
          />
          <Y.IconButton
            label="Find a view"
            icon="search"
            size="compact"
            onClick={() => setNote("Search selected.")}
          />
          <Y.IconButton
            label="Copy a view"
            icon="copy"
            size="comfortable"
            emphasis="soft"
            onClick={() => setNote("View copied.")}
          />
          <Y.IconButton
            label="Save a view"
            icon="bookmark"
            size="touch"
            emphasis="filled"
            onClick={() => setNote("View saved.")}
          />
          <Y.IconButton
            label="Close views"
            icon="close"
            size="spacious"
            onClick={() => setNote("Views closed.")}
          />
        </Y.Inline>
      ) : (
        <SpecimenMatrix>
          <MatrixRow label="Emphasis">
            <Y.IconButton
              label="Add a view"
              icon="plus"
              emphasis="soft"
              onClick={() => setCount((n) => n + 1)}
            />
            <Y.IconButton
              label="Bookmark view"
              icon="bookmark"
              emphasis="filled"
              onClick={() => setNote("Bookmarked.")}
            />
            <Y.IconButton
              label="More options"
              icon="more"
              emphasis="quiet"
              onClick={() => setNote("More selected.")}
            />
          </MatrixRow>
          <MatrixRow label="Tones">
            <Y.IconButton
              label="Share view"
              icon="send"
              emphasis="filled"
              tone="brand"
              onClick={() => setNote("Shared.")}
            />
            <Y.IconButton
              label="Delete view"
              icon="close"
              emphasis="soft"
              tone="danger"
              onClick={() => setNote("Removed.")}
            />
          </MatrixRow>
          <MatrixRow label="Sizes">
            <Y.IconButton
              label="Compact search"
              icon="search"
              size="compact"
              emphasis="soft"
              onClick={() => setNote("Compact.")}
            />
            <Y.IconButton
              label="Regular search"
              icon="search"
              size="regular"
              emphasis="soft"
              onClick={() => setNote("Regular.")}
            />
            <Y.IconButton
              label="Comfortable search"
              icon="search"
              size="comfortable"
              emphasis="soft"
              onClick={() => setNote("Comfortable.")}
            />
            <Y.IconButton
              label="Touch search"
              icon="search"
              size="touch"
              emphasis="soft"
              onClick={() => setNote("Touch.")}
            />
          </MatrixRow>
          <MatrixRow label="Disabled">
            <Y.IconButton label="Disabled filled" icon="plus" emphasis="filled" disabled />
            <Y.IconButton label="Disabled soft" icon="plus" emphasis="soft" disabled />
            <Y.IconButton label="Disabled quiet" icon="plus" emphasis="quiet" disabled />
          </MatrixRow>
        </SpecimenMatrix>
      )}
      <Y.Text variant="help" role="status">
        {note || `${count} ${count === 1 ? "view" : "views"}`}
      </Y.Text>
    </Y.Stack>
  );
}

function TextFieldExample({ id, variation }: { id: string; variation: boolean }) {
  const [value, setValue] = useState(samples.dialog.value);
  const [note, setNote] = useState("");
  const field = useRef<HTMLInputElement>(null);

  if (id === "text-field" && variation) {
    return (
      <Y.Stack gap={12}>
        {controlSizes.map((size) => (
          <Y.TextField
            key={size}
            label={capitalize(size)}
            size={size}
            placeholder="Name your view"
          />
        ))}
      </Y.Stack>
    );
  }
  if (id === "text-field") {
    return (
      <SpecimenMatrix>
        <MatrixRow label="Default" stack>
          <Y.TextField
            ref={field}
            label="View name"
            value={value}
            placeholder="Name your view"
            help="Visible to workspace members."
            error={!value ? "Give this view a name." : undefined}
            onChange={(e) => {
              setValue(e.target.value);
              setNote("Edited");
            }}
          />
        </MatrixRow>
        <MatrixRow label="States" stack>
          <Y.TextField
            label="Slug"
            defaultValue="weekly review!"
            error="Use lowercase letters and hyphens only."
          />
          <Y.TextField label="Workspace ID" value="ws_sourdough_01" disabled readOnly />
        </MatrixRow>
      </SpecimenMatrix>
    );
  }
  return (
    <Y.TextField
      ref={field}
      label="View name"
      value={id === "field-error" && !note ? "" : value}
      placeholder="Name your view"
      help={variation || id === "help-text" ? "Use a name your team will recognize." : undefined}
      error={!value || (id === "field-error" && !note) ? "Give this view a name." : undefined}
      onChange={(e) => {
        setValue(e.target.value);
        setNote("Edited");
      }}
    />
  );
}

function SearchFilterExample({ id, variation }: { id: string; variation: boolean }) {
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");

  if (id === "search-field" && variation) {
    return (
      <Y.Stack gap={12}>
        {controlSizes.map((size) => (
          <Y.SearchField
            key={size}
            label={capitalize(size)}
            size={size}
            value={query}
            onValueChange={setQuery}
            placeholder="Find a view"
          />
        ))}
      </Y.Stack>
    );
  }
  const matchCount = records.filter((r) =>
    r.title.toLowerCase().includes(query.toLowerCase()),
  ).length;
  return (
    <Y.Stack>
      <Y.FilterBar label="Find a view" query={query} onQueryChange={setQuery}>
        {variation && <Y.Badge>{`${matchCount} matching views`}</Y.Badge>}
      </Y.FilterBar>
      {matchCount > 0 ? (
        <SavedViewsList
          query={query}
          variation={variation}
          active
          onOpen={(title) => setNote(`Opened ${title}.`)}
        />
      ) : (
        <Y.EmptyResult query={query} onClear={() => setQuery("")} />
      )}
      <SampleStatus note={note} />
    </Y.Stack>
  );
}

function SelectExample({ variation }: { variation: boolean }) {
  const [choice, setChoice] = useState("sourdough");
  if (variation) {
    return (
      <Y.Stack gap={12}>
        {controlSizes.map((size) => (
          <Y.Select
            key={size}
            label={capitalize(size)}
            controlSize={size}
            options={projects}
            value={choice}
            onValueChange={setChoice}
          />
        ))}
      </Y.Stack>
    );
  }
  return (
    <SpecimenMatrix>
      <MatrixRow label="Default" stack>
        <Y.Select label="Project" options={projects} value={choice} onValueChange={setChoice} />
      </MatrixRow>
      <MatrixRow label="States" stack>
        <Y.Select
          label="Role"
          placeholder="Choose a role"
          options={[
            { id: "edit", label: "Can edit" },
            { id: "view", label: "Can view" },
            { id: "owner", label: "Owner", disabled: true },
          ]}
        />
        <Y.Select label="Locked project" options={projects} value="sourdough" disabled />
      </MatrixRow>
    </SpecimenMatrix>
  );
}

function CheckboxExample({ variation }: { variation: boolean }) {
  const [active, setActive] = useState(true);
  if (variation) {
    return (
      <Y.Stack gap={8}>
        <form aria-label="Checkbox form">
          <Y.Checkbox label="Include notes" name="notes" value="include" defaultChecked />
        </form>
        <Y.Checkbox label="Some records selected" checked="indeterminate" />
        <Y.Checkbox label="Unavailable option" disabled />
      </Y.Stack>
    );
  }
  return (
    <SpecimenMatrix>
      <MatrixRow label="Interactive">
        <Y.Checkbox
          label={samples.checkbox.label}
          checked={active}
          onCheckedChange={(v) => setActive(v === true)}
        />
      </MatrixRow>
      <MatrixRow label="States">
        <Y.Checkbox label="Unchecked" defaultChecked={false} />
        <Y.Checkbox label="Mixed" checked="indeterminate" />
        <Y.Checkbox label="Disabled on" checked disabled />
        <Y.Checkbox label="Disabled off" disabled />
      </MatrixRow>
    </SpecimenMatrix>
  );
}

function SwitchExample({ variation }: { variation: boolean }) {
  const [active, setActive] = useState(true);
  const dates = (
    <Y.Switch
      checked={active}
      onCheckedChange={setActive}
      label={samples.switch.label}
      help={variation ? "Show the last change in each row." : undefined}
    />
  );
  if (variation) {
    return (
      <Y.Stack gap={8}>
        {dates}
        <Y.Switch label="Inset presentation" presentation="inset" defaultChecked />
      </Y.Stack>
    );
  }
  return (
    <Y.Stack gap={10}>
      <SpecimenMatrix>
        <MatrixRow label="Interactive" stack>
          {dates}
          <Y.Text variant="meta">{active ? samples.switch.on : samples.switch.off}</Y.Text>
        </MatrixRow>
        <MatrixRow label="States">
          <Y.Switch label="Default off" defaultChecked={false} />
          <Y.Switch label="Disabled on" checked disabled />
          <Y.Switch label="Disabled off" disabled />
        </MatrixRow>
      </SpecimenMatrix>
    </Y.Stack>
  );
}

function ActionMenuExample({ variation }: { variation: boolean }) {
  const [note, setNote] = useState("");
  return (
    <Y.Stack gap={10}>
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
      <MatrixRow label="Interactive">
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

function BadgeExample({ variation }: { variation: boolean }) {
  if (variation) {
    return (
      <Y.Inline>
        <Y.Badge tone="neutral" variant="outline">
          Draft
        </Y.Badge>
        <Y.Badge tone="success" variant="outline">
          Saved
        </Y.Badge>
        <Y.Badge tone="warning" variant="outline">
          Pending
        </Y.Badge>
        <Y.Badge tone="danger" variant="outline">
          Blocked
        </Y.Badge>
        <Y.Badge tone="accent" variant="outline">
          Shared
        </Y.Badge>
      </Y.Inline>
    );
  }
  return (
    <SpecimenMatrix>
      <MatrixRow label="Soft">
        <Y.Badge tone="neutral">Draft</Y.Badge>
        <Y.Badge tone="success">Saved</Y.Badge>
        <Y.Badge tone="warning">Pending</Y.Badge>
        <Y.Badge tone="danger">Blocked</Y.Badge>
        <Y.Badge tone="accent">Shared</Y.Badge>
      </MatrixRow>
      <MatrixRow label="Outline">
        <Y.Badge tone="neutral" variant="outline">
          Owner
        </Y.Badge>
        <Y.Badge tone="success" variant="outline">
          Ready
        </Y.Badge>
        <Y.Badge tone="warning" variant="outline">
          Review
        </Y.Badge>
        <Y.Badge tone="danger" variant="outline">
          Failed
        </Y.Badge>
        <Y.Badge tone="accent" variant="outline">
          Pinned
        </Y.Badge>
      </MatrixRow>
    </SpecimenMatrix>
  );
}

function DataTableExample() {
  const [note, setNote] = useState("");
  return (
    <Y.Stack gap={10}>
      <SpecimenMatrix>
        <MatrixRow label="Sortable" stack>
          <SampleReadingsTable />
        </MatrixRow>
        <MatrixRow label="Structured" stack>
          <Y.DataTable
            caption="Project access overview"
            columns={[
              { id: "member", label: "Member", kind: "identity" },
              { id: "role", label: "Role", kind: "role" },
              {
                id: "edits",
                label: "Edits",
                kind: "numeric",
                numeric: true,
                sortValue: (row) => (typeof row.cells.edits === "number" ? row.cells.edits : null),
              },
              { id: "actions", label: "Actions", kind: "actions", align: "end" },
            ]}
            rows={[
              {
                id: "maya",
                cells: {
                  member: (
                    <Y.Inline gap={8}>
                      <Y.Avatar label="Maya Chen" size={28} />
                      <Y.Text>Maya Chen</Y.Text>
                    </Y.Inline>
                  ),
                  role: <Y.Badge tone="neutral">Owner</Y.Badge>,
                  edits: 14,
                  actions: <Y.Text variant="meta">—</Y.Text>,
                },
              },
              {
                id: "jules",
                cells: {
                  member: (
                    <Y.Inline gap={8}>
                      <Y.Avatar label="Jules Reed" size={28} />
                      <Y.Text>Jules Reed</Y.Text>
                    </Y.Inline>
                  ),
                  role: (
                    <Y.Badge tone="neutral" variant="outline">
                      Can edit
                    </Y.Badge>
                  ),
                  edits: 9,
                  actions: (
                    <Y.ActionMenu
                      label="Actions for Jules Reed"
                      triggerVariant="more"
                      triggerSize="compact"
                      items={[
                        { id: "copy", label: "Copy member ID" },
                        {
                          id: "remove",
                          label: "Remove access",
                          tone: "danger",
                          separatorBefore: true,
                        },
                      ]}
                      onSelect={(actionId) => setNote(`Selected ${actionId} for Jules Reed.`)}
                    />
                  ),
                },
              },
            ]}
          />
        </MatrixRow>
      </SpecimenMatrix>
      <SampleStatus note={note} />
    </Y.Stack>
  );
}

function TranscriptExample() {
  const [count, setCount] = useState(1);
  const replies = Array.from({ length: count }, (_, step) => ({
    id: `reply-${step + 1}`,
    isSol: Boolean(step % 2),
  }));
  return (
    <Y.Stack>
      <Y.Transcript label="Review thread" revision={count}>
        {replies.map((entry) => (
          <Y.Message
            key={entry.id}
            speaker={entry.isSol ? "Sol" : "Kai"}
            avatar={<Y.AgentAvatar agent={entry.isSol ? "Sol" : "Kai"} size={24} />}
          >
            {entry.isSol ? "I’ve added the release notes." : "The latest review is ready."}
          </Y.Message>
        ))}
      </Y.Transcript>
      <Y.Button emphasis="soft" onClick={() => setCount((n) => n + 1)}>
        Add reply
      </Y.Button>
    </Y.Stack>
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
      <MatrixRow label="Pill" stack>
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

function FoundationExample({ id, variation }: { id: string; variation: boolean }) {
  switch (id) {
    case "yogurt":
    case "surface":
      return (
        <Y.Surface>
          <Y.Stack>
            {mark()}
            <Y.Heading>Weekly review</Y.Heading>
            <Y.Text variant="help">A saved view in Sourdough.</Y.Text>
          </Y.Stack>
        </Y.Surface>
      );
    case "text":
      return (
        <Y.Stack gap={4}>
          <Y.Text>{samples.text.body}</Y.Text>
          <Y.Text variant="help">{samples.text.help}</Y.Text>
          <Y.Text variant="meta">{samples.text.meta}</Y.Text>
        </Y.Stack>
      );
    case "heading":
      return (
        <Y.Stack gap={4}>
          <Y.Heading>{samples.heading.title}</Y.Heading>
          <Y.Text variant="help">{samples.heading.help}</Y.Text>
        </Y.Stack>
      );
    case "icon":
      return (
        <Y.Inline gap={16}>
          {(["search", "check", "down", "arrow", "clock"] as const).map((n) => (
            <Y.Icon key={n} name={n} label={n} />
          ))}
        </Y.Inline>
      );
    case "stack":
    case "inline":
    case "grid": {
      const Layout = id === "stack" ? Y.Stack : id === "inline" ? Y.Inline : Y.Grid;
      return (
        <Layout gap={variation ? 16 : 8}>
          {projects.map((p) => (
            <Y.Inline key={p.id}>
              {mark(p.id)}
              {p.label}
            </Y.Inline>
          ))}
        </Layout>
      );
    }
    case "divider":
      return (
        <div>
          <Y.Text>Current review</Y.Text>
          <Y.Divider />
          <Y.Text variant="help">Archived on Friday</Y.Text>
        </div>
      );
    case "scroll-area":
      return (
        <Y.ScrollArea className="sample-scroll" label="Past reviews">
          <Y.Stack>
            {titles.map((t) => (
              <Y.Text key={t}>{t}</Y.Text>
            ))}
          </Y.Stack>
        </Y.ScrollArea>
      );
    default:
      return null;
  }
}

function ProgressExample() {
  const [count, setCount] = useState(1);
  return (
    <SpecimenMatrix>
      <MatrixRow label="Interactive" stack>
        <Y.Progress label={samples.progress.label} value={count} max={5} />
        <Y.Button
          emphasis="soft"
          size="compact"
          onClick={() => setCount((n) => (n >= 5 ? 0 : n + 1))}
        >
          {count >= 5 ? samples.progress.reset : samples.progress.next}
        </Y.Button>
      </MatrixRow>
      <MatrixRow label="Complete" stack>
        <Y.Progress label="Synced" value={5} max={5} />
      </MatrixRow>
      <MatrixRow label="Segmented" stack>
        <Y.Progress
          label="Source checks"
          value={12}
          max={16}
          presentation="segmented"
          valueLabel="75%"
        />
      </MatrixRow>
      <MatrixRow label="Pending" stack>
        <Y.Progress label="Preparing export" />
      </MatrixRow>
    </SpecimenMatrix>
  );
}

function ListExample({ id, variation }: { id: string; variation: boolean }) {
  const [selected, setSelected] = useState<string[]>(["sourdough"]);
  const [confirmed, setConfirmed] = useState(false);
  const [note, setNote] = useState("");
  const list = (
    <SavedViewsList
      query=""
      variation={variation}
      active
      onOpen={(title) => setNote(`Opened ${title}.`)}
    />
  );

  if (id === "selection-list") {
    return (
      <Y.Stack>
        <Y.SelectionList
          label="Included projects"
          options={projects}
          selected={selected}
          onValueChange={setSelected}
        />
        <Y.Text variant="help">{selected.length} selected</Y.Text>
      </Y.Stack>
    );
  }
  if (id === "empty-result") {
    return confirmed ? (
      list
    ) : (
      <Y.EmptyResult query={variation ? "Winter" : undefined} onClear={() => setConfirmed(true)} />
    );
  }
  if (id === "skeleton") {
    return (
      <Y.Stack>
        {confirmed ? list : <Y.Skeleton lines={variation ? 3 : 2} />}
        <Y.Button emphasis="quiet" onClick={() => setConfirmed(!confirmed)}>
          {confirmed ? "Show loading state" : "Show records"}
        </Y.Button>
      </Y.Stack>
    );
  }
  return (
    <Y.Stack>
      {list}
      <SampleStatus note={note} />
    </Y.Stack>
  );
}

function FeedbackExample({ id, variation }: { id: string; variation: boolean }) {
  const [open, setOpen] = useState(false);

  switch (id) {
    case "badge":
      return <BadgeExample variation={variation} />;
    case "status":
      return (
        <Y.Status tone={variation ? "warning" : "success"}>
          {variation ? "Awaiting review" : "Saved"}
        </Y.Status>
      );
    case "notice":
      return (
        <Y.Notice
          tone={variation ? "warning" : "neutral"}
          title={variation ? "Review required" : "View updated"}
        >
          {variation ? "Two records need a second look." : "Your team can use the new view."}
        </Y.Notice>
      );
    case "progress":
      return <ProgressExample />;
    case "toast":
      return (
        <Y.Stack gap={10}>
          <Y.Inline>
            <Y.Button emphasis="soft" onClick={() => setOpen(true)}>
              Save view
            </Y.Button>
          </Y.Inline>
          {open && <Y.Toast message="View saved." onDismiss={() => setOpen(false)} />}
        </Y.Stack>
      );
    default:
      return null;
  }
}

function DataDecisionExample({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [note, setNote] = useState("");

  switch (id) {
    case "record-facts":
      return <Y.RecordFacts title="Weekly review" facts={facts} {...observation} />;
    case "data-table":
      return <DataTableExample />;
    case "table":
      return (
        <Y.Table caption={samples.readings.label}>
          <thead>
            <tr>
              <th scope="col">{samples.readings.day}</th>
              <th scope="col" data-numeric>
                {samples.readings.reviews}
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.id}>
                <th scope="row">{p.label}</th>
                <td data-numeric>{p.value ?? samples.readings.missing}</td>
              </tr>
            ))}
          </tbody>
        </Y.Table>
      );
    case "chart":
      return (
        <Y.Chart
          title="Reviews this week"
          series="Completed reviews"
          unit="records"
          points={points}
          {...observation}
        />
      );
    case "confirm-dialog":
      return (
        <Y.Stack>
          <Y.Button emphasis="soft" disabled={confirmed} onClick={() => setOpen(true)}>
            Archive view
          </Y.Button>
          <Y.ConfirmDialog
            open={open}
            onOpenChange={setOpen}
            decision={{
              id: "weekly",
              revision: "3",
              title: "Archive Weekly review?",
              consequence: "The view moves to your archive. Its records stay available.",
              confirmLabel: "Archive view",
              available: !confirmed,
            }}
            onConfirm={() => {
              setConfirmed(true);
              setNote("View archived.");
            }}
          />
          <SampleStatus note={note} />
        </Y.Stack>
      );
    case "receipt":
      return (
        <Y.Receipt
          record={{
            id: "review-42",
            state: confirmed ? "confirmed" : "unknown",
            description: confirmed ? "The view was saved." : "The acknowledgement has not arrived.",
          }}
          onLookup={() => setConfirmed(true)}
        />
      );
    default:
      return null;
  }
}

function AgentConversationExample({ id, variation }: { id: string; variation: boolean }) {
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");

  switch (id) {
    case "project-mark":
      return (
        <Y.Inline gap={16}>
          {[...projects, { id: "coffee" as const, label: "Coffee" }].map((p) => (
            <Y.ProjectMark key={p.id} project={p.id} label={p.label} size={40} />
          ))}
        </Y.Inline>
      );
    case "agent-avatar":
      return <AgentMotionExample variation={variation} />;
    case "agent-glyph":
      return (
        <Y.Inline gap={20} align="center">
          <Y.AgentGlyph agent="arch-sage" state="working" size={48} label="Verifier working" />
          <Y.AgentGlyph agent="pear-ochre" state="thinking" size={48} label="Planner thinking" />
          <Y.AgentGlyph agent="dome-coral" state="done" size={48} label="Builder verified" />
          <Y.AgentGlyph isBoard size={40} label="Board Oversight" />
        </Y.Inline>
      );
    case "agent-relay":
      return (
        <Y.AgentRelay
          steps={[
            {
              id: "planner",
              name: "Planner",
              caption: "Research",
              agent: "pear-ochre",
              state: "ready",
            },
            {
              id: "verifier",
              name: "Verifier",
              caption: "Reviewing",
              agent: "arch-sage",
              state: "working",
              edgeLabel: "14.2K TOK",
              edgeActive: true,
            },
            {
              id: "board",
              name: "Board",
              caption: "Sign-off",
              isBoard: true,
              edgeLabel: "AWAITING BOARD",
              edgeActive: true,
            },
          ]}
        />
      );
    case "agent-mesh":
      return (
        <Y.AgentMesh
          variant={variation ? "ensemble" : "canvas"}
          nodes={[
            { id: "board", name: "Board Oversight", tier: "board", isBoard: true },
            {
              id: "verifier",
              name: "Verifier",
              role: "Executive Lead",
              agent: "arch-sage",
              state: "working",
              tier: "executive",
              statusLabel: "Working",
              statusTone: "brand",
            },
            {
              id: "planner",
              name: "Planner",
              role: "Risk & Policy",
              agent: "pear-ochre",
              state: "ready",
              tier: "specialist",
              statusLabel: "Ready",
              statusTone: "success",
            },
          ]}
          edges={[
            { id: "e1", from: "verifier", to: "planner", kind: "authority", label: "MANDATE" },
            {
              id: "e2",
              from: "planner",
              to: "verifier",
              kind: "peer_review",
              active: true,
              label: "PEER REVIEW",
            },
            {
              id: "e3",
              from: "verifier",
              to: "board",
              kind: "escalation",
              active: true,
              label: "SIGN-OFF",
            },
          ]}
        />
      );
    case "trajectory-graph":
      return (
        <Y.TrajectoryGraph
          viewMode={variation ? "spine" : "graph"}
          width={680}
          height={180}
          nodes={[
            {
              id: "w1",
              title: "Publish Q4 operating brief",
              eyebrow: "P1 · INITIATIVE",
              statusLabel: "In progress",
              statusTone: "brand",
              ownerName: "Verifier",
              ownerAgent: "arch-sage",
              ownerState: "working",
              unblocksCount: 1,
              col: 0,
              row: 0,
              x: 24,
              y: 36,
            },
            {
              id: "w2",
              title: "Reconcile AI usage ledger",
              eyebrow: "P2 · 18.4K TOK",
              statusLabel: "Needs approval",
              statusTone: "warning",
              ownerName: "Planner",
              ownerAgent: "pear-ochre",
              ownerState: "waiting",
              col: 1,
              row: 0,
              x: 372,
              y: 36,
            },
          ]}
          edges={[
            { id: "w1->w2", from: "w1", to: "w2", kind: "child", ax: 296, ay: 82, bx: 372, by: 82 },
          ]}
        />
      );
    case "command-bar":
      return (
        <Y.CommandBar
          leading={<Y.AgentGlyph agent="arch-sage" state="working" size={28} showOrbit={false} />}
          value={query}
          onChange={setQuery}
          onSubmit={() => {
            setNote("Directive queued.");
            setQuery("");
          }}
          placeholder="Direct Verifier or delegate an initiative…"
          inputLabel="Executive command"
          canSubmit={query.trim().length > 0}
          modes={[
            { id: "directive", label: "Directive" },
            { id: "initiative", label: "Initiative" },
          ]}
          activeMode="directive"
          onModeChange={() => undefined}
          shortcutLabel="⌘K"
          onShortcutClick={() => setNote("Command palette opened.")}
          receipt={note || null}
        />
      );
    case "message":
      return (
        <Y.Message
          speaker="Verifier"
          time="09:12"
          avatar={<Y.AgentAvatar agent="arch-sage" size={28} />}
        >
          Three notes are ready for review.
        </Y.Message>
      );
    case "transcript":
      return <TranscriptExample />;
    default:
      return null;
  }
}

function NavigationOverlayExample({ id, variation }: { id: string; variation: boolean }) {
  const [choice, setChoice] = useState("sourdough");
  const [count, setCount] = useState(1);
  const [note, setNote] = useState("");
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
          <MatrixRow label="Disabled item">
            <Y.SegmentedControl
              label="Density mode"
              value="regular"
              onValueChange={() => undefined}
              options={[
                { id: "compact", label: "Compact" },
                { id: "regular", label: "Regular" },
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
      return <OverlayPanelExample kind={id} />;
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

function InputControlExample({ id, variation }: { id: string; variation: boolean }) {
  const [value, setValue] = useState(samples.dialog.value);
  const [choice, setChoice] = useState("sourdough");
  const mode = {
    options: projects,
    label: samples["segmented-control"].label,
    value: choice,
    onValueChange: setChoice,
  };

  switch (id) {
    case "button":
      return <ButtonExample variation={variation} />;
    case "button-group":
      return <ButtonGroupExample />;
    case "icon-button":
      return <IconButtonExample variation={variation} />;
    case "field":
    case "label":
    case "help-text":
    case "field-error":
    case "text-field":
      return <TextFieldExample id={id} variation={variation} />;
    case "textarea":
      return (
        <Y.Textarea
          label="Review note"
          rows={variation ? 4 : 2}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          help={variation ? "Write a short handoff for the next review." : undefined}
        />
      );
    case "search-field":
    case "filter-bar":
      return <SearchFilterExample id={id} variation={variation} />;
    case "select":
      return <SelectExample variation={variation} />;
    case "combobox":
      return <Y.Combobox {...mode} help="Type a project name or use the arrow keys." />;
    case "checkbox":
      return <CheckboxExample variation={variation} />;
    case "radio-group":
      return (
        <SpecimenMatrix>
          <MatrixRow label="Interactive" stack>
            <Y.RadioGroup {...mode} />
          </MatrixRow>
          <MatrixRow label="Disabled" stack>
            <Y.RadioGroup
              label="Locked workspace"
              options={projects}
              value="sourdough"
              onValueChange={() => undefined}
              disabled
            />
          </MatrixRow>
        </SpecimenMatrix>
      );
    case "switch":
      return <SwitchExample variation={variation} />;
    default:
      return null;
  }
}

const foundationIds = new Set([
  "yogurt",
  "surface",
  "text",
  "heading",
  "icon",
  "stack",
  "inline",
  "grid",
  "divider",
  "scroll-area",
]);
const inputControlIds = new Set([
  "button",
  "button-group",
  "icon-button",
  "field",
  "label",
  "help-text",
  "field-error",
  "text-field",
  "textarea",
  "search-field",
  "filter-bar",
  "select",
  "combobox",
  "checkbox",
  "radio-group",
  "switch",
]);
const navigationOverlayIds = new Set([
  "link",
  "breadcrumb",
  "tabs",
  "segmented-control",
  "pagination",
  "disclosure-row",
  "action-menu",
  "popover",
  "dialog",
  "sheet",
  "tooltip",
]);
const listIds = new Set(["list-row", "list", "selection-list", "empty-result", "skeleton"]);
const feedbackIds = new Set(["badge", "status", "notice", "progress", "toast"]);
const dataDecisionIds = new Set([
  "record-facts",
  "data-table",
  "table",
  "chart",
  "confirm-dialog",
  "receipt",
]);
const agentConversationIds = new Set([
  "project-mark",
  "agent-avatar",
  "agent-glyph",
  "agent-relay",
  "agent-mesh",
  "trajectory-graph",
  "command-bar",
  "message",
  "transcript",
]);

export function Example({ id, variation = false }: { id: string; variation?: boolean }) {
  if (foundationIds.has(id)) return <FoundationExample id={id} variation={variation} />;
  if (inputControlIds.has(id)) return <InputControlExample id={id} variation={variation} />;
  if (navigationOverlayIds.has(id)) {
    return <NavigationOverlayExample id={id} variation={variation} />;
  }
  if (listIds.has(id)) return <ListExample id={id} variation={variation} />;
  if (feedbackIds.has(id)) return <FeedbackExample id={id} variation={variation} />;
  if (dataDecisionIds.has(id)) return <DataDecisionExample id={id} />;
  if (agentConversationIds.has(id)) {
    return <AgentConversationExample id={id} variation={variation} />;
  }
  return <ExtendedExample key={id} id={id} variation={variation} />;
}
