import {
  ActionMenu,
  Button,
  Command,
  Disclosure,
  Icon,
  IconButton,
  InputOTP,
  Link,
  Progress,
  ProjectMark,
  SearchField,
  SegmentedControl,
  Select,
  SidebarItem,
  SidebarLayout,
  Slider,
  Switch,
  Tabs,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import {
  ActivityIsland,
  CopyButton,
  FileDrop,
  HoldButton,
  MentionPicker,
  Meter,
  MetricCard,
  StreamingReply,
  TaskList,
  ThinkingIndicator,
} from "@openboa/yogurt/motion-patterns";
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import motionCatalog from "../../catalog/motion-components.json";
import { extraCards } from "./examples/motion-extra-cards";
import { extraControls } from "./examples/motion-extra-controls";
import { extraGestures } from "./examples/motion-extra-gestures";
import { extraUtilities } from "./examples/motion-extra-utilities";
import { NotificationStackExample } from "./examples/notification-stack";
import { SpringInputExample } from "./examples/spring-field";
import { guideHref, locationId, navigateSection, sectionHref } from "./routing";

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
const people = [
  { id: "kai", label: "Kai" },
  { id: "sol", label: "Sol" },
  { id: "morgan", label: "Morgan" },
];
const steps = [
  { id: "read", label: "Read the brief", detail: "Gather the source notes." },
  { id: "draft", label: "Draft the update", detail: "Prepare the next revision." },
  { id: "handoff", label: "Ask for review", detail: "Wait for a person to respond." },
];

function MeterExample() {
  const [used, setUsed] = useState(64);
  const [cleanup, setCleanup] = useState<"idle" | "pending" | "success">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function freeSpace() {
    if (used <= 34 || cleanup === "pending") return;
    setCleanup("pending");
    timer.current = setTimeout(() => {
      setUsed((value) => Math.max(34, value - 12));
      setCleanup("success");
      timer.current = setTimeout(() => setCleanup("idle"), 1600);
    }, 900);
  }
  return (
    <div className="motion-sample-stack">
      <Meter
        label="Workspace storage"
        used={used}
        capacity={100}
        unit="GB"
        categories={[
          {
            id: "files",
            label: "Source files",
            amount: used - 34,
            detail: (
              <>
                <span>Review attachments</span>
                <Button size="compact" emphasis="soft" status={cleanup} onClick={freeSpace}>
                  {cleanup === "pending"
                    ? "Freeing…"
                    : cleanup === "success"
                      ? "Space freed"
                      : "Free up space"}
                </Button>
              </>
            ),
          },
          {
            id: "exports",
            label: "Exports",
            amount: 22,
            detail: <span>Saved review exports</span>,
          },
          {
            id: "notes",
            label: "Workspace notes",
            amount: 12,
            detail: <span>Notes and decision history</span>,
          },
        ]}
      />
      <div className="motion-sample-actions">
        <Button
          size="compact"
          emphasis="soft"
          onClick={() => setUsed((value) => Math.min(100, value + 12))}
        >
          Add files
        </Button>
        <Button
          size="compact"
          emphasis="quiet"
          onClick={() => {
            clearTimeout(timer.current);
            setCleanup("idle");
            setUsed(64);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}

function MentionExample() {
  const [value, setValue] = useState("");
  return <MentionPicker label="Write a note" people={people} value={value} onChange={setValue} />;
}

function FilesExample() {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  function prepare(next: File[]) {
    clearInterval(timer.current);
    setFiles(next);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    setProgress(0);
    const start = performance.now();
    timer.current = setInterval(() => {
      const fraction = Math.min(1, (performance.now() - start) / 2100);
      const paced =
        fraction < 0.35
          ? fraction * 1.4
          : fraction < 0.6
            ? 0.49 + (fraction - 0.35) * 0.4
            : 0.59 + (fraction - 0.6) * 1.025;
      setProgress(fraction === 1 ? 1 : Math.min(0.99, paced));
      if (fraction === 1) clearInterval(timer.current);
    }, 30);
  }
  return (
    <div className="motion-sample-stack">
      <FileDrop
        label="Attach files"
        onFiles={prepare}
        progress={progress}
        multiple
        accept=".txt,.png,application/pdf"
      />
      {files.length > 0 && (
        <Text variant="help" role="status">
          {files.map((file) => file.name).join(", ")}
        </Text>
      )}
    </div>
  );
}

const answer =
  "The brief is ready to review. I found two decisions to confirm before publishing the next revision.";
const replyWords = answer.match(/\S+\s*/g) ?? [];

function ConversationExample({ kind }: { kind: "stream" | "thinking" }) {
  const [reply, setReply] = useState("");
  const [active, setActive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function stop() {
    clearTimeout(timer.current);
    setActive(false);
  }
  function run() {
    clearTimeout(timer.current);
    setReply("");
    setActive(true);
    let next = 0;
    const word = () => {
      const chunk = replyWords[next++];
      setReply((previous) => previous + chunk);
      if (next === replyWords.length) stop();
      else timer.current = setTimeout(word, 70);
    };
    timer.current = setTimeout(word, 600);
  }

  if (kind === "thinking") {
    return (
      <div className="motion-sample-stack">
        <ThinkingIndicator active={active} />
        <Button size="compact" emphasis="soft" onClick={() => setActive((value) => !value)}>
          {active ? "Stop thinking" : "Start thinking"}
        </Button>
      </div>
    );
  }
  return (
    <div className="motion-sample-stack">
      <div className="motion-sample-actions">
        <Button size="compact" emphasis="soft" onClick={run} disabled={active}>
          Stream a reply
        </Button>
        <Button size="compact" emphasis="quiet" onClick={stop} disabled={!active}>
          Stop
        </Button>
      </div>
      {(reply || active) && <StreamingReply value={reply} active={active} />}
    </div>
  );
}

function CommandExample({ kind }: { kind: "palette" | "menu" }) {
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

function StepExample({ agent }: { agent: boolean }) {
  const [index, setIndex] = useState(0);
  const currentStep = steps[index];
  return (
    <div className="motion-sample-stack">
      <Progress
        label={agent ? "Agent steps" : "Step progress"}
        value={index + 1}
        max={steps.length}
      />
      <Text variant="help">
        {currentStep ? `${currentStep.label} — ${currentStep.detail}` : ""}
      </Text>
      <div className="motion-sample-actions">
        <Button
          size="compact"
          emphasis="quiet"
          disabled={index === 0}
          onClick={() => setIndex((value) => value - 1)}
        >
          Back
        </Button>
        <Button
          size="compact"
          emphasis="soft"
          onClick={() => setIndex((value) => (value + 1) % steps.length)}
        >
          {index === steps.length - 1 ? "Start over" : "Next step"}
        </Button>
      </div>
    </div>
  );
}

const reviewDetails = ["2 files", "1 draft", "1 reviewer"];

function reviewStepState(index: number, active: number, failed: boolean) {
  if (index < active) return "done" as const;
  if (index === active) return failed ? ("failed" as const) : ("running" as const);
  return "queued" as const;
}

function buildReviewSubsteps(active: number) {
  return [
    {
      id: "notes",
      label: "Open the source notes",
      state: active > 0 ? ("done" as const) : ("running" as const),
    },
    {
      id: "references",
      label: "Verify the revision",
      state: active > 0 ? ("done" as const) : ("queued" as const),
    },
  ];
}

function TaskListExample() {
  const [active, setActive] = useState(1);
  const [failed, setFailed] = useState(false);
  return (
    <div className="motion-sample-stack">
      <TaskList
        label="Review the brief"
        tasks={steps.map((step, index) => ({
          ...step,
          detail: reviewDetails[index],
          state: reviewStepState(index, active, failed),
          steps: index === 0 ? buildReviewSubsteps(active) : undefined,
        }))}
      />
      <Disclosure label="Example controls">
        <div className="motion-sample-actions">
          <Button
            emphasis="soft"
            disabled={active >= steps.length}
            onClick={() => {
              if (failed) setFailed(false);
              else setActive((index) => index + 1);
            }}
          >
            {failed ? "Retry step" : "Complete step"}
          </Button>
          <Button
            size="compact"
            emphasis="quiet"
            disabled={failed || active >= steps.length}
            onClick={() => setFailed(true)}
          >
            Mark failed
          </Button>
          <Button
            size="compact"
            emphasis="quiet"
            onClick={() => {
              setActive(0);
              setFailed(false);
            }}
          >
            Restart
          </Button>
        </div>
      </Disclosure>
    </div>
  );
}

const periods = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
];
function SegmentsExample() {
  const [period, setPeriod] = useState("week");
  return (
    <div className="motion-segmented">
      <SegmentedControl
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
function TabsExample({ smooth }: { smooth?: boolean }) {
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
              ) : null,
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
function BottomBarExample() {
  const [value, setValue] = useState("home");
  return (
    <div className="motion-bottom-bar">
      <Tabs
        label="Destination"
        value={value}
        onValueChange={setValue}
        presentation="dock"
        items={destinations.map((item) => ({ ...item, panel: null }))}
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
function SwitchesExample() {
  return (
    <div className="motion-switches">
      {preferences.map((option) => (
        <Switch
          key={option.label}
          label={option.label}
          help={option.help}
          defaultChecked={option.enabled}
        />
      ))}
    </div>
  );
}

function SidebarExample() {
  const [collapsed, setCollapsed] = useState(false);
  const [destination, setDestination] = useState("Overview");
  return (
    <div className="motion-sample-sidebar">
      <SidebarLayout
        label="Workspace navigation"
        width="min(212px, 56%)"
        compactAt={0}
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
            size="compact"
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

function FeedbackExample({ kind }: { kind: "otp" | "hold" | "metric" }) {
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
        <Button emphasis="soft" size="compact" onClick={confirm}>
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

function RangeExample() {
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

function SelectDropdownExample() {
  const [status, setStatus] = useState("active");
  return (
    <Select
      label="Work status"
      value={status}
      onValueChange={setStatus}
      options={[
        { id: "queued", label: "Queued" },
        { id: "active", label: "In progress" },
        { id: "review", label: "In review" },
        { id: "complete", label: "Complete" },
      ]}
    />
  );
}

type Demo = { id: string; title: string; body: ReactNode; detail?: string; wide?: boolean };
const demos: { title: string; id: string; items: Demo[] }[] = [
  {
    title: "Inputs and choices",
    id: "inputs",
    items: [
      {
        id: "mention-picker",
        detail: "Type @ in the review note to mention a teammate.",
        title: "Mention picker",
        body: <MentionExample />,
      },
      {
        id: "file-drop",
        detail: "Add source files to a review by dropping them here or opening the file picker.",
        title: "File drop",
        body: <FilesExample />,
      },
      { id: "spring-dropdown", title: "Select dropdown", body: <SelectDropdownExample /> },
      { id: "range-slider", title: "Range slider", body: <RangeExample /> },
      { id: "otp", title: "OTP", body: <FeedbackExample kind="otp" /> },
      { id: "toggle-switch", title: "Toggle switch", body: <SwitchesExample /> },
      { id: "spring-input", title: "Spring input", body: <SpringInputExample /> },
    ],
  },
  {
    title: "Navigation and layers",
    id: "navigation",
    items: [
      {
        id: "command-palette",
        detail: "Search destinations in the workspace. Use the arrow keys and Enter to open one.",
        title: "Command palette",
        body: <CommandExample kind="palette" />,
      },
      { id: "dynamic-menu", title: "Dynamic menu", body: <CommandExample kind="menu" /> },
      { id: "tab-pill", title: "Tab pill", body: <TabsExample /> },
      { id: "smooth-tabs", title: "Smooth tabs", body: <TabsExample smooth /> },
      { id: "segmented-control", title: "Segmented control", body: <SegmentsExample /> },
      { id: "bottom-bar", title: "Bottom bar", body: <BottomBarExample /> },
      {
        id: "sidebar-collapse",
        detail: "Keep workspace destinations available in a compact rail.",
        wide: true,
        title: "Sidebar collapse",
        body: <SidebarExample />,
      },
    ],
  },
  {
    title: "Conversation and activity",
    id: "conversation",
    items: [
      {
        id: "task-list",
        detail:
          "Follow a review from draft to handoff. Open a completed step to see its checklist, or retry a failed step.",
        title: "Task list",
        body: <TaskListExample />,
      },
      {
        id: "streaming-reply",
        title: "Streaming reply",
        body: <ConversationExample kind="stream" />,
      },
      {
        id: "thinking-indicator",
        title: "Thinking indicator",
        body: <ConversationExample kind="thinking" />,
      },
      { id: "agent-steps", title: "Agent steps", body: <StepExample agent /> },
      {
        id: "activity-island",
        title: "Expandable activity",
        body: (
          <ActivityIsland compact label="Activity" summary="2 updates">
            <Text>Draft ready · Review requested</Text>
          </ActivityIsland>
        ),
      },
    ],
  },
  {
    title: "Data and feedback",
    id: "feedback",
    items: [
      {
        id: "meter",
        detail: "Track quota used by a workspace and expand individual categories.",
        title: "Meter",
        body: <MeterExample />,
      },
      { id: "metric-card", title: "Metric card", body: <FeedbackExample kind="metric" /> },
      {
        id: "copy-button",
        title: "Copy button",
        body: (
          <div className="motion-sample-stack">
            <code>review-014</code>
            <CopyButton value="review-014" />
          </div>
        ),
      },
      { id: "notifications", title: "Notifications", body: <NotificationStackExample /> },
      { id: "step-progress", title: "Step progress", body: <StepExample agent={false} /> },
      { id: "hold-button", title: "Hold button", body: <FeedbackExample kind="hold" /> },
    ],
  },
  { title: "Editing controls", id: "more-controls", items: extraControls },
  { title: "Manipulation", id: "gestures", items: extraGestures },
  { title: "Content and documents", id: "more-cards", items: extraCards },
  { title: "Utilities", id: "utilities", items: extraUtilities },
];

const patterns = demos.flatMap((section) => section.items.map((item) => ({ ...item, section })));

export function MotionComponentPreview({ id }: { id: string }) {
  const pattern = patterns.find((example) => example.id === id);
  return pattern ? <div className="motion-pattern-sample">{pattern.body}</div> : null;
}

function locationPattern() {
  const id = locationId("motion");
  return (
    patterns.find((pattern) => pattern.id === id)?.id ??
    demos.find((section) => section.id === id)?.items[0]?.id ??
    (id || "task-list")
  );
}

export function Gallery({ guideAppearance }: { guideAppearance?: "light" | "dark" }) {
  const [appearance, setAppearance] = useState<"light" | "dark">(() =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  );
  const [selected, setSelected] = useState(locationPattern);
  const [query, setQuery] = useState("");
  const [indexOpen, setIndexOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const term = query.trim().toLowerCase();
  const current = patterns.find((pattern) => pattern.id === selected);
  const reusable =
    current && motionCatalog.components.find((item) => item.examples.includes(current.id));
  const matches = demos
    .map((section) => ({
      ...section,
      items: term
        ? section.items.filter((item) =>
            `${section.title} ${item.title}`.toLowerCase().includes(term),
          )
        : section.items,
    }))
    .filter((section) => section.items.length > 0);

  useEffect(() => {
    function followHash() {
      setSelected(locationPattern());
      setQuery("");
    }
    window.addEventListener("hashchange", followHash);
    window.addEventListener("popstate", followHash);
    return () => {
      window.removeEventListener("hashchange", followHash);
      window.removeEventListener("popstate", followHash);
    };
  }, []);

  function choose(id: string) {
    navigateSection("motion", id);
    setSelected(id);
    setIndexOpen(false);
    setQuery("");
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }

  function followLink(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    choose(id);
  }

  return (
    <Yogurt appearance={guideAppearance ?? appearance} className="motion-patterns-page">
      <main>
        {!guideAppearance && (
          <header className="motion-patterns-header">
            <Link className="motion-pattern-brand" href={sectionHref("components")}>
              <ProjectMark project="openboa" size={26} /> Yogurt
            </Link>
            <nav aria-label="Yogurt">
              <Link href={sectionHref("components")}>Components</Link>
              <Link href={guideHref("workflows")}>Workflows</Link>
              <Link href={sectionHref("motion")} aria-current="page">
                Patterns
              </Link>
              <Link href={guideHref("motion-comparison")}>Compare motion</Link>
              <Link href={guideHref("agents")}>Agents</Link>
            </nav>
            <IconButton
              label={appearance === "dark" ? "Use light appearance" : "Use dark appearance"}
              icon={appearance === "dark" ? "sun" : "moon"}
              onClick={() => setAppearance(appearance === "dark" ? "light" : "dark")}
            />
          </header>
        )}
        <div className="motion-pattern-layout">
          <aside className="motion-pattern-index" data-open={indexOpen}>
            <Button
              className="motion-index-toggle"
              emphasis="quiet"
              size="compact"
              type="button"
              aria-expanded={indexOpen}
              aria-controls="pattern-directory"
              onClick={() => setIndexOpen((value) => !value)}
            >
              <Icon name="menu" /> Browse patterns <Icon name="down" />
            </Button>
            <div id="pattern-directory" className="motion-index-directory">
              <p className="motion-index-title">Motion patterns</p>
              {guideAppearance && (
                <Link className="guide-compare-link" href={guideHref("motion-comparison")}>
                  Compare motion
                </Link>
              )}
              <div className="motion-pattern-search">
                <SearchField
                  label="Find a pattern"
                  placeholder="Find a pattern"
                  value={query}
                  onValueChange={setQuery}
                  onKeyDown={(event) => {
                    const firstId = matches[0]?.items[0]?.id;
                    if (event.key === "Enter" && term && firstId) choose(firstId);
                  }}
                />
              </div>
              <nav aria-label="Pattern index">
                {matches.map((section) => (
                  <details key={section.id} open={!!term || current?.section.id === section.id}>
                    <summary>
                      {section.title}
                      <Icon name="down" />
                    </summary>
                    <ul>
                      {section.items.map((item) => (
                        <li key={item.id}>
                          <Link
                            href={sectionHref("motion", item.id)}
                            aria-current={selected === item.id ? "location" : undefined}
                            onClick={(event) => followLink(event, item.id)}
                          >
                            {item.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
                {!matches.length && <Text role="status">No matching patterns.</Text>}
              </nav>
            </div>
          </aside>
          <div className="motion-pattern-main">
            {current ? (
              <>
                <header className="motion-pattern-intro">
                  <p>{current.section.title}</p>
                  <h1 ref={heading} tabIndex={-1}>
                    {current.title}
                  </h1>
                  {current.detail && <p className="motion-pattern-detail">{current.detail}</p>}
                </header>
                <article
                  className="motion-pattern-article"
                  key={current.id}
                  id={current.id}
                  aria-label={current.title}
                  data-wide={current.wide || undefined}
                >
                  <div className="motion-pattern-stage">
                    <div className="motion-pattern-sample">{current.body}</div>
                  </div>
                </article>
                {reusable && (
                  <section aria-label="Reusable component">
                    <h2>Use this component</h2>
                    <p>{reusable.guidance.useWhen}</p>
                    <pre>
                      <code>{`import { ${reusable.name} } from "${reusable.entry}";`}</code>
                    </pre>
                    <p>{reusable.guidance.avoid}</p>
                  </section>
                )}
              </>
            ) : (
              <header className="motion-pattern-intro">
                <h1 ref={heading} tabIndex={-1}>
                  Pattern not found
                </h1>
                <p>Choose a pattern from the index.</p>
              </header>
            )}
          </div>
        </div>
      </main>
    </Yogurt>
  );
}

const host = document.getElementById("yogurt-motion-patterns");
if (host) createRoot(host).render(<Gallery />);
