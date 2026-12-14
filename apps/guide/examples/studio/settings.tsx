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

function extensionActionLabel(isEnabled: boolean, providers: boolean, tab: string): string {
  if (isEnabled) return "Manage";
  return tab === "Tools" || providers ? "Configure" : "Add";
}

function AccessSummary({ items }: { items: CatalogItem[] }) {
  return (
    <Y.Stack gap={12} className="studio-panel">
      <Y.Heading level={4}>Workspace access</Y.Heading>
      <Y.CausalShutter triggerKey={items.map((item) => item.id).join(" ")}>
        <Y.Stack gap={8} aria-live="polite" aria-atomic="true">
          {items.map((item) => (
            <Y.Inline key={item.id} gap={6} align="center" wrap={false}>
              <Y.KineticGlyph variant="plus" size={12} />
              <Y.Text>{item.title}</Y.Text>
            </Y.Inline>
          ))}
          {!items.length && <Y.Text>No connections enabled.</Y.Text>}
        </Y.Stack>
      </Y.CausalShutter>
      <Y.Text variant="help">Sample session only. No services are contacted.</Y.Text>
    </Y.Stack>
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
  const [error, setError] = useState("");
  const isConnected = selected ? enabled.includes(selected.id) : false;
  const matching = items.filter(
    (item) =>
      item.category === tab && item.title.toLowerCase().includes(filter.trim().toLowerCase()),
  );
  const find = providers ? "Find a provider" : "Find extensions";
  return (
    <Y.Stack gap={16}>
      <Y.Inline align="center" className="studio-split">
        <Y.Heading className="studio-heading" level={3}>
          {providers ? "Model access" : "Workspace extensions"}
        </Y.Heading>
        <Y.Button
          size="compact"
          emphasis="soft"
          onClick={() => {
            setError("");
            setAdding(true);
          }}
        >
          <Y.KineticGlyph variant="plus" size={12} />
          {extensionCreateLabel(providers, tab)}
        </Y.Button>
      </Y.Inline>
      <div className="studio-split-pane">
        <Y.Stack gap={12}>
          <Y.Inline align="center" className="studio-split">
            {!providers && (
              <Y.SegmentedControl
                label="Catalog type"
                size="compact"
                options={options("Tools", "Agents", "Skills")}
                value={tab}
                onValueChange={(id) => {
                  setTab(id);
                  setFilter("");
                }}
              />
            )}
            <Y.SearchField
              size="compact"
              hiddenLabel
              label={find}
              placeholder={find}
              value={filter}
              onValueChange={setFilter}
            />
          </Y.Inline>
          <Y.CausalShutter mode="dither" triggerKey={tab}>
            {matching.length ? (
              <Y.List label={tab} className="studio-connections">
                {matching.map((item) => {
                  const connected = enabled.includes(item.id);
                  return (
                    <Y.ListRow
                      key={item.id}
                      title={item.title}
                      description={item.detail}
                      inlineMeta={
                        <Y.Status tone={connected ? "success" : "neutral"}>
                          {connected ? "Enabled" : "Available"}
                        </Y.Status>
                      }
                      actions={
                        <Y.Button emphasis="soft" size="compact" onClick={() => setSelected(item)}>
                          {extensionActionLabel(connected, providers, tab)}
                        </Y.Button>
                      }
                    />
                  );
                })}
              </Y.List>
            ) : (
              <Y.EmptyResult query={filter} onClear={() => setFilter("")} />
            )}
          </Y.CausalShutter>
        </Y.Stack>
        <AccessSummary items={items.filter((item) => enabled.includes(item.id))} />
      </div>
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
            <Y.Text variant="help">
              {isConnected
                ? "Disable access for this sample workspace?"
                : "Enable access for this sample workspace?"}
            </Y.Text>
            <Y.ButtonGroup label="Connection actions">
              <Y.Button emphasis="quiet" onClick={() => setSelected(null)}>
                Cancel
              </Y.Button>
              <Y.Button
                size="compact"
                tone="neutral"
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
        onOpenChange={(open) => {
          setAdding(open);
          if (!open) setError("");
        }}
      >
        {adding && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const title = String(data.get("name") ?? "").trim();
              if (!title) {
                setError("Enter a name.");
                return;
              }
              if (
                items.some(
                  (item) =>
                    item.category === tab && item.title.toLowerCase() === title.toLowerCase(),
                )
              ) {
                setError("That name is already in this group.");
                return;
              }
              setItems((previous) => [
                ...previous,
                {
                  id: crypto.randomUUID(),
                  title,
                  detail: String(data.get("detail") ?? "").trim(),
                  category: tab,
                },
              ]);
              setAdding(false);
              setFilter("");
            }}
          >
            <Y.Stack gap={12}>
              <Y.TextField
                label="Name"
                name="name"
                required
                error={error || undefined}
                onChange={() => setError("")}
              />
              <Y.Textarea label="Description" name="detail" />
              <Y.Button type="submit">Add to sample</Y.Button>
            </Y.Stack>
          </form>
        )}
      </Y.Dialog>
    </Y.Stack>
  );
}

const settings = [
  { label: "Preferences", values: ["General", "Appearance", "Notifications", "Voice"] },
  { label: "Account", values: ["Profile", "Billing", "Invites", "Mobile connection"] },
  {
    label: "Device",
    values: ["App behavior", "Live activity", "Computer use", "Updates"],
  },
  { label: "Workspace", values: ["Workspace access"] },
];

const fields: Record<
  string,
  { choices?: Record<string, string[]>; toggles?: string[]; detail?: string }
> = {
  General: {
    detail: "Choose how to review work in this sample session.",
    choices: {
      "Sort work": ["Recent activity", "Needs review", "Manual"],
    },
    toggles: ["Show agent steps"],
  },
  Appearance: {
    detail: "Preview the workspace. Discard restores the saved scheme.",
    choices: { "Color scheme": ["System", "Light", "Dark"] },
  },
  Notifications: { toggles: ["Task review requests", "Source updates", "Workflow completion"] },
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

type Preferences = { values: Record<string, string>; toggles: Record<string, boolean> };
const defaults: Preferences = { values: { "Display name": "Mina Park" }, toggles: {} };
for (const section of Object.values(fields)) {
  for (const [label, choices] of Object.entries(section.choices ?? {})) {
    if (choices[0]) defaults.values[label] = choices[0];
  }
  for (const label of section.toggles ?? []) defaults.toggles[label] = false;
}

function differences(before: Preferences, after: Preferences) {
  const changed = Object.entries(after.values)
    .filter(([key, value]) => before.values[key] !== value)
    .map(([key, value]) => ({ key, from: before.values[key], to: value.trim() || "Empty" }));
  for (const [key, value] of Object.entries(after.toggles)) {
    if (before.toggles[key] !== value)
      changed.push({ key, from: value ? "Off" : "On", to: value ? "On" : "Off" });
  }
  return changed;
}

function scheme(value: string | undefined) {
  return value === "Dark" ? "dark" : value === "Light" ? "light" : undefined;
}

export function Settings({
  displayName,
  onDisplayNameChange,
  onAppearance,
}: {
  displayName: string;
  onDisplayNameChange: (name: string) => void;
  onAppearance: (value: "light" | "dark" | undefined) => void;
}) {
  const [current, setCurrent] = useState("General");
  const [saved, setSaved] = useState(false);
  const [baseline, setBaseline] = useState<Preferences>(() => ({
    values: { ...defaults.values, "Display name": displayName },
    toggles: { ...defaults.toggles },
  }));
  const [draft, setDraft] = useState<Preferences>(() => ({
    values: { ...defaults.values, "Display name": displayName },
    toggles: { ...defaults.toggles },
  }));
  const section = fields[current];
  const changed = differences(baseline, draft);
  const dirty = changed.length > 0;
  const feedback = saved ? "Preferences saved." : dirty ? "Unsaved changes" : "Sample session";
  const nameInvalid = !draft.values["Display name"]?.trim();

  function selectSection(title: string) {
    setCurrent(title);
    setSaved(false);
  }

  function update(label: string, next: string | boolean) {
    setSaved(false);
    if (typeof next === "boolean") {
      setDraft((previous) => ({ ...previous, toggles: { ...previous.toggles, [label]: next } }));
    } else {
      setDraft((previous) => ({ ...previous, values: { ...previous.values, [label]: next } }));
      if (label === "Color scheme") onAppearance(scheme(next));
    }
  }
  return (
    <div className="studio-settings">
      <nav aria-label="Preference sections" className="studio-settings-nav">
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
                  onActivate={() => selectSection(title)}
                />
              ))}
            </Y.List>
          </Y.Stack>
        ))}
        <div className="studio-settings-more">
          <Y.ActionMenu
            label="Other preferences"
            triggerText="More"
            triggerEmphasis="quiet"
            align="end"
            items={settings
              .flatMap((group) => group.values)
              .slice(2)
              .map((title) => ({ id: title, label: title, checked: title === current }))}
            onSelect={selectSection}
          />
        </div>
      </nav>
      <Y.Stack gap={12} className="studio-settings-body">
        <Y.CausalShutter triggerKey={current}>
          <Y.Heading className="studio-heading" level={3}>
            {current}
          </Y.Heading>
        </Y.CausalShutter>
        <Y.Card
          action={
            <Y.Inline className="studio-split" align="center">
              <Y.CausalShutter triggerKey={feedback}>
                <Y.Text variant="help" aria-live="polite" aria-atomic="true">
                  {feedback}
                </Y.Text>
              </Y.CausalShutter>
              <Y.ButtonGroup label="Preference actions" justify="end">
                <Y.Button
                  size="compact"
                  emphasis="quiet"
                  disabled={!dirty}
                  onClick={() => {
                    setDraft(baseline);
                    onAppearance(scheme(baseline.values["Color scheme"]));
                    setSaved(false);
                  }}
                >
                  Discard
                </Y.Button>
                <Y.Button
                  size="compact"
                  emphasis="filled"
                  tone="neutral"
                  disabled={!dirty || nameInvalid}
                  onClick={() => {
                    const trimmedName = draft.values["Display name"]?.trim() || displayName;
                    const committed: Preferences = {
                      values: { ...draft.values, "Display name": trimmedName },
                      toggles: { ...draft.toggles },
                    };
                    setBaseline(committed);
                    setDraft(committed);
                    onDisplayNameChange(trimmedName);
                    setSaved(true);
                  }}
                >
                  Save preferences
                </Y.Button>
              </Y.ButtonGroup>
            </Y.Inline>
          }
        >
          <Y.CausalShutter mode="dither" triggerKey={current}>
            <Y.Stack gap={12}>
              {section?.detail && <Y.Text variant="help">{section.detail}</Y.Text>}
              {current === "Profile" && (
                <Y.TextField
                  label="Display name"
                  layout="responsive"
                  value={draft.values["Display name"]}
                  onChange={(event) => update("Display name", event.target.value)}
                  error={nameInvalid ? "Enter a display name." : undefined}
                />
              )}
              {Object.entries(section?.choices ?? {}).map(([label, choices]) => (
                <Y.Select
                  key={label}
                  label={label}
                  size="compact"
                  layout="responsive"
                  options={options(...choices)}
                  value={draft.values[label]}
                  onValueChange={(next) => update(label, next)}
                />
              ))}
              {(section?.toggles ?? []).map((label) => (
                <Y.Switch
                  key={label}
                  label={label}
                  checked={!!draft.toggles[label]}
                  onCheckedChange={(checked) => update(label, checked)}
                />
              ))}
              {current === "Invites" && (
                <Y.CodeBlock language="Sample invitation code" code="STUDIO-REVIEW" />
              )}
              {current === "Mobile connection" && draft.toggles["Allow sample pairing"] && (
                <Y.CodeBlock language="Sample pairing code" code="452-801" />
              )}
            </Y.Stack>
          </Y.CausalShutter>
        </Y.Card>
        {dirty && (
          <Y.Stack gap={6} className="studio-detail">
            <Y.Heading level={4}>Changes in this session</Y.Heading>
            {changed.map((change) => (
              <Y.Inline key={change.key} className="studio-split" align="center">
                <Y.Text variant="help">{change.key}</Y.Text>
                <Y.Text variant="help">
                  {change.from} → {change.to}
                </Y.Text>
              </Y.Inline>
            ))}
            {nameInvalid && current !== "Profile" && (
              <Y.FieldError>Enter a display name in Profile to save.</Y.FieldError>
            )}
          </Y.Stack>
        )}
      </Y.Stack>
    </div>
  );
}

export function Help() {
  const [draft, setDraft] = useState("");
  const [previewing, setPreviewing] = useState(false);
  return (
    <div className="studio-split-pane">
      <Y.Stack gap={20}>
        <Y.Heading level={3} className="studio-heading">
          Working in Studio
        </Y.Heading>
        <Y.Accordion
          label="Workspace guide"
          items={[
            {
              id: "evidence",
              title: "Trace a result to its source",
              content:
                "In Overview, open a log entry to see the evidence it refers to. Inspect brief shows which readings Kai could verify.",
            },
            {
              id: "review",
              title: "Review a workflow result",
              content:
                "Choose Morning brief in Workflows, then Run sample. Inspect the proposed action before approving it.",
            },
            {
              id: "files",
              title: "Find an observation file",
              content:
                "Open Files and filter by owner or file type. Select a result to preview its contents.",
            },
            {
              id: "appearance",
              title: "Restore a color scheme",
              content:
                "In Settings, open Appearance to preview a color scheme. Discard restores the saved scheme and cancels other unsaved preferences.",
            },
          ]}
        />
        <Y.Stack gap={6}>
          <Y.Heading level={4}>Keyboard shortcuts</Y.Heading>
          <Y.List label="Keyboard shortcuts">
            <Y.ListRow
              title="Search workspace"
              trailing={<kbd className="studio-kbd">⌘ K / Ctrl K</kbd>}
            />
            <Y.ListRow title="Close a dialog" trailing={<kbd className="studio-kbd">Esc</kbd>} />
          </Y.List>
        </Y.Stack>
      </Y.Stack>
      <form
        className="studio-panel"
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.trim()) setPreviewing(true);
        }}
      >
        <Y.Stack gap={12}>
          <Y.Heading level={3}>Feedback preview</Y.Heading>
          <Y.Text variant="help">Private to this sample session.</Y.Text>
          <Y.CausalShutter mode="dither" triggerKey={Number(previewing)}>
            {previewing ? (
              <Y.Stack gap={12}>
                <Y.Text className="studio-feedback-copy" as="p">
                  {draft.trim()}
                </Y.Text>
                <Y.Text variant="help" role="status">
                  Preview only. Nothing was sent.
                </Y.Text>
                <Y.Inline>
                  <Y.Button
                    type="button"
                    size="compact"
                    emphasis="soft"
                    onClick={() => setPreviewing(false)}
                  >
                    Edit feedback
                  </Y.Button>
                </Y.Inline>
              </Y.Stack>
            ) : (
              <Y.Stack gap={12}>
                <Y.Textarea
                  label="Feedback"
                  hiddenLabel
                  placeholder="What would you change?"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  required
                />
                <Y.Inline>
                  <Y.Button type="submit" size="compact" disabled={!draft.trim()}>
                    Preview feedback
                  </Y.Button>
                </Y.Inline>
              </Y.Stack>
            )}
          </Y.CausalShutter>
        </Y.Stack>
      </form>
    </div>
  );
}
