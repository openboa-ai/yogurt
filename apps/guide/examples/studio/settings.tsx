import * as Y from "@openboa/yogurt";
import { useState } from "react";
import { options } from "./fixtures";

const settings = [
  { label: "Preferences", values: ["General", "Appearance", "Notifications", "Voice"] },
  { label: "Account", values: ["Profile", "Billing", "Invites", "Mobile connection"] },
  {
    label: "Device",
    values: ["App behavior", "Live activity", "Computer use", "Updates"],
  },
  { label: "Workspace", values: ["Workspace access"] },
];

const sections = settings.flatMap((group) => group.values);
const primarySections = sections.slice(0, 2);
const otherSections = sections.slice(2);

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
        <Y.Stack className="studio-settings-groups" gap={12}>
          {settings.map((group) => (
            <Y.Stack key={group.label} gap={4}>
              <Y.Text variant="meta">{group.label}</Y.Text>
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
        </Y.Stack>
        <Y.Inline className="studio-settings-quick" gap={4}>
          {primarySections.map((title) => (
            <Y.Button
              key={title}
              emphasis={title === current ? "soft" : "quiet"}
              aria-current={title === current ? "page" : undefined}
              onClick={() => selectSection(title)}
            >
              {title}
            </Y.Button>
          ))}
          <Y.ActionMenu
            label="Other preferences"
            triggerText="More"
            triggerEmphasis="quiet"
            align="end"
            items={otherSections.map((title) => ({
              id: title,
              label: title,
              checked: title === current,
            }))}
            onSelect={selectSection}
          />
        </Y.Inline>
      </nav>
      <Y.Stack gap={8} className="studio-settings-body">
        <Y.CausalShutter triggerKey={current}>
          <Y.Heading variant="value" level={3}>
            {current}
          </Y.Heading>
        </Y.CausalShutter>
        <Y.Card
          action={
            <Y.Inline justify="between">
              <Y.CausalShutter triggerKey={feedback}>
                <Y.Text variant="help" aria-live="polite" aria-atomic="true">
                  {feedback}
                </Y.Text>
              </Y.CausalShutter>
              <Y.ButtonGroup label="Preference actions" justify="end">
                <Y.Button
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
            <Y.Stack gap={8}>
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
          <Y.Stack className="studio-detail">
            <Y.Heading level={4}>Changes in this session</Y.Heading>
            {changed.map((change) => (
              <Y.Inline key={change.key} justify="between">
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
