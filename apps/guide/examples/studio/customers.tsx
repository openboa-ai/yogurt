import * as Y from "@openboa/yogurt";
import { useState } from "react";
import { options } from "./fixtures";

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
    <Y.Stack>
      <Y.Inline justify="between">
        <Y.Text variant="label">November invoice</Y.Text>
        <Y.Text mono tabular>
          $240.00
        </Y.Text>
      </Y.Inline>
      <Y.Inline justify="between">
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
          <Y.Stack gap={8}>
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
    <Y.Stack gap={12}>
      <Y.Inline justify="between">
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
            <Y.Stack gap={8}>
              <Y.Inline className="studio-split">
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
              <Y.Stack className="studio-panel" gap={12}>
                <Y.Inline justify="between">
                  <Y.Status tone={current.status === "Trial" ? "neutral" : "success"}>
                    {current.status}
                  </Y.Status>
                  <Y.IconButton
                    icon="close"
                    label="Close customer details"
                    onClick={() => setSelected("")}
                  />
                </Y.Inline>
                <Y.CausalShutter triggerKey={current.id}>
                  <Y.Stack>
                    <Y.Heading level={3} className="studio-heading">
                      {current.name}
                    </Y.Heading>
                    <Y.Inline justify="between">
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
          <Y.Stack className="studio-panel studio-customer-action" gap={12}>
            <Y.Heading level={3} className="studio-heading">
              Fieldwork Studio
            </Y.Heading>
            {invoice}
          </Y.Stack>
        )}
        {tab === "Suggestions" &&
          (suggestions && !dismissed ? (
            <Y.Stack className="studio-panel studio-customer-action" gap={8}>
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
