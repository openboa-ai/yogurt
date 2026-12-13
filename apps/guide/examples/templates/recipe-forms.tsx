import * as Y from "@openboa/yogurt";
import { useState } from "react";
import type { Recipe } from "./recipes";

const options = (...labels: string[]) => labels.map((label) => ({ id: label, label }));

const forms = {
  feedback: {
    fields: ["Your feedback"],
    notes: "Your feedback",
    action: "Send feedback",
    success: "Feedback prepared.",
  },
  issue: {
    fields: ["Summary", "Steps to reproduce"],
    notes: "Steps to reproduce",
    choice: { label: "Severity", values: ["Minor", "Blocking"] },
    action: "Submit report",
    success: "Problem report prepared.",
  },
  shipping: {
    fields: ["Recipient", "Street address", "Postal code"],
    action: "Save address",
    success: "Address saved in this preview.",
  },
  invite: {
    fields: ["Work email"],
    choice: { label: "Access", values: ["Member", "Viewer"] },
    action: "Send invitation",
    success: "Invitation prepared.",
  },
  environment: {
    fields: ["Variable name", "Value"],
    choice: { label: "Environment", values: ["Preview", "Development"] },
    action: "Save variable",
    success: "Variable saved in this preview.",
  },
  controls: {
    fields: ["View name"],
    choice: { label: "Visibility", values: ["Private", "Workspace"] },
    action: "Create view",
    success: "View created in this preview.",
  },
} satisfies Record<
  string,
  {
    fields: string[];
    notes?: string;
    choice?: { label: string; values: string[] };
    action: string;
    success: string;
  }
>;

export function SampleForm({ id }: { id: keyof typeof forms }) {
  const [saved, setSaved] = useState(false);
  const form = forms[id];
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(true);
      }}
      onChange={() => setSaved(false)}
    >
      <Y.Stack gap={16}>
        {form.fields.map((label) =>
          "notes" in form && label === form.notes ? (
            <Y.Textarea key={label} label={label} required />
          ) : (
            <Y.TextField
              key={label}
              label={label}
              type={label === "Work email" ? "email" : "text"}
              required
            />
          ),
        )}
        {"choice" in form && (
          <Y.Select
            label={form.choice.label}
            options={options(...form.choice.values)}
            defaultValue={form.choice.values[0]}
            onValueChange={() => setSaved(false)}
          />
        )}
        <Y.Inline>
          <Y.Button type="submit">{form.action}</Y.Button>
          {saved && <Y.Status tone="success">{form.success}</Y.Status>}
        </Y.Inline>
      </Y.Stack>
    </form>
  );
}

function TransferRecipe({ id }: { id: "payout" | "transfer" }) {
  const [value, setValue] = useState("50");
  const [destination, setDestination] = useState("Operating account");
  const [saved, setSaved] = useState(false);
  const isPayout = id === "payout";
  const amount = Number(value);
  const valid = amount >= 5 && amount <= 1000 && amount % 5 === 0;
  return (
    <Y.Stack gap={16}>
      <Y.TextField
        label={isPayout ? "Minimum payout (USD)" : "Transfer amount (USD)"}
        type="number"
        min={5}
        max={1000}
        step={5}
        value={value}
        help="Enter $5 to $1,000 in steps of $5."
        onChange={(event) => {
          setValue(event.target.value);
          setSaved(false);
        }}
      />
      {!isPayout && (
        <Y.Select
          label="Destination"
          options={options("Operating account", "Reserve account")}
          value={destination}
          onValueChange={(next) => {
            setDestination(next);
            setSaved(false);
          }}
        />
      )}
      <Y.Inline>
        <Y.Button disabled={!valid || saved} onClick={() => setSaved(true)}>
          {isPayout ? "Save threshold" : "Preview transfer"}
        </Y.Button>
        {saved && (
          <Y.Status tone="success">
            {isPayout
              ? `Preview threshold · ${amount}`
              : `Transfer draft · ${amount} to ${destination}`}
          </Y.Status>
        )}
      </Y.Inline>
    </Y.Stack>
  );
}

function AccessCodeRecipe() {
  const [selected, setSelected] = useState("");
  const verified = selected === "123456";
  return (
    <Y.Stack gap={12}>
      <Y.InputOTP
        label="Verification code"
        help="Use sample code 123456."
        value={selected}
        onValueChange={setSelected}
        verified={verified}
        error={selected.length === 6 && !verified ? "That code does not match." : undefined}
      />
      {verified && <Y.Status tone="success">Sample access verified.</Y.Status>}
    </Y.Stack>
  );
}

function AppointmentRecipe() {
  const [selected, setSelected] = useState("");
  const [date, setDate] = useState("2026-11-21");
  const [saved, setSaved] = useState(false);
  return (
    <Y.Stack gap={16}>
      <Y.Calendar
        label="Appointment date"
        value={date}
        onValueChange={(next) => {
          setDate(next);
          setSaved(false);
        }}
      />
      <Y.Select
        label="Available time"
        placeholder="Choose a time"
        options={options("09:30", "11:00", "14:30")}
        value={selected}
        onValueChange={(next) => {
          setSelected(next);
          setSaved(false);
        }}
      />
      <Y.Inline>
        <Y.Button disabled={!selected || saved} onClick={() => setSaved(true)}>
          Preview appointment
        </Y.Button>
        {saved && (
          <Y.Status tone="success">
            Draft appointment · {date} at {selected}
          </Y.Status>
        )}
      </Y.Inline>
    </Y.Stack>
  );
}

function isSampleFormId(id: string): id is keyof typeof forms {
  return Object.hasOwn(forms, id);
}

export function FormRecipe({ recipe }: { recipe: Recipe }) {
  const { id } = recipe;
  const [selected, setSelected] = useState("");
  const [value, setValue] = useState(50);
  const [files, setFiles] = useState<File[]>([]);
  if (isSampleFormId(id)) return <SampleForm id={id} />;

  switch (id) {
    case "preferences":
      return (
        <Y.Stack gap={16}>
          <Y.Select
            label="Appearance"
            options={options("System", "Light", "Dark")}
            defaultValue="System"
          />
          <Y.Select
            label="Density"
            options={options("Compact", "Regular", "Spacious")}
            defaultValue="Regular"
          />
          <Y.Switch label="Show workspace hints" defaultChecked />
        </Y.Stack>
      );
    case "notifications":
      return (
        <Y.Stack gap={16}>
          <Y.Switch label="Direct mentions" defaultChecked />
          <Y.Switch label="New workspace releases" />
          <Y.Switch label="Weekly digest" defaultChecked />
        </Y.Stack>
      );
    case "appointment":
      return <AppointmentRecipe />;
    case "upload-file":
      return (
        <Y.Stack gap={12}>
          <Y.FileDrop label="Choose a file" onFiles={setFiles} />
          {files.map((file) => (
            <Y.Text key={file.name} variant="help" role="status">
              {file.name} · Selected locally
            </Y.Text>
          ))}
        </Y.Stack>
      );
    case "shade":
      return <Y.Slider label="Shade position" value={value} onValueChange={setValue} unit="%" />;
    case "payout":
    case "transfer":
      return <TransferRecipe id={id} />;
    case "receiving":
      return (
        <Y.RadioGroup
          label="Receiving account"
          options={options("Operating account", "Reserve account")}
          value={selected || "Operating account"}
          onValueChange={setSelected}
        />
      );
    case "access":
      return <AccessCodeRecipe />;
    default:
      return null;
  }
}
