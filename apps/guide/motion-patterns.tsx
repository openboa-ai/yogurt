import {
  Button,
  CopyButton,
  Icon,
  IconButton,
  Link,
  ProjectMark,
  SearchField,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import { ActivityIsland } from "@openboa/yogurt/agent-kit";
import componentCatalog from "@openboa/yogurt/components";
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { extraCards } from "./examples/motion-extra-cards";
import { extraControls } from "./examples/motion-extra-controls";
import { extraGestures } from "./examples/motion-extra-gestures";
import { extraUtilities } from "./examples/motion-extra-utilities";
import { NotificationStackExample } from "./examples/notification-stack";
import { CommandExample, FeedbackExample } from "./motion-controls";
import { motionPreview } from "./motion-previews";
import {
  ConversationExample,
  FilesExample,
  MentionExample,
  MeterExample,
  SelectDropdownExample,
  StepExample,
  TaskListExample,
} from "./motion-workflows";
import { guideHref, locationId, navigateSection, sectionHref, subscribeLocation } from "./routing";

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
      { id: "range-slider", title: "Range slider", body: motionPreview("range-slider") },
      { id: "otp", title: "OTP", body: motionPreview("otp") },
      { id: "toggle-switch", title: "Toggle switch", body: motionPreview("toggle-switch") },
      { id: "spring-input", title: "Spring input", body: motionPreview("spring-input") },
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
      { id: "dynamic-menu", title: "Dynamic menu", body: motionPreview("dynamic-menu") },
      { id: "tab-pill", title: "Solid tabs", body: motionPreview("tab-pill") },
      { id: "smooth-tabs", title: "Smooth tabs", body: motionPreview("smooth-tabs") },
      {
        id: "segmented-control",
        title: "Segmented control",
        body: motionPreview("segmented-control"),
      },
      { id: "bottom-bar", title: "Bottom bar", body: motionPreview("bottom-bar") },
      {
        id: "sidebar-collapse",
        detail: "Keep workspace destinations available in a compact rail.",
        wide: true,
        title: "Sidebar collapse",
        body: motionPreview("sidebar-collapse"),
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
        body: <ConversationExample />,
      },
      { id: "agent-steps", title: "Agent steps", body: <StepExample agent /> },
      {
        id: "activity-island",
        title: "Expandable activity",
        body: (
          <ActivityIsland label="Activity" summary="2 updates">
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
  const reusable = current && componentCatalog.find((item) => item.id === current.id);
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
    return subscribeLocation(followHash);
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
                      <code>{`import { ${reusable.name} } from "${reusable.tier === "agent-kit" ? "@openboa/yogurt/agent-kit" : "@openboa/yogurt"}";`}</code>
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
