import * as Y from "@openboa/yogurt";
import { useState } from "react";
import { options } from "./fixtures";

type CatalogItem = {
  id: string;
  title: string;
  detail: string;
  category: string;
  initial?: boolean;
};
const catalog: CatalogItem[] = [
  {
    id: "research-register",
    title: "Research register",
    detail: "Read shared observations and their source notes.",
    category: "Tools",
    initial: true,
  },
  {
    id: "calendar",
    title: "Studio calendar",
    detail: "Read the review schedule.",
    category: "Tools",
  },
  {
    id: "reviewer",
    title: "Source reviewer",
    detail: "Check readings for missing dates and sources.",
    category: "Agents",
  },
  {
    id: "editor",
    title: "Brief editor",
    detail: "Prepare a concise handoff from approved readings.",
    category: "Agents",
  },
  {
    id: "check-sources",
    title: "Check sources",
    detail: "Flag observations that lack evidence.",
    category: "Skills",
  },
  {
    id: "write-brief",
    title: "Write a review brief",
    detail: "Bring verified facts into a short summary.",
    category: "Skills",
  },
];
const modelProviders: CatalogItem[] = [
  {
    id: "studio",
    title: "Studio models",
    detail: "Studio Standard and Studio Fast",
    category: "Providers",
    initial: true,
  },
  {
    id: "local",
    title: "Local runtime",
    detail: "Models hosted on a sample workstation.",
    category: "Providers",
  },
  {
    id: "managed",
    title: "Managed runtime",
    detail: "Models managed for the sample team.",
    category: "Providers",
  },
];

function extensionCreateLabel(providers: boolean, tab: string): string {
  if (providers) return "Add sample provider";
  if (tab === "Tools") return "Create tool";
  return tab === "Agents" ? "Create agent" : "Create skill";
}

function extensionIconName(providers: boolean, tab: string): Y.IconName {
  if (providers) return "sliders";
  if (tab === "Agents") return "person";
  if (tab === "Skills") return "check";
  return "puzzle";
}

function extensionActionLabel(isEnabled: boolean, providers: boolean, tab: string): string {
  if (isEnabled) return "Manage";
  return tab === "Tools" || providers ? "Configure" : "Add";
}

function ExtensionCard({
  item,
  providers,
  tab,
  isEnabled,
  onSelect,
}: {
  item: CatalogItem;
  providers: boolean;
  tab: string;
  isEnabled: boolean;
  onSelect: () => void;
}) {
  return (
    <Y.Surface className="studio-extension">
      <Y.Stack gap={12}>
        <Y.Inline gap={12}>
          <span className="studio-extension-icon">
            <Y.Icon name={extensionIconName(providers, tab)} />
          </span>
          <Y.Stack gap={2}>
            <Y.Heading level={3}>{item.title}</Y.Heading>
            <Y.Text variant="help">{item.detail}</Y.Text>
          </Y.Stack>
        </Y.Inline>
        <Y.Inline className="studio-split">
          <Y.Status tone={isEnabled ? "success" : "neutral"}>
            {isEnabled ? "Enabled" : "Available"}
          </Y.Status>
          <Y.Button emphasis="soft" size="compact" onClick={onSelect}>
            {extensionActionLabel(isEnabled, providers, tab)}
          </Y.Button>
        </Y.Inline>
      </Y.Stack>
    </Y.Surface>
  );
}

export function Connections({ providers = false }: { providers?: boolean }) {
  const [tab, setTab] = useState(providers ? "Providers" : "Tools");
  const [items, setItems] = useState(providers ? modelProviders : catalog);
  const [enabled, setEnabled] = useState(() =>
    items.filter((item) => item.initial).map((item) => item.id),
  );
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  const [adding, setAdding] = useState(false);
  const isConnected = selected ? enabled.includes(selected.id) : false;
  const matching = items.filter(
    (item) => item.category === tab && item.title.toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <Y.Stack gap={16}>
      {!providers && (
        <Y.SegmentedControl
          label="Catalog type"
          options={options("Tools", "Agents", "Skills")}
          value={tab}
          onValueChange={(id) => {
            setTab(id);
            setFilter("");
          }}
        />
      )}
      <Y.Inline className="studio-split">
        <Y.SearchField
          label={providers ? "Find a provider" : "Find extensions"}
          value={filter}
          onValueChange={setFilter}
        />
        <Y.Button emphasis="soft" onClick={() => setAdding(true)}>
          {extensionCreateLabel(providers, tab)}
        </Y.Button>
      </Y.Inline>
      <div className="studio-card-grid">
        {matching.map((item) => (
          <ExtensionCard
            key={item.id}
            item={item}
            providers={providers}
            tab={tab}
            isEnabled={enabled.includes(item.id)}
            onSelect={() => setSelected(item)}
          />
        ))}
      </div>
      {!matching.length && <Y.EmptyResult query={filter} onClear={() => setFilter("")} />}
      <Y.Dialog
        title={selected?.title ?? "Configure"}
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        {selected && (
          <Y.Stack gap={12}>
            <Y.Text>{selected.detail}</Y.Text>
            <Y.Notice title="Sample connection">Changes apply to this example session.</Y.Notice>
            <Y.ButtonGroup label="Connection actions">
              <Y.Button emphasis="quiet" onClick={() => setSelected(null)}>
                Cancel
              </Y.Button>
              <Y.Button
                onClick={() => {
                  setEnabled((current) =>
                    isConnected
                      ? current.filter((id) => id !== selected.id)
                      : [...current, selected.id],
                  );
                  setSelected(null);
                }}
              >
                {isConnected ? "Disable" : "Enable sample"}
              </Y.Button>
            </Y.ButtonGroup>
          </Y.Stack>
        )}
      </Y.Dialog>
      <Y.Dialog
        title={providers ? "Add sample provider" : "New extension"}
        open={adding}
        onOpenChange={setAdding}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const title = String(data.get("name") ?? "").trim();
            if (!title) return;
            setItems((previous) => [
              ...previous,
              {
                id: crypto.randomUUID(),
                title,
                detail: String(data.get("detail") ?? ""),
                category: tab,
              },
            ]);
            setAdding(false);
            setFilter("");
          }}
        >
          <Y.Stack gap={12}>
            <Y.TextField label="Name" name="name" required />
            <Y.Textarea label="Description" name="detail" />
            <Y.Button type="submit">Add to sample</Y.Button>
          </Y.Stack>
        </form>
      </Y.Dialog>
    </Y.Stack>
  );
}

const settings = [
  { label: "Preferences", values: ["General", "Appearance", "Notifications", "Voice"] },
  { label: "Account", values: ["Profile", "Billing", "Invites", "Mobile connection"] },
  {
    label: "Device",
    values: ["App behavior", "Live activity", "Agent dock", "Computer use", "Updates"],
  },
  { label: "Workspace", values: ["Workspace access"] },
];

const fields: Record<
  string,
  { choices?: Record<string, string[]>; toggles?: string[]; detail?: string }
> = {
  General: {
    choices: {
      "Send shortcut": ["Enter", "Command + Enter"],
      "Sort conversations": ["Recent activity", "Unread first", "Manual"],
    },
    toggles: ["Show agent steps", "Compact message actions"],
  },
  Appearance: {
    choices: { "Color scheme": ["System", "Light", "Dark"], Density: ["Comfortable", "Compact"] },
  },
  Notifications: { toggles: ["Task review requests", "Channel mentions", "Workflow completion"] },
  Voice: {
    choices: { "Input mode": ["Push to talk", "Hands-free"], "Sample voice": ["Clear", "Warm"] },
    toggles: ["Voice feedback"],
    detail: "This preview never requests microphone access.",
  },
  Billing: {
    detail: "Sample plan · $20 monthly allowance",
    toggles: ["Notify me when the sample allowance reaches 80%"],
  },
  Invites: {
    detail: "Invite teammates to review the studio’s shared work.",
    choices: { "Default invite role": ["Reviewer", "Member"] },
  },
  "Mobile connection": {
    detail: "Pair a sample device to review the workspace on the go.",
    toggles: ["Allow sample pairing"],
  },
  "App behavior": { toggles: ["Restore the latest view", "Keep the workspace open"] },
  "Live activity": { toggles: ["Show active tasks", "Show approval requests"] },
  "Agent dock": {
    choices: { "Dock position": ["Leading", "Trailing"] },
    toggles: ["Show pinned agents"],
  },
  "Computer use": {
    toggles: ["Ask before opening a workspace tool", "Show an action history"],
    detail: "The studio uses a simulated inspector.",
  },
  Updates: {
    choices: { "Update channel": ["Stable", "Preview"] },
    toggles: ["Show release notes"],
  },
  "Workspace access": {
    choices: { "Default role": ["Viewer", "Reviewer", "Member"] },
    toggles: ["Require approval for shared runs"],
  },
};

export function Settings({
  onAppearance,
}: {
  onAppearance: (value: "light" | "dark" | undefined) => void;
}) {
  const [current, setCurrent] = useState("General");
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({ "Display name": "Mina Park" });
  const [savedValues, setSavedValues] = useState<Record<string, string>>({
    "Display name": "Mina Park",
  });
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [savedEnabled, setSavedEnabled] = useState<Record<string, boolean>>({});
  const section = fields[current];
  return (
    <div className="studio-settings">
      <Y.Surface className="studio-settings-nav">
        <Y.Stack gap={12}>
          {settings.map((group) => (
            <Y.Stack key={group.label} gap={4}>
              <Y.Text variant="meta" className="studio-settings-cap">
                {group.label}
              </Y.Text>
              <Y.List label={group.label}>
                {group.values.map((title) => (
                  <Y.ListRow
                    key={title}
                    title={title}
                    current={current === title}
                    onActivate={() => {
                      setCurrent(title);
                      setSaved(false);
                    }}
                  />
                ))}
              </Y.List>
            </Y.Stack>
          ))}
        </Y.Stack>
      </Y.Surface>
      <div className="studio-detail" key={current}>
        <Y.Card
          title={current}
          description={section?.detail}
          headerAction={saved ? <Y.Status tone="success">Preferences saved.</Y.Status> : undefined}
          action={
            <Y.ButtonGroup label="Preference actions" justify="end">
              <Y.Button
                emphasis="quiet"
                disabled={!dirty}
                onClick={() => {
                  setValues(savedValues);
                  setEnabled(savedEnabled);
                  setDirty(false);
                  setSaved(false);
                }}
              >
                Discard
              </Y.Button>
              <Y.Button
                emphasis="filled"
                tone="brand"
                disabled={!dirty}
                onClick={() => {
                  setSavedValues(values);
                  setSavedEnabled(enabled);
                  setDirty(false);
                  setSaved(true);
                }}
              >
                Save preferences
              </Y.Button>
            </Y.ButtonGroup>
          }
        >
          <Y.Stack gap={12}>
            {current === "Profile" && (
              <Y.TextField
                label="Display name"
                value={values["Display name"]}
                onChange={(event) => {
                  setValues((previous) => ({ ...previous, "Display name": event.target.value }));
                  setDirty(true);
                  setSaved(false);
                }}
              />
            )}
            {Object.entries(section?.choices ?? {}).map(([label, choices]) => (
              <Y.Select
                key={label}
                label={label}
                options={options(...choices)}
                value={values[label] ?? choices[0]}
                onValueChange={(next) => {
                  setValues((previous) => ({ ...previous, [label]: next }));
                  setDirty(true);
                  setSaved(false);
                  if (label === "Color scheme")
                    onAppearance(next === "Dark" ? "dark" : next === "Light" ? "light" : undefined);
                }}
              />
            ))}
            {(section?.toggles ?? []).map((label) => (
              <Y.Switch
                key={label}
                label={label}
                checked={!!enabled[label]}
                onCheckedChange={(checked) => {
                  setEnabled((previous) => ({ ...previous, [label]: checked }));
                  setDirty(true);
                  setSaved(false);
                }}
              />
            ))}
            {current === "Invites" && (
              <Y.CodeBlock language="Sample invitation code" code="STUDIO-REVIEW" />
            )}
            {current === "Mobile connection" && enabled["Allow sample pairing"] && (
              <Y.CodeBlock language="Sample pairing code" code="452-801" />
            )}
          </Y.Stack>
        </Y.Card>
      </div>
    </div>
  );
}

export function Help() {
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <Y.Stack gap={16}>
      <Y.Card title="Keyboard shortcuts" density="compact">
        <Y.List label="Keyboard shortcuts" divided>
          <Y.ListRow title="Search workspace" trailing={<span className="studio-kbd">⌘K</span>} />
          <Y.ListRow title="Send message" trailing={<span className="studio-kbd">⌘↵</span>} />
        </Y.List>
      </Y.Card>
      <Y.Card title="What’s new" density="compact">
        <Y.Accordion
          label="Recent updates"
          items={[
            {
              id: "review",
              title: "Review a workflow result",
              content:
                "Open Workflows, choose Morning brief and run the sample to see its review decision.",
            },
            {
              id: "files",
              title: "Find an observation file",
              content: "Use the Files view and filter by owner or file type.",
            },
            {
              id: "thread",
              title: "Keep a follow-up in its own thread",
              content: "Open a conversation and use New thread.",
            },
          ]}
        />
      </Y.Card>
      <Y.Card title="Share feedback" density="compact">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            setDraft("");
            setSent(true);
          }}
        >
          <Y.Stack gap={12}>
            <Y.Textarea
              label="Feedback"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setSent(false);
              }}
              required
            />
            <Y.Inline>
              <Y.Button type="submit">Save sample feedback</Y.Button>
              {sent && <Y.Status tone="success">Feedback saved for this session.</Y.Status>}
            </Y.Inline>
          </Y.Stack>
        </form>
      </Y.Card>
    </Y.Stack>
  );
}
