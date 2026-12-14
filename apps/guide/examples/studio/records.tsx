import * as Y from "@openboa/yogurt";
import { useEffect, useState } from "react";
import { type AgentRecord, options, type studioFiles } from "./fixtures";

type StudioFile = (typeof studioFiles)[number];

function FileContext({
  agents,
  file,
  onOpen,
}: {
  agents: readonly AgentRecord[];
  file: StudioFile;
  onOpen: () => void;
}) {
  const owner = agents.find((agent) => agent.name === file.owner);
  return (
    <Y.Stack className="studio-panel" gap={16}>
      <Y.CausalShutter triggerKey={`${file.kind} ${file.size}`}>
        <Y.Inline justify="between" align="center">
          <Y.Text variant="help">{file.kind}</Y.Text>
          <Y.Text variant="meta" mono>
            {file.size}
          </Y.Text>
        </Y.Inline>
      </Y.CausalShutter>
      <Y.CausalShutter triggerKey={file.id}>
        <Y.Stack gap={12}>
          <Y.Heading level={3} className="studio-heading">
            {file.name}
          </Y.Heading>
          <Y.Text as="p" className="studio-file-excerpt" mono={file.kind !== "Document"}>
            {file.detail}
          </Y.Text>
        </Y.Stack>
      </Y.CausalShutter>
      <Y.Inline justify="between" align="center">
        <Y.Inline gap={6} align="center">
          {owner && <Y.AgentAvatar agent={owner.art} color={owner.color} size={24} label="" />}
          <Y.CausalShutter triggerKey={file.owner}>
            <Y.Text>{file.owner}</Y.Text>
          </Y.CausalShutter>
        </Y.Inline>
        <Y.Button emphasis="soft" onClick={onOpen}>
          Open file <Y.Icon name="arrow" size={14} />
        </Y.Button>
      </Y.Inline>
    </Y.Stack>
  );
}

function RemovalContext({
  selection,
  onRemove,
}: {
  selection: StudioFile[];
  onRemove: () => void;
}) {
  return (
    <Y.Stack className="studio-panel" gap={12}>
      <Y.CausalShutter triggerKey={selection.length}>
        <Y.Heading level={3} className="studio-heading">
          {selection.length} selected
        </Y.Heading>
      </Y.CausalShutter>
      {selection.map((item) => (
        <Y.Text key={item.id}>{item.name}</Y.Text>
      ))}
      {selection.length > 0 ? (
        <Y.Button emphasis="soft" tone="danger" onClick={onRemove}>
          Remove from sample
        </Y.Button>
      ) : (
        <Y.Text variant="help">Select files to remove from this sample.</Y.Text>
      )}
    </Y.Stack>
  );
}

export function Library({
  agents,
  files,
  target,
  onRemove,
}: {
  agents: readonly AgentRecord[];
  files: typeof studioFiles;
  target?: { id: string };
  onRemove: (ids: string[]) => void;
}) {
  const [kind, setKind] = useState("All files");
  const [layout, setLayout] = useState("List");
  const [owner, setOwner] = useState("All agents");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [preview, setPreview] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [folders, setFolders] = useState<string[]>([]);
  const [folder, setFolder] = useState(false);
  useEffect(() => {
    if (target) {
      setSelected(target.id);
      setPreview(true);
    }
  }, [target]);
  const file = files.find((item) => item.id === selected);
  const matches = files.filter(
    (item) =>
      (kind === "All files" || item.kind === kind) &&
      (owner === "All agents" || item.owner === owner) &&
      item.name.toLowerCase().includes(query.toLowerCase()),
  );
  const visibleSelection = matches.filter((item) => checked.includes(item.id));
  const focus = matches.find((item) => item.id === selected) ?? matches[0];
  function inspect(id: string) {
    setSelected(id);
    setPreview(true);
  }
  return (
    <div className="studio-split-pane">
      <Y.Stack gap={12}>
        <Y.Inline className="studio-split" align="center">
          <Y.Inline align="center">
            <Y.SearchField
              label="Find files"
              placeholder="Find files"
              hiddenLabel
              value={query}
              onValueChange={setQuery}
            />
            <Y.Select
              label="Owner"
              hiddenLabel
              value={owner}
              options={options(
                ...new Set([
                  "All agents",
                  ...files.map((item) => item.owner),
                  ...agents.map((person) => person.name),
                ]),
              )}
              onValueChange={setOwner}
            />
          </Y.Inline>
          <Y.ButtonGroup label="File actions">
            <Y.Button emphasis="quiet" onClick={() => setFolder(true)}>
              <Y.Icon name="plus" size={14} /> New folder
            </Y.Button>
            <Y.Button
              emphasis="soft"
              aria-pressed={selecting}
              onClick={() => {
                setSelecting(!selecting);
                setChecked([]);
              }}
            >
              {selecting ? "Done selecting" : "Select files"}
            </Y.Button>
          </Y.ButtonGroup>
        </Y.Inline>
        <Y.Inline className="studio-split" align="center">
          <Y.SegmentedControl
            label="File type"
            value={kind}
            options={options("All files", "Document", "Spreadsheet", "Code")}
            onValueChange={setKind}
          />
          <Y.SegmentedControl
            label="File layout"
            value={layout}
            options={options("List", "Grid")}
            onValueChange={setLayout}
          />
        </Y.Inline>
        {folders.map((name) => (
          <Y.Inline key={name} align="center">
            <Y.Icon name="folder" />
            <Y.Text>{name}</Y.Text>
            <Y.Text variant="help">Empty</Y.Text>
          </Y.Inline>
        ))}
        <Y.CausalShutter mode="dither" triggerKey={`${layout} ${selecting}`}>
          {matches.length ? (
            <Y.List
              label="Files"
              layout={layout === "Grid" ? "grid" : "stack"}
              minWidth={226}
              className="studio-file-list"
            >
              {matches.map((item) =>
                selecting ? (
                  <li key={item.id}>
                    <Y.Checkbox
                      label={`Select ${item.name}`}
                      checked={checked.includes(item.id)}
                      onCheckedChange={(value) =>
                        setChecked((previous) =>
                          value ? [...previous, item.id] : previous.filter((id) => id !== item.id),
                        )
                      }
                    />
                  </li>
                ) : (
                  <Y.ListRow
                    key={item.id}
                    title={item.name}
                    description={`${item.owner} · ${item.kind}`}
                    leading={
                      <Y.Icon
                        name={
                          item.kind === "Code"
                            ? "file-code"
                            : item.kind === "Spreadsheet"
                              ? "ledger"
                              : "file"
                        }
                      />
                    }
                    trailing={
                      <Y.Text variant="meta" mono>
                        {item.size}
                      </Y.Text>
                    }
                    current={focus?.id === item.id}
                    onActivate={() => inspect(item.id)}
                  />
                ),
              )}
            </Y.List>
          ) : (
            <Y.EmptyResult
              query={query || (kind === "All files" ? owner : kind)}
              onClear={() => {
                setKind("All files");
                setOwner("All agents");
                setQuery("");
              }}
            />
          )}
        </Y.CausalShutter>
      </Y.Stack>
      <Y.CausalShutter mode="dither" triggerKey={Number(selecting)}>
        {selecting ? (
          <RemovalContext
            selection={visibleSelection}
            onRemove={() => {
              onRemove(visibleSelection.map((item) => item.id));
              setChecked([]);
              setSelecting(false);
            }}
          />
        ) : (
          focus && <FileContext agents={agents} file={focus} onOpen={() => inspect(focus.id)} />
        )}
      </Y.CausalShutter>
      <Y.Dialog
        title={file?.name ?? "File preview"}
        open={preview && !!file}
        onOpenChange={setPreview}
      >
        {file && (
          <Y.Stack gap={12}>
            <Y.Text variant="help">
              {file.kind} · {file.owner} · {file.size}
            </Y.Text>
            <Y.CodeBlock
              language={file.kind === "Spreadsheet" ? "CSV" : file.kind}
              code={file.detail}
            />
          </Y.Stack>
        )}
      </Y.Dialog>
      <Y.Dialog title="New folder" open={folder} onOpenChange={setFolder}>
        {folder && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
              if (name) {
                setFolders((previous) => [...new Set([...previous, name])]);
                setFolder(false);
              }
            }}
          >
            <Y.Stack gap={12}>
              <Y.TextField label="Folder name" name="name" required />
              <Y.Button type="submit">Create folder</Y.Button>
            </Y.Stack>
          </form>
        )}
      </Y.Dialog>
    </div>
  );
}

const initialCustomers = [
  { id: "fieldwork", name: "Fieldwork Studio", email: "team@example.test", status: "Active" },
  { id: "northwind", name: "Northwind Research", email: "ops@northwind.test", status: "Active" },
  { id: "harbor", name: "Harbor Desk", email: "review@harbor.test", status: "Trial" },
  { id: "meridian", name: "Meridian Archive", email: "desk@meridian.test", status: "Active" },
];

type Customer = (typeof initialCustomers)[number];

function CustomerList({
  matching,
  current,
  showEmail,
  onSelect,
}: {
  matching: Customer[];
  current?: Customer;
  showEmail: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <Y.DataTable
      className="studio-customer-table"
      caption="Customer register"
      columns={[
        {
          id: "name",
          label: "Customer",
          kind: "identity",
          sortValue: (row) => matching.find((item) => item.id === row.id)?.name,
        },
        ...(showEmail ? [{ id: "email", label: "Email", kind: "text" as const }] : []),
        { id: "status", label: "Status", kind: "role", align: "end" },
      ]}
      rows={matching.map((item) => ({
        id: item.id,
        cells: {
          name: (
            <Y.Button
              emphasis="quiet"
              size="compact"
              aria-pressed={item.id === current?.id}
              onClick={() => onSelect(item.id)}
            >
              {item.name}
            </Y.Button>
          ),
          email: item.email,
          status: (
            <Y.Status tone={item.status === "Trial" ? "neutral" : "success"}>
              {item.status}
            </Y.Status>
          ),
        },
      }))}
    />
  );
}

function Invoice({ paid, onPay }: { paid: boolean; onPay: () => void }) {
  return (
    <Y.Stack gap={10}>
      <Y.Inline align="center" justify="between">
        <Y.Text variant="label">November invoice</Y.Text>
        <Y.Text mono tabular>
          $240.00
        </Y.Text>
      </Y.Inline>
      <Y.Inline align="center" justify="between">
        <Y.CausalShutter mode="dither" triggerKey={Number(paid)}>
          {paid ? (
            <Y.Status tone="success">Marked paid in this sample.</Y.Status>
          ) : (
            <Y.Text variant="help">Due Nov 28</Y.Text>
          )}
        </Y.CausalShutter>
        {!paid && (
          <Y.Button emphasis="soft" onClick={onPay}>
            Mark paid
          </Y.Button>
        )}
      </Y.Inline>
    </Y.Stack>
  );
}

function NewCustomerDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (name: string, email: string) => void;
}) {
  return (
    <Y.Dialog title="New customer" open={open} onOpenChange={onOpenChange}>
      {open && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            const name = String(fields.get("name") ?? "").trim();
            if (name) {
              onAdd(name, String(fields.get("email") ?? ""));
              onOpenChange(false);
            }
          }}
        >
          <Y.Stack gap={12}>
            <Y.TextField label="Customer name" name="name" required />
            <Y.TextField label="Email" name="email" type="email" required />
            <Y.Button type="submit">Save customer</Y.Button>
          </Y.Stack>
        </form>
      )}
    </Y.Dialog>
  );
}

export function Customers() {
  const [tab, setTab] = useState("Customers");
  const [customers, setCustomers] = useState(initialCustomers);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("fieldwork");
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const [showEmail, setShowEmail] = useState(true);
  const [payment, setPayment] = useState(false);
  const term = query.trim().toLowerCase();
  const matching = customers.filter(
    (item) => item.name.toLowerCase().includes(term) || item.email.toLowerCase().includes(term),
  );
  const current = selected
    ? (matching.find((item) => item.id === selected) ?? matching[0])
    : undefined;
  const invoice = <Invoice paid={payment} onPay={() => setPayment(true)} />;
  function add(name: string, email: string) {
    const id = crypto.randomUUID();
    setCustomers((items) => [...items, { id, name, email, status: "Active" }]);
    setSelected(id);
    setQuery("");
    setTab("Customers");
  }
  return (
    <Y.Stack gap={16}>
      <Y.Inline justify="between" align="center">
        <Y.SegmentedControl
          label="Customer register views"
          options={options("Customers", "Payments", "Suggestions", "Connectors")}
          value={tab}
          onValueChange={setTab}
        />
        <Y.Button emphasis="soft" onClick={() => setOpen(true)}>
          <Y.Icon name="plus" size={14} /> New customer
        </Y.Button>
      </Y.Inline>
      <Y.CausalShutter mode="dither" triggerKey={[tab, dismissed].join(" ")}>
        {tab === "Customers" && (
          <div className="studio-split-pane">
            <Y.Stack gap={12}>
              <Y.Inline className="studio-split" align="center">
                <Y.SearchField
                  label="Filter customers"
                  hiddenLabel
                  placeholder="Name or email"
                  value={query}
                  onValueChange={setQuery}
                />
                <Y.ButtonGroup label="Customer actions">
                  <Y.Button
                    emphasis="quiet"
                    aria-pressed={showEmail}
                    onClick={() => setShowEmail(!showEmail)}
                  >
                    <Y.Icon name={showEmail ? "minus" : "plus"} size={14} /> Email column
                  </Y.Button>
                </Y.ButtonGroup>
              </Y.Inline>
              {matching.length ? (
                <CustomerList
                  matching={matching}
                  current={current}
                  showEmail={showEmail}
                  onSelect={setSelected}
                />
              ) : (
                <Y.EmptyResult query={query} onClear={() => setQuery("")} />
              )}
            </Y.Stack>
            {current && (
              <Y.Stack className="studio-panel" gap={16}>
                <Y.Inline justify="between" align="center">
                  <Y.Status tone={current.status === "Trial" ? "neutral" : "success"}>
                    {current.status}
                  </Y.Status>
                  <Y.IconButton
                    icon="close"
                    label="Close customer details"
                    size="compact"
                    onClick={() => setSelected("")}
                  />
                </Y.Inline>
                <Y.CausalShutter triggerKey={current.id}>
                  <Y.Stack gap={8}>
                    <Y.Heading level={3} className="studio-heading">
                      {current.name}
                    </Y.Heading>
                    <Y.Inline align="center" justify="between">
                      <Y.Text>{current.email}</Y.Text>
                      <Y.CopyButton presentation="quiet" label="Copy email" value={current.email} />
                    </Y.Inline>
                  </Y.Stack>
                </Y.CausalShutter>
                {current.id === "fieldwork" && invoice}
              </Y.Stack>
            )}
          </div>
        )}
        {tab === "Payments" && (
          <Y.Stack className="studio-panel studio-customer-action" gap={16}>
            <Y.Heading level={3} className="studio-heading">
              Fieldwork Studio
            </Y.Heading>
            {invoice}
          </Y.Stack>
        )}
        {tab === "Suggestions" &&
          (suggestions && !dismissed ? (
            <Y.Stack className="studio-panel studio-customer-action" gap={12}>
              <Y.Text variant="help">Listed in the release notes</Y.Text>
              <Y.Heading level={3} className="studio-heading">
                Field Notes Co.
              </Y.Heading>
              <Y.Text>studio@example.test</Y.Text>
              <Y.ButtonGroup label="Suggestion actions" justify="end">
                <Y.Button emphasis="quiet" onClick={() => setDismissed(true)}>
                  Dismiss
                </Y.Button>
                <Y.Button
                  onClick={() => {
                    setDismissed(true);
                    add("Field Notes Co.", "studio@example.test");
                  }}
                >
                  Add customer
                </Y.Button>
              </Y.ButtonGroup>
            </Y.Stack>
          ) : (
            <Y.EmptyResult
              empty={suggestions ? "No suggestions." : "Suggestions are off in Connectors."}
            />
          ))}
        {tab === "Connectors" && (
          <Y.Switch
            label="Include sample suggestions from release notes"
            checked={suggestions}
            onCheckedChange={setSuggestions}
          />
        )}
      </Y.CausalShutter>
      <NewCustomerDialog open={open} onOpenChange={setOpen} onAdd={add} />
    </Y.Stack>
  );
}
