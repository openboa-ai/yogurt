import {
  ActionMenu,
  Button,
  Command,
  Icon,
  InputOTP,
  MetricCard,
  ProjectMark,
  SegmentedControl,
  SidebarItem,
  SidebarLayout,
  Slider,
  Stack,
  Switch,
  Tabs,
  Text,
} from "@openboa/yogurt";
import { HoldButton } from "@openboa/yogurt/agent-kit";
import { useEffect, useRef, useState } from "react";

const pages = [
  { id: "overview", label: "Overview" },
  { id: "notes", label: "Notes" },
  { id: "files", label: "Files" },
];

const commands = [
  {
    id: "overview",
    label: "Overview",
    hint: "Workspace home and recent updates",
    shortcut: "O",
    icon: "menu",
  },
  {
    id: "notes",
    label: "Review notes",
    hint: "Open the release brief",
    shortcut: "R",
    icon: "copy",
  },
  {
    id: "files",
    label: "Source files",
    hint: "Browse recent attachments",
    shortcut: "F",
    icon: "next",
  },
  {
    id: "records",
    label: "Find a record",
    hint: "Find an entry in the workspace",
    shortcut: "E",
    icon: "search",
  },
  {
    id: "history",
    label: "Project history",
    hint: "See the latest revisions",
    shortcut: "H",
    icon: "clock",
  },
  {
    id: "settings",
    label: "Workspace settings",
    hint: "Manage locally displayed settings",
    shortcut: "S",
    icon: "menu",
  },
] as const;

export function CommandExample({ kind }: { kind: "palette" | "menu" }) {
  const [selection, setSelection] = useState("");
  return (
    <div className="motion-sample-stack" data-command-example={kind}>
      {kind === "palette" && (
        <Command
          label="Open command palette"
          presentation="inline"
          triggerText="Search"
          items={[...commands]}
          onSelect={setSelection}
        />
      )}
      {kind === "menu" && (
        <ActionMenu
          label="View actions"
          presentation="expanding"
          items={pages.map((page) => ({ ...page, disabled: page.id === selection }))}
          onSelect={setSelection}
        />
      )}
      <Text variant="help" role="status">
        {selection
          ? `Opened ${(kind === "palette" ? commands : pages).find((page) => page.id === selection)?.label}`
          : ""}
      </Text>
    </div>
  );
}

const periods = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
];

export function SegmentsExample() {
  const [period, setPeriod] = useState("week");
  return (
    <div className="motion-segmented">
      <SegmentedControl
        fullWidth
        label="Reporting period"
        options={periods}
        value={period}
        onValueChange={setPeriod}
      />
      <div className="motion-segment-caption" role="status">
        <span key={period}>
          Showing this <strong>{period}</strong>
        </span>
      </div>
    </div>
  );
}

const workspaceTabs = [
  { id: "overview", label: "Overview" },
  { id: "projects", label: "Projects" },
  { id: "team", label: "Team" },
  { id: "settings", label: "Settings" },
];

const sectionSummaries: Record<string, { title: string; detail: string }> = {
  overview: { title: "Workspace overview", detail: "2 updates to review" },
  notes: { title: "Review notes", detail: "1 draft ready for feedback" },
  files: { title: "Source files", detail: "3 attachments in this workspace" },
};

export function TabsExample({ smooth }: { smooth?: boolean }) {
  const [value, setValue] = useState("overview");
  return (
    <div className={smooth ? "motion-smooth-tabs" : "motion-pill-tabs"}>
      <Tabs
        label={smooth ? "Sections" : "Workspace tabs"}
        value={value}
        onValueChange={setValue}
        presentation="pill"
        items={(smooth ? pages : workspaceTabs).map((page) => {
          const summary = sectionSummaries[page.id];
          return {
            ...page,
            panel:
              smooth && summary ? (
                <div className="motion-tab-panel-copy">
                  <strong>{summary.title}</strong>
                  <Text variant="help">{summary.detail}</Text>
                </div>
              ) : undefined,
          };
        })}
      />
    </div>
  );
}

const destinations = [
  { id: "home", label: "Home", icon: "home" },
  { id: "search", label: "Search", icon: "search" },
  { id: "saved", label: "Saved", icon: "bookmark" },
  { id: "profile", label: "Profile", icon: "person" },
] as const;

export function BottomBarExample() {
  const [value, setValue] = useState("home");
  return (
    <div className="motion-bottom-bar">
      <Tabs
        label="Destination"
        value={value}
        onValueChange={setValue}
        presentation="dock"
        items={[...destinations]}
      />
    </div>
  );
}

const preferences = [
  { label: "Wi-Fi", help: "Home network", enabled: true },
  { label: "Bluetooth", help: "2 devices", enabled: true },
  { label: "Airplane mode", help: "Off", enabled: false },
  { label: "Low power", help: "Saves battery", enabled: false },
];

export function SwitchesExample() {
  return (
    <Stack className="motion-switches" gap={4}>
      {preferences.map((option) => (
        <Switch
          presentation="inset"
          key={option.label}
          label={option.label}
          help={option.help}
          defaultChecked={option.enabled}
        />
      ))}
    </Stack>
  );
}

export function SidebarExample() {
  const [collapsed, setCollapsed] = useState(false);
  const [destination, setDestination] = useState("Overview");
  return (
    <div className="motion-sample-sidebar">
      <SidebarLayout
        label="Workspace navigation"
        width="min(212px, 56%)"
        drawerAt={0}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        navigation={
          <div className="motion-sample-nav">
            <ProjectMark project="openboa" size={26} />
            <SidebarItem
              label="Overview"
              icon={<Icon name="home" />}
              active={destination === "Overview"}
              onSelect={() => setDestination("Overview")}
            />
            <SidebarItem
              label="Search"
              icon={<Icon name="search" />}
              active={destination === "Search"}
              onSelect={() => setDestination("Search")}
            />
            <SidebarItem
              label="Saved"
              icon={<Icon name="bookmark" />}
              active={destination === "Saved"}
              onSelect={() => setDestination("Saved")}
            />
          </div>
        }
      >
        <div className="motion-sidebar-content">
          <Button
            emphasis="soft"
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? "Expand" : "Collapse"}
          </Button>
          <Text variant="help">{destination}</Text>
        </div>
      </SidebarLayout>
    </div>
  );
}

export function FeedbackExample({ kind }: { kind: "otp" | "hold" | "metric" }) {
  const [count, setCount] = useState(0);
  const [value, setValue] = useState("");
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timeout.current), []);
  const confirm = () => setCount((v) => v + 1);

  if (kind === "metric") {
    return (
      <div className="motion-sample-stack">
        <MetricCard
          label="Records reviewed"
          detail="This week"
          value={24 + count}
          delta={count === 0 ? 0.042 : 0.042 + count * 0.015}
        />
        <Button emphasis="soft" onClick={confirm}>
          Review a record
        </Button>
      </div>
    );
  }
  if (kind === "otp") {
    return (
      <InputOTP
        label="Verification code"
        length={6}
        value={value}
        verified={value.length === 6}
        onValueChange={(next) => {
          clearTimeout(timeout.current);
          setValue(next);
          if (next.length === 6) timeout.current = setTimeout(() => setValue(""), 2750);
        }}
      />
    );
  }
  return (
    <div className="motion-sample-stack">
      <HoldButton label="Hold to approve" onConfirm={confirm} />
      <Text variant="help" role="status">
        {count ? `Approved ${count} time${count === 1 ? "" : "s"}.` : ""}
      </Text>
    </div>
  );
}

export function RangeExample() {
  const [value, setValue] = useState(190);
  const [end, setEnd] = useState(760);
  return (
    <Slider
      label="Price"
      detail="per night"
      value={value}
      onValueChange={setValue}
      end={end}
      onEndChange={setEnd}
      max={1000}
      step={10}
      minThumbGap={34}
      formatValue={(price) => `$${price}`}
    />
  );
}
