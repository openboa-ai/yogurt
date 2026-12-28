import * as Y from "@openboa/yogurt";
import { useState } from "react";
import samples from "../../../catalog/specimens/components.json";
import brandTokens from "../../../design/tokens/brand.json";
import { sectionHref } from "../routing";
import { AtelierExample } from "./atelier-examples";
import { MatrixRow, SpecimenMatrix } from "./specimen-matrix";

const projects: { id: Y.Project; label: string }[] = [
  { id: "yogurt", label: "Yogurt" },
  { id: "meatball", label: "Meatball" },
  { id: "sourdough", label: "Sourdough" },
];
const links = [
  { id: "calendar", label: "Calendar", href: sectionHref("components", "calendar") },
  { id: "select", label: "Select", href: sectionHref("components", "select") },
];

function EditViewCard() {
  const [name, setName] = useState(samples.card.title);
  const [draft, setDraft] = useState(name);
  const [pinned, setPinned] = useState(false);
  const changed = draft !== name;
  const empty = !draft.trim();
  const canSave = !empty && draft.trim() !== name;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSave) return;
        setName(draft.trim());
        setDraft(draft.trim());
      }}
    >
      <Y.Card
        title={name}
        description={samples.card.body}
        headerAction={
          <Y.Button size="compact" emphasis="soft" onClick={() => setPinned(!pinned)}>
            {pinned ? samples.card.unpin : samples.card.pin}
          </Y.Button>
        }
        action={
          <Y.ButtonGroup label="Edit saved view">
            <Y.Button emphasis="quiet" disabled={!changed} onClick={() => setDraft(name)}>
              Discard
            </Y.Button>
            <Y.Button type="submit" disabled={!canSave}>
              Save name
            </Y.Button>
          </Y.ButtonGroup>
        }
      >
        <Y.TextField
          label="View name"
          value={draft}
          error={empty ? "Enter a name for this view." : undefined}
          onChange={(event) => setDraft(event.target.value)}
        />
      </Y.Card>
    </form>
  );
}

export function ExtendedExample({ id, variation = false }: { id: string; variation?: boolean }) {
  const [text, setText] = useState(""),
    [keys, setKeys] = useState<string[]>(["yogurt"]),
    [tokens, setTokens] = useState<string[]>(["release", "korean-ui"]),
    [treeId, setTreeId] = useState<string | null>("spec"),
    [number, setNumber] = useState(3),
    [on, setOn] = useState(false),
    [date, setDate] = useState("2026-11-20");

  const confirm = (value: string) => setText(value),
    note = text ? (
      <Y.Text role="status" variant="help">
        {text}
      </Y.Text>
    ) : null;

  switch (id) {
    case "card":
      if (variation) {
        return (
          <Y.Stack gap={8}>
            {(["compact", "regular", "spacious"] as const).map((density) => (
              <Y.Card
                key={density}
                density={density}
                title={(density[0]?.toUpperCase() ?? "") + density.slice(1)}
                description="Weekly review"
              >
                {samples.card.body}
              </Y.Card>
            ))}
          </Y.Stack>
        );
      }
      return <EditViewCard />;
    case "grid-list":
      return (
        <Y.GridList
          label="Projects"
          items={projects.map((p) => ({
            id: p.id,
            content: (
              <Y.Inline>
                <Y.ProjectMark project={p.id} size={28} />
                {p.label}
              </Y.Inline>
            ),
          }))}
        />
      );
    case "list-header":
      return (
        <Y.Stack>
          <Y.ListHeader
            title="Saved views"
            detail="Available in this project"
            action={
              <Y.Button emphasis="quiet" onClick={() => setOn(!on)}>
                {on ? "Show all" : "Show pinned"}
              </Y.Button>
            }
          />
          <Y.Text>{on ? "Release review" : "Release review · Drafts"}</Y.Text>
        </Y.Stack>
      );
    case "top":
      return (
        <Y.PageHeader
          eyebrow="Sourdough"
          title="Project settings"
          detail="Preferences for this workspace."
        />
      );
    case "spinner":
      return (
        <Y.Inline>
          <Y.Spinner label="Loading reviews" />
          <Y.Text>Loading reviews</Y.Text>
        </Y.Inline>
      );
    case "avatar":
      return (
        <Y.Inline>
          <Y.Avatar label="Sam Park" />
          <Y.Text>Sam Park</Y.Text>
        </Y.Inline>
      );
    case "code-block":
      return (
        <Y.CodeBlock
          language="TypeScript"
          code={'import { Button } from "@openboa/yogurt/button";'}
        />
      );
    case "trace":
      return (
        <Y.Trace
          label="Review activity"
          events={[
            {
              id: "read",
              title: "Read the draft",
              state: "complete",
              detail: "Opened release-notes.md",
            },
            {
              id: "review",
              title: "Review the edits",
              state: "working",
              detail: "Checking three changes",
            },
          ]}
        />
      );
    case "input-otp":
      return (
        <SpecimenMatrix>
          <MatrixRow label="Interactive" stack>
            <Y.InputOTP
              label="Verification code"
              value={text}
              onValueChange={setText}
              help="Enter the six digits from your email."
            />
          </MatrixRow>
          <MatrixRow label="Verified" stack>
            <Y.InputOTP
              label="Confirmed code"
              value="123456"
              verified
              onValueChange={() => undefined}
            />
          </MatrixRow>
        </SpecimenMatrix>
      );
    case "slider":
      if (variation) {
        return (
          <Y.Slider
            label={samples.slider.label}
            value={number * 10}
            onValueChange={(v) => setNumber(v / 10)}
            unit={samples.slider.unit}
            presentation="card"
          />
        );
      }
      return (
        <SpecimenMatrix>
          <MatrixRow label="Interactive" stack>
            <Y.Slider
              label={samples.slider.label}
              value={number * 10}
              onValueChange={(v) => setNumber(v / 10)}
              unit={samples.slider.unit}
              presentation="inline"
            />
          </MatrixRow>
          <MatrixRow label="Disabled" stack>
            <Y.Slider
              label="Locked limit"
              value={60}
              onValueChange={() => undefined}
              unit="%"
              disabled
            />
          </MatrixRow>
        </SpecimenMatrix>
      );
    case "toggle":
      return (
        <SpecimenMatrix>
          <MatrixRow label="Interactive">
            <Y.Toggle pressed={on} onPressedChange={setOn}>
              Pin view
            </Y.Toggle>
            <Y.Toggle defaultPressed>Pinned</Y.Toggle>
          </MatrixRow>
          <MatrixRow label="Group">
            <Y.ToggleGroup
              multiple
              label="Included projects"
              items={projects}
              value={keys}
              onValueChange={setKeys}
            />
          </MatrixRow>
          <MatrixRow label="Sizes & state">
            <Y.Toggle>Regular</Y.Toggle>
            <Y.Toggle size="compact">Compact</Y.Toggle>
            <Y.Toggle disabled>Disabled</Y.Toggle>
          </MatrixRow>
        </SpecimenMatrix>
      );
    case "toggle-group":
      return (
        <SpecimenMatrix>
          <MatrixRow label="Multiple">
            <Y.ToggleGroup
              multiple
              label="Included projects"
              items={projects}
              value={keys}
              onValueChange={setKeys}
            />
          </MatrixRow>
          <MatrixRow label="Single">
            <Y.ToggleGroup
              label="Primary view"
              items={[
                { id: "list", label: "List" },
                { id: "table", label: "Table" },
                { id: "board", label: "Board", disabled: true },
              ]}
              value={["list"]}
              onValueChange={() => undefined}
            />
          </MatrixRow>
        </SpecimenMatrix>
      );
    case "accordion":
      return (
        <Y.Stack gap={8}>
          <Y.Accordion
            label="Project details"
            items={[
              {
                id: "access",
                title: "Who can open this view?",
                content: "People with access to Sourdough.",
              },
              {
                id: "archive",
                title: "Where are archived reviews?",
                content: "Open the Archive view in the project.",
              },
            ]}
          />
          <Y.Accordion label="Review provenance">
            <Y.Text variant="help">
              Single-item disclosure renders inline beneath its labeled trigger.
            </Y.Text>
          </Y.Accordion>
        </Y.Stack>
      );
    case "context-menu":
      return (
        <Y.Stack>
          <Y.ContextMenu
            label="Review actions"
            items={[
              { id: "pin", label: "Pin review" },
              { id: "archive", label: "Archive review", disabled: true },
            ]}
            onSelect={() => confirm("Review pinned")}
          >
            Weekly review
          </Y.ContextMenu>
          <Y.Text variant="help">Right-click, press and hold, or use Shift + F10.</Y.Text>
          {note}
        </Y.Stack>
      );
    case "navbar":
      return (
        <Y.Stack gap={12}>
          <Y.Navbar
            variant="sections"
            label="Workspace sections"
            identity={<Y.Text>Workspace</Y.Text>}
            destinations={links}
            current="calendar"
            expanded={on}
            onExpandedChange={setOn}
          />
          <Y.Navbar label={on ? "Projects" : "Weekly review"} onBack={() => setOn(!on)} />
        </Y.Stack>
      );
    case "calendar":
      return <Y.Calendar label="Review date" value={date} onValueChange={setDate} />;
    case "copy-button":
      return (
        <Y.Inline gap={8}>
          <Y.Text mono>npm install @openboa/yogurt</Y.Text>
          <Y.CopyButton value="npm install @openboa/yogurt" />
        </Y.Inline>
      );
    case "file-drop":
      return (
        <Y.FileDrop
          label="Release artifacts"
          accept=".md,.json,.csv"
          multiple
          onFiles={(files) => confirm(`Queued ${files.length} file(s)`)}
        />
      );
    case "token-input":
      return (
        <Y.TokenInput
          label="Tags"
          help="Type a tag and press Enter or comma."
          values={tokens}
          onValuesChange={setTokens}
        />
      );
    case "meter":
      return (
        <Y.Meter
          label="Workspace quota"
          used={64}
          capacity={100}
          unit="GB"
          categories={[
            {
              id: "files",
              label: "Artifacts",
              amount: 30,
              detail: <Y.Text variant="meta">Build outputs & briefs</Y.Text>,
            },
            {
              id: "exports",
              label: "Exports",
              amount: 22,
              detail: <Y.Text variant="meta">Archived snapshots</Y.Text>,
            },
            {
              id: "notes",
              label: "Notes",
              amount: 12,
              detail: <Y.Text variant="meta">Shared company records</Y.Text>,
            },
          ]}
        />
      );
    case "metric-card":
      return (
        <Y.Grid gap={8}>
          <Y.MetricCard
            label="Net balance"
            value={142850.5}
            currency="USD"
            delta={0.0482}
            detail="Settled today · Tabular figures"
          />
          <Y.MetricCard
            label="일간 수익률"
            value={-2450000}
            currency="KRW"
            locale="ko-KR"
            delta={-0.0135}
            detail="한국 시장 표기법 지원"
          />
        </Y.Grid>
      );
    case "tree":
      return (
        <Y.Stack>
          <Y.Tree
            label="Workspace files"
            value={treeId}
            onValueChange={setTreeId}
            defaultExpanded={["docs", "tokens"]}
            items={[
              {
                id: "docs",
                label: "docs",
                children: [
                  { id: "spec", label: "spec.md", badge: <Y.Badge tone="brand">1.0</Y.Badge> },
                  { id: "rules", label: "design-system-rules.md" },
                ],
              },
              {
                id: "tokens",
                label: "tokens",
                children: [
                  { id: "brand", label: "brand.json" },
                  { id: "ui", label: "ui.json" },
                ],
              },
            ]}
          />
          {treeId && (
            <Y.Text variant="meta" role="status">
              Selected: {treeId}
            </Y.Text>
          )}
        </Y.Stack>
      );
    case "command":
      return (
        <Y.Stack>
          <Y.Command
            label="Run workspace command"
            items={[
              { id: "new", label: "New brief", hint: "Create a company draft", icon: "plus" },
              { id: "review", label: "Open review queue", hint: "3 waiting items", icon: "check" },
              {
                id: "search",
                label: "Search records",
                hint: "Find across projects",
                icon: "search",
              },
            ]}
            onSelect={(selectedId) => confirm(`Ran command: ${selectedId}`)}
          />
          {note}
        </Y.Stack>
      );
    case "diff-viewer":
      return (
        <Y.DiffViewer
          diff={[
            "--- a/design/tokens/ui.json",
            "+++ b/design/tokens/ui.json",
            "@@ -10,4 +10,5 @@",
            '   "z-ground": ["neutral.100", "neutral.850"],',
            '-  "brand": ["slate.600", "slate.600"],',
            '+  "brand": ["orange.500", "orange.500"],',
            '+  "on-brand": ["neutral.850", "neutral.850"],',
            '+  "brand-ink": ["orange.700", "orange.500"],',
          ].join("\n")}
        />
      );
    case "markdown-view":
      return (
        <Y.MarkdownView
          content={[
            "## Release 2.0 summary",
            "",
            "한글과 English가 혼합된 문장에서도 단어 단위로 자연스럽게 줄바꿈됩니다.",
            "",
            `- Unified Matte Orange \`${brandTokens.color.orange["500"]}\` primary paired with \`${brandTokens.color.neutral["850"]}\` Matte Charcoal ink`,
            "- Pure achromatic bidirectional overhead-light Z-axis surfaces",
          ].join("\n")}
        />
      );
    case "activity-island":
      return (
        <Y.ActivityIsland label="Live run" summary="2 active" tone="brand" pulse>
          <Y.Stack gap={6}>
            <Y.Text variant="help">Kai is preparing the Q4 operating brief.</Y.Text>
            <Y.Status tone="success">All checks green</Y.Status>
          </Y.Stack>
        </Y.ActivityIsland>
      );
    case "hold-button":
      return (
        <Y.Stack gap={8}>
          <Y.HoldButton
            variant="bayer"
            tone="brand"
            fullWidth
            durationMs={800}
            label="Hold 0.8s to commit 4.4%"
            holdingLabel="Holding 4.4%…"
            doneLabel="Committed 4.4%"
            onConfirm={async () => {
              confirm("Execution ceiling committed after 4×4 Bayer hold.");
            }}
          />
          <Y.HoldButton
            label="Hold to publish release"
            pendingLabel="Publishing…"
            tone="danger"
            onConfirm={async () => {
              confirm("Release published after hold confirmation.");
            }}
          />
          {note}
        </Y.Stack>
      );
    case "mention-picker":
      return (
        <Y.MentionPicker
          label="Mention a teammate"
          people={[
            { id: "kai", label: "Kai" },
            { id: "sol", label: "Sol" },
          ]}
          value={text}
          onChange={setText}
        />
      );
    case "streaming-reply":
      return (
        <Y.StreamingReply
          value="Reviewed three changes across tokens and core primitives."
          active
        />
      );
    case "task-list":
      return (
        <Y.TaskList
          label="Verification run"
          tasks={[
            {
              id: "tokens",
              label: "Generate multi-target tokens",
              state: "done",
              detail: "6 outputs",
            },
            {
              id: "checks",
              label: "Verify WCAG contrast matrix",
              state: "running",
              detail: "612 pairs",
            },
            { id: "publish", label: "Build static guide", state: "queued" },
          ]}
        />
      );
    case "kinetic-glyph":
    case "causal-shutter":
    case "binary-gate":
    case "coordinate-rail":
    case "calibrated-vernier":
    case "guardband-tray":
    case "free-culture-tray":
    case "quantized-ledger":
    case "honest-reality-tray":
      return <AtelierExample id={id} />;
    default:
      throw new Error(`Missing example for ${id}`);
  }
}
