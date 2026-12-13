import {
  type Appearance,
  Button,
  ButtonGroup,
  Card,
  CausalShutter,
  Chart,
  CodeBlock,
  Heading,
  Inline,
  type Material,
  RecordFacts,
  SegmentedControl,
  Select,
  Stack,
  Status,
  Switch,
  Text,
  WorkEvent,
  Yogurt,
} from "@openboa/yogurt";
import { useState } from "react";

const source = { source: "Sample release register", asOf: "2026-11-21T12:00:00Z" };
const choices = (entries: string[]) =>
  entries.map((label) => ({ id: label.toLowerCase().replaceAll(" ", "-"), label }));

const composeTaskOptions = [
  { id: "review", label: "Review" },
  { id: "settings", label: "Settings" },
  { id: "register", label: "Register" },
] as const;
const composeAppearanceOptions = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
] as const;
const composeMaterialOptions = [
  { id: "neutral", label: "Neutral" },
  { id: "paper", label: "Paper" },
  { id: "mist", label: "Mist" },
] as const;
const composeDensityOptions = [
  { id: "compact", label: "Compact" },
  { id: "regular", label: "Regular" },
  { id: "spacious", label: "Spacious" },
] as const;
const composeSizeOptions = [
  { id: "compact", label: "Compact" },
  { id: "regular", label: "Regular" },
  { id: "touch", label: "Touch" },
] as const;
const composeShapeOptions = [
  { id: "rounded", label: "Rounded" },
  { id: "pill", label: "Pill" },
] as const;
const composeToneOptions = [
  { id: "neutral", label: "Neutral" },
  { id: "brand", label: "Brand" },
] as const;

function pickOptionId<T extends string>(
  options: readonly { readonly id: T }[],
  value: string,
): T | undefined {
  return options.find((option) => option.id === value)?.id;
}

export function ChartStudy() {
  const [view, setView] = useState("trend");
  const [period, setPeriod] = useState("week");
  const values = period === "week" ? [3, 8, 6, 12] : [9, 18, 24, 28];
  const trend = values.map((value, index) => ({
    id: String(index),
    label: period === "week" ? (["Mon", "Tue", "Wed", "Thu"][index] ?? "") : `Week ${index + 1}`,
    value,
  }));
  const categories = [
    { id: "briefs", label: "Briefs", value: 8 },
    { id: "reviews", label: "Reviews", value: 12 },
    { id: "releases", label: "Releases", value: 4 },
  ];
  return (
    <Stack gap={24} className="template-study">
      <SegmentedControl
        label="Chart example"
        options={choices(["Trend", "Compare categories", "Missing readings"])}
        value={view}
        onValueChange={setView}
      />
      {view === "compare-categories" ? (
        <Chart
          title="Completed work by type"
          series="Completed"
          unit="items"
          points={categories}
          {...source}
        />
      ) : (
        <Stack gap={12}>
          <SegmentedControl
            label="Chart period"
            options={choices(["Week", "Month"])}
            value={period}
            onValueChange={setPeriod}
          />
          <Chart
            title="Completed work over time"
            series="Completed"
            unit="items"
            points={
              view === "missing-readings"
                ? trend.map((point, index) => (index === 1 ? { ...point, value: null } : point))
                : trend
            }
            {...source}
          />
          {view === "missing-readings" && (
            <Text variant="help">The source has no reading for {trend[1]?.label ?? ""}.</Text>
          )}
        </Stack>
      )}
    </Stack>
  );
}

export function TypeStudy() {
  const [view, setView] = useState("documentation");
  const [density, setDensity] = useState("regular");
  const [measure, setMeasure] = useState("standard");
  return (
    <Stack gap={24} className="template-study">
      <Inline className="template-study-controls">
        <Select
          label="Content"
          options={choices(["Documentation", "Record", "Work log"])}
          value={view}
          onValueChange={setView}
        />
        <Select
          label="Rhythm"
          options={choices(["Compact", "Regular", "Spacious"])}
          value={density}
          onValueChange={setDensity}
        />
        <Select
          label="Reading measure"
          options={choices(["Narrow", "Standard", "Wide"])}
          value={measure}
          onValueChange={setMeasure}
        />
      </Inline>
      <CausalShutter triggerKey={view} mode="dither">
        <div className="yg-post template-prose" data-measure={measure}>
          <Stack gap={density === "compact" ? 8 : density === "spacious" ? 24 : 16}>
            {view === "work-log" ? (
              <>
                <Heading>Release activity</Heading>
                <Text variant="meta">November 21 · Workspace 2.4</Text>
                <WorkEvent
                  variant="log"
                  actor={{ name: "Sol" }}
                  event={{
                    id: "evidence",
                    kind: "review",
                    time: "09:42",
                    title: "Verified 18 of 20 observations",
                    detail: "Two source links are missing from the register.",
                  }}
                />
                <WorkEvent
                  variant="log"
                  actor={{ name: "Kai" }}
                  event={{
                    id: "brief",
                    kind: "artifact",
                    time: "09:44",
                    title: "Updated the release brief",
                    detail: "Only verified observations appear in the draft.",
                  }}
                />
              </>
            ) : (
              <>
                <Heading>
                  {view === "documentation" ? "Prepare a release brief" : "Workspace 2.4"}
                </Heading>
                <Text variant="meta">Updated November 21 · Studio</Text>
                <Text>
                  Start with the outcome, then name the changes the reader needs to understand. Keep
                  the owner and support information close to the work.
                </Text>
                <Heading level={3}>
                  {view === "record" ? "Release facts" : "Before you publish"}
                </Heading>
                <ul>
                  <li>Check the latest revision.</li>
                  <li>Resolve the remaining owner question.</li>
                  <li>Share the brief with reviewers.</li>
                </ul>
                <Text variant="help">Keep the next step near the material it affects.</Text>
              </>
            )}
          </Stack>
        </div>
      </CausalShutter>
    </Stack>
  );
}

export function ComposeStudy({ guideAppearance }: { guideAppearance: "light" | "dark" }) {
  const [task, setTask] = useState<(typeof composeTaskOptions)[number]["id"]>("review");
  const [material, setMaterial] = useState<Material>("neutral");
  const [appearance, setAppearance] = useState<Appearance>(guideAppearance);
  const [density, setDensity] = useState<"compact" | "regular" | "spacious">("regular");
  const [size, setSize] = useState<"compact" | "regular" | "touch">("regular");
  const [shape, setShape] = useState<"rounded" | "pill">("rounded");
  const [tone, setTone] = useState<"neutral" | "brand">("neutral");
  const [savedEnabled, setSavedEnabled] = useState(true);
  const [enabled, setEnabled] = useState(savedEnabled);
  const [status, setStatus] = useState("Draft");
  const items = {
    review: {
      title: "Review the release",
      description: "Check the scope and handoff before sharing.",
      action: "Mark ready",
      component: "ReviewCard",
      imports: "",
      props: ["  onCommit: () => void;"],
      content: [],
      commit: "props.onCommit",
    },
    settings: {
      title: "Review preferences",
      description: "Choose whether your team receives review reminders.",
      action: "Save preferences",
      component: "ReviewPreferences",
      imports: "Switch, ",
      props: [
        "  enabled: boolean;",
        "  onEnabledChange: (enabled: boolean) => void;",
        "  onCommit: (enabled: boolean) => void;",
      ],
      content: [
        '          <Switch label="Review reminders" checked={props.enabled}',
        "            onCheckedChange={props.onEnabledChange} />",
      ],
      commit: "() => props.onCommit(props.enabled)",
    },
    register: {
      title: "Release register",
      description: "Keep the current version and owner easy to inspect.",
      action: "Pin release",
      component: "ReleaseRegister",
      imports: "type Observation, RecordFacts, ",
      props: [
        "  release: Observation & { version: string; owner: string };",
        "  onCommit: (version: string) => void;",
      ],
      content: [
        '          <RecordFacts title="Current release"',
        "            source={props.release.source} asOf={props.release.asOf}",
        "            facts={[",
        '              { id: "version", label: "Version", value: props.release.version },',
        '              { id: "owner", label: "Owner", value: props.release.owner },',
        "            ]} />",
      ],
      commit: "() => props.onCommit(props.release.version)",
    },
  } as const;
  const current = items[task];
  const buttonProps = `size="${size}" shape="${shape}"`;
  const code = [
    'import "@openboa/yogurt/styles.css";',
    `import { Button, ButtonGroup, Card, CausalShutter, ${current.imports}Stack, Status, Yogurt } from "@openboa/yogurt";`,
    "",
    "interface Props {",
    "  status: string;",
    "  onDismiss: () => void;",
    ...current.props,
    "}",
    "",
    `export function ${current.component}(props: Props) {`,
    "  return (",
    `    <Yogurt appearance="${appearance}" material="${material}">`,
    `      <Card title=${JSON.stringify(current.title)} density="${density}"`,
    `        description=${JSON.stringify(current.description)}>`,
    "        <Stack gap={12}>",
    ...current.content,
    "          <CausalShutter triggerKey={props.status}>",
    "            <Status>{props.status}</Status>",
    "          </CausalShutter>",
    '          <ButtonGroup label="Actions">',
    `            <Button emphasis="soft" ${buttonProps} onClick={props.onDismiss}>Dismiss</Button>`,
    `            <Button ${buttonProps} tone="${tone}" onClick={${current.commit}}>`,
    `              ${current.action}`,
    "            </Button>",
    "          </ButtonGroup>",
    "        </Stack>",
    "      </Card>",
    "    </Yogurt>",
    "  );",
    "}",
  ].join("\n");
  return (
    <Stack gap={24} className="template-study">
      <Inline className="template-study-controls template-composition-controls">
        <Select
          label="Task"
          options={[...composeTaskOptions]}
          value={task}
          onValueChange={(next) => {
            const matched = pickOptionId(composeTaskOptions, next);
            if (!matched) return;
            setTask(matched);
            setEnabled(savedEnabled);
            setStatus("Draft");
          }}
        />
        <Select
          label="Appearance"
          options={[...composeAppearanceOptions]}
          value={appearance}
          onValueChange={(next) => {
            const matched = pickOptionId(composeAppearanceOptions, next);
            if (matched) setAppearance(matched);
          }}
        />
        <Select
          label="Surface"
          options={[...composeMaterialOptions]}
          value={material}
          onValueChange={(next) => {
            const matched = pickOptionId(composeMaterialOptions, next);
            if (matched) setMaterial(matched);
          }}
        />
        <Select
          label="Density"
          options={[...composeDensityOptions]}
          value={density}
          onValueChange={(next) => {
            const matched = pickOptionId(composeDensityOptions, next);
            if (matched) setDensity(matched);
          }}
        />
        <Select
          label="Action size"
          options={[...composeSizeOptions]}
          value={size}
          onValueChange={(next) => {
            const matched = pickOptionId(composeSizeOptions, next);
            if (matched) setSize(matched);
          }}
        />
        <Select
          label="Action shape"
          options={[...composeShapeOptions]}
          value={shape}
          onValueChange={(next) => {
            const matched = pickOptionId(composeShapeOptions, next);
            if (matched) setShape(matched);
          }}
        />
        <Select
          label="Action color"
          options={[...composeToneOptions]}
          value={tone}
          onValueChange={(next) => {
            const matched = pickOptionId(composeToneOptions, next);
            if (matched) setTone(matched);
          }}
        />
      </Inline>
      <Yogurt appearance={appearance} material={material} className="template-composition-canvas">
        <Card title={current.title} description={current.description} density={density}>
          <Stack gap={12}>
            {task === "settings" && (
              <Switch
                label="Review reminders"
                checked={enabled}
                onCheckedChange={(next) => {
                  setEnabled(next);
                  setStatus("Draft");
                }}
              />
            )}
            {task === "register" && (
              <RecordFacts
                title="Current release"
                facts={[
                  { id: "version", label: "Version", value: "2.4" },
                  { id: "owner", label: "Owner", value: "Studio" },
                ]}
                {...source}
              />
            )}
            <CausalShutter triggerKey={status}>
              <Status>{status}</Status>
            </CausalShutter>
            <ButtonGroup label="Actions">
              <Button
                emphasis="soft"
                size={size}
                shape={shape}
                onClick={() => {
                  setEnabled(savedEnabled);
                  setStatus("Dismissed");
                }}
              >
                Dismiss
              </Button>
              <Button
                size={size}
                shape={shape}
                tone={tone}
                onClick={() => {
                  if (task === "settings") {
                    setSavedEnabled(enabled);
                    setStatus("Preferences saved");
                  } else {
                    setStatus(
                      task === "review"
                        ? "Marked ready in this preview"
                        : "Pin requested in this preview",
                    );
                  }
                }}
              >
                {current.action}
              </Button>
            </ButtonGroup>
          </Stack>
        </Card>
      </Yogurt>
      <Stack gap={8}>
        <Heading>Card and action group</Heading>
        <Text variant="help">
          Changes stay in this preview. In your app, supply the status from the host and update it
          when the result is confirmed.
        </Text>
        <CodeBlock language="tsx" code={code} />
      </Stack>
    </Stack>
  );
}
