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
    <Y.Stack gap={8} className="studio-panel">
      <Y.Heading level={4}>Workspace access</Y.Heading>
      <Y.CausalShutter triggerKey={items.map((item) => item.id).join(" ")}>
        <Y.Stack aria-live="polite" aria-atomic="true">
          {items.map((item) => (
            <Y.Inline key={item.id} wrap={false}>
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
    <Y.Stack gap={12}>
      <Y.Inline className="studio-split">
        <Y.Heading className="studio-heading" level={3}>
          {providers ? "Model access" : "Workspace extensions"}
        </Y.Heading>
        <Y.Button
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
        <Y.Stack gap={8}>
          <Y.Inline className="studio-split">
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
            <Y.SearchField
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
                        <Y.Button emphasis="soft" onClick={() => setSelected(item)}>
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
          <Y.Stack gap={8}>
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
            <Y.Stack gap={8}>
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
