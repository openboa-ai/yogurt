import * as Y from "@openboa/yogurt";
import { useRef, useState } from "react";
import samples from "../../../catalog/specimens/components.json";
import {
  ButtonGroupExample,
  ButtonVariants,
  DraftEditExample,
  IconButtonExample,
} from "./action-examples";
import { projects, records, SampleStatus, SavedViewsList } from "./example-data";
import { MatrixRow, SpecimenMatrix } from "./specimen-matrix";

function TextFieldExample({ id, variation }: { id: string; variation: boolean }) {
  const [value, setValue] = useState(samples.dialog.value);
  const [note, setNote] = useState("");
  const field = useRef<HTMLInputElement>(null);

  if (id === "text-field" && variation) {
    return (
      <Y.Stack gap={8}>
        <Y.TextField label="View name" placeholder="Name your view" />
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
      <Y.Stack gap={8}>
        <Y.SearchField
          label="Find views"
          value={query}
          onValueChange={setQuery}
          placeholder="Find a view"
        />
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
      <Y.Stack gap={8}>
        <Y.Select label="Destination" options={projects} value={choice} onValueChange={setChoice} />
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
      <Y.Stack>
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
      <Y.Stack>
        {dates}
        <Y.Switch label="Inset presentation" presentation="inset" defaultChecked />
      </Y.Stack>
    );
  }
  return (
    <Y.Stack>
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

export function InputControlExample({ id, variation }: { id: string; variation: boolean }) {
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
      return variation ? <ButtonVariants /> : <DraftEditExample />;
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
