import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ActionMenu,
  AgentMesh,
  AgentRelay,
  ApprovalFolio,
  Badge,
  BudgetGuardband,
  CalibratedVernier,
  CausalShutter,
  Chart,
  Combobox,
  Composer,
  ConfirmDialog,
  Dialog,
  DiffViewer,
  ExecutionTimeline,
  GuardbandTray,
  HoldButton,
  Heading,
  Surface,
  KineticGlyph,
  Legend,
  Link,
  MarkdownView,
  Message,
  Meter,
  MetricCard,
  Progress,
  ProjectMark,
  RadioGroup,
  SegmentedControl,
  Select,
  Skeleton,
  StreamingReply,
  Switch,
  Transcript,
  Tree,
  Yogurt,
  parseUnifiedDiff,
} from "@openboa/yogurt";
import { describeOpticalOperator } from "./packages/web/src/foundation/optical.ts";
import { DetailInk } from "./packages/web/src/patterns/detail-ink.tsx";

const opticalChecks = {
  dot: describeOpticalOperator("·", 10, 10, 2.65),
  plus: describeOpticalOperator("+", 10, 10, 2.65),
  zero: describeOpticalOperator("0", 10, 10, 2.65),
};

function buildDeepTree(depth) {
  if (depth === 0) return { id: "leaf-0", label: "Leaf 0" };
  return { id: "node-" + depth, label: "Node " + depth, children: [buildDeepTree(depth - 1)] };
}

const cyclicNodes = [
  {
    id: "root",
    label: "Root",
    children: [
      { id: "child", label: "Child", children: [{ id: "root", label: "Cycle Back" }] },
      buildDeepTree(38),
    ],
  },
];

const BS = String.fromCharCode(92);
const diffSamples = [
  'diff --git "a/old name.ts" "b/new name.ts"\n@@ -1 +1 @@\n-a\n+b',
  'diff --git a/plain.ts "b/quoted name.ts"\n@@ -1 +1 @@\n-a\n+b',
  'diff --git a/dir with space/file.ts b/dir with space/file.ts\n@@ -1 +1 @@\n-a\n+b',
  'diff --git "a/esc' + BS + BS + BS + '"q.ts" "b/esc' + BS + BS + BS + '"q.ts"\n@@ -1 +1 @@\n-a\n+b',
].join("\n");

const hugeDiff =
  "diff --git a/huge.ts b/huge.ts\n@@ -1,30000 +1,30000 @@\n" +
  Array.from({ length: 30000 }, (_, i) => "+line-" + i).join("\n");

const standalone252 = Array.from(
  { length: 252 },
  (_, i) => "--- a/file-" + i + ".ts\n+++ b/file-" + i + ".ts\n@@ -1 +1 @@\n-old\n+new",
).join("\n");

const parsedSample = parseUnifiedDiff(diffSamples);
const parsedHuge = parseUnifiedDiff(hugeDiff);
const parsedStandalone = parseUnifiedDiff(standalone252);
const hugeSparkline = Array.from({ length: 150000 }, (_, i) => i % 100);
const hugeMarkdown =
  "| Col A | Col B |\n| --- | --- |\n| 1 | 2 |\n\n" +
  Array.from({ length: 5200 }, (_, i) => "Line " + i).join("\n");

function Harness() {
  const [vernierVal, setVernierVal] = useState(Number.NaN);
  const [gbVal, setGbVal] = useState(0.2);
  const [overMaxGb, setOverMaxGb] = useState(150);
  const [budgetLimit, setBudgetLimit] = useState(100);
  const [budgetCalls, setBudgetCalls] = useState([]);
  const [fracBudget, setFracBudget] = useState(0.3);
  const [detailToggles, setDetailToggles] = useState(0);
  const [detailFocuses, setDetailFocuses] = useState(0);
  const [swatch, setSwatch] = useState("a");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [syncConfirms, setSyncConfirms] = useState(0);
  const [holdConfirms, setHoldConfirms] = useState(0);
  const [expandingChoice, setExpandingChoice] = useState("");
  const [comboVal, setComboVal] = useState("a");
  const [segDefault, setSegDefault] = useState("a");
  const [segRail, setSegRail] = useState("r1");
  const [railChanges, setRailChanges] = useState(0);

  return (
    <Yogurt appearance="light">
      <output data-test="compat-exports">
        {[
          AgentMesh,
          AgentRelay,
          ApprovalFolio,
          CausalShutter,
          DiffViewer,
          ExecutionTimeline,
          KineticGlyph,
          MarkdownView,
          Message,
          Select,
          StreamingReply,
          Switch,
          Transcript,
        ].every((fn) => typeof fn === "function")
          ? "ok"
          : "missing"}
      </output>
      <output data-test="diff-paths">
        {parsedSample.map((f) => f.oldPath + "->" + f.newPath).join("|")}
      </output>
      <output data-test="diff-cap">{String(parsedHuge[0]?.lines.length ?? 0)}</output>
      <output data-test="diff-standalone-last">
        {JSON.stringify({
          count: parsedStandalone.length,
          last: parsedStandalone[249]
            ? {
                oldPath: parsedStandalone[249].oldPath,
                newPath: parsedStandalone[249].newPath,
                added: parsedStandalone[249].added,
                lines: parsedStandalone[249].lines.length,
              }
            : null,
        })}
      </output>
      <output data-test="optical-union">
        {JSON.stringify({
          dotR: opticalChecks.dot.kind === "dot" ? opticalChecks.dot.r : -1,
          plusOk: opticalChecks.plus.kind === "path" && opticalChecks.plus.d.startsWith("M"),
          zeroOk: opticalChecks.zero.kind === "rect" && opticalChecks.zero.rectW > 0,
        })}
      </output>

      <section data-test="service-mark">
        <ProjectMark project="sourdough" face="geometric" entrySweep={false} />
      </section>

      <section data-test="vernier-nan">
        <CalibratedVernier
          label="Safe dial"
          value={vernierVal}
          min={0}
          max={10}
          step={0}
          onValueChange={setVernierVal}
        />
      </section>

      <section data-test="guardband-frac">
        <GuardbandTray
          label="Fractional guardband"
          value={gbVal}
          limit={0.2}
          max={0.3}
          step={0.1}
          onValueChange={setGbVal}
        />
        <output data-test="gb-val">{String(gbVal)}</output>
      </section>

      <section data-test="guardband-overmax">
        <GuardbandTray
          label="Over-max guardband"
          value={overMaxGb}
          limit={80}
          max={100}
          step={5}
          slots={Number.NaN}
          onValueChange={setOverMaxGb}
        />
        <output data-test="gb-overmax-val">{String(overMaxGb)}</output>
      </section>

      <section data-test="budget-guard">
        <BudgetGuardband
          label="Token cap"
          used={105}
          limit={budgetLimit}
          max={200}
          step={10}
          onLimitChange={(next) => {
            setBudgetCalls((prev) => [...prev, next]);
            setBudgetLimit(next);
          }}
        />
        <output data-test="budget-calls">{budgetCalls.join(",")}</output>
      </section>

      <section data-test="budget-frac">
        <BudgetGuardband
          label="Frac cap"
          used={0.3}
          limit={fracBudget}
          max={0.3}
          step={0.1}
          onLimitChange={setFracBudget}
        />
      </section>

      <section data-test="composer-chips">
        <Composer
          value=""
          onValueChange={() => {}}
          onSend={() => {}}
          contextChips={[
            { id: "c1", label: "Small note", tokens: 42 },
            { id: "c2", label: "Boundary", tokens: 999.6 },
            { id: "c3", label: "Large spec", tokens: 1500 },
            { id: "c4", label: "Unknown", tokens: Number.NaN },
            { id: "c5", label: "Negative", tokens: -12 },
          ]}
        />
      </section>

      <section data-test="links">
        <Link href="https://openboa.ai" target="_blank">
          External
        </Link>
        <Link href="https://openboa.ai" target="_BLANK" rel="NoOpener external" emphasis="soft">
          External Action
        </Link>
      </section>

      <section data-test="legends">
        <Legend label="Zero" seriesIndex={0} />
        <Legend label="Neg" seriesIndex={-5} />
        <Legend label="NaN" seriesIndex={Number.NaN} />
      </section>

      <section data-test="chart-aligned">
        <Chart
          title="Aligned latency"
          series="A"
          unit="ms"
          points={[]}
          source="Metrics"
          asOf="12:00Z"
          seriesList={[
            {
              id: "a",
              label: "Primary",
              points: [
                { id: "t1", label: "10:00", value: 10 },
                { id: "t2", label: "10:05", value: 20 },
              ],
            },
            {
              id: "time",
              label: "Sparse",
              points: [{ id: "t2", label: "10:05", value: 99 }],
            },
          ]}
        />
      </section>

      <section data-test="meter-overflow">
        <Meter
          label="Storage"
          used={50}
          capacity={100}
          unit="GB"
          categories={[
            { id: "logs", label: "Logs", amount: 40 },
            { id: "cache", label: "Cache", amount: 40 },
          ]}
        />
      </section>

      <section data-test="meter-single-float">
        <Meter
          label="Float residue"
          used={1}
          capacity={100}
          unit="GB"
          categories={[{ id: "only", label: "Only", amount: 49 }]}
        />
      </section>

      <section data-test="tree-cyclic">
        <Tree label="Cyclic files" items={cyclicNodes} defaultExpanded={["root", "child"]} />
      </section>

      <section data-test="detail-ink">
        <DetailInk
          summary={<summary>Inspect</summary>}
          onToggle={() => setDetailToggles((n) => n + 1)}
          onFocusCapture={() => setDetailFocuses((n) => n + 1)}
        >
          <button type="button">Inner action</button>
        </DetailInk>
        <output data-test="detail-toggles">{detailToggles}</output>
        <output data-test="detail-focuses">{detailFocuses}</output>
      </section>

      <Surface gap={12} data-test="public-surface">
        <Link href="#example" presentation="block">
          <Heading level={2} variant="card">Project overview</Heading>
        </Link>
        <Progress label="Reviewed" value={2} max={4} presentation="dots" segments={4} />
      </Surface>

      <section data-test="swatch-radio">
        <RadioGroup
          label="Swatches"
          presentation="swatches"
          columns={4}
          value={swatch}
          onValueChange={setSwatch}
          options={[
            { id: "a", label: "A", color: "#c24740", accessibleLabel: "Red" },
            { id: "b", label: "B", color: "#e27d31", accessibleLabel: "Orange" },
          ]}
        />
      </section>

      <section data-test="diff-truncated-viewer">
        <DiffViewer diff={standalone252} />
      </section>

      <section data-test="dialog-safe">
        <button type="button" data-test="open-dlg" onClick={() => setDialogOpen(true)}>
          Open dialog
        </button>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title="Safe modal">
          <p>Body</p>
        </Dialog>
      </section>

      <section data-test="feedback-nan">
        <Badge aria-label="3 unread">3</Badge>
        <Progress label="Segmented NaN" value={50} presentation="segmented" segments={Number.NaN} />
        <Skeleton label="Loading rows" lines={Number.NaN} />
      </section>

      <section data-test="chart-i18n">
        <Chart
          title="Regional latency"
          series="Default"
          unit="ms"
          locale="de-DE"
          emptyLabel="Pending"
          points={[
            { id: "p1", label: "09:00", value: 1200 },
            { id: "p2", label: "09:05", value: null },
            { id: "p3", label: "09:10", value: 2400 },
          ]}
          source="Edge"
          asOf="09:10Z"
        />
        <Chart
          title="Empty telemetry"
          series="Idle"
          unit="ms"
          emptyLabel="No telemetry"
          points={[{ id: "e1", label: "09:00", value: null }]}
          source="Edge"
          asOf="09:10Z"
        />
        <Chart
          title="Multi sparkline"
          series="Fallback"
          unit="ms"
          presentation="sparkline"
          points={[]}
          seriesList={[
            { id: "s1", label: "Alpha", points: [{ id: "t1", label: "1", value: 10 }, { id: "t2", label: "2", value: 20 }] },
            { id: "s2", label: "Beta", points: [{ id: "t1", label: "1", value: 5 }, { id: "t2", label: "2", value: 15 }] },
          ]}
          source="Edge"
          asOf="09:10Z"
        />
        <MetricCard label="Huge sparkline" value={99} sparkline={hugeSparkline} />
      </section>

      <section data-test="sync-confirm">
        <button type="button" data-test="open-sync-confirm" onClick={() => setConfirmOpen(true)}>
          Open sync confirm
        </button>
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          autoClose={false}
          decision={{
            id: "dec-sync",
            revision: "r1",
            title: "Sync step",
            consequence: "Applies the selected checkpoint immediately.",
            confirmLabel: "Apply sync",
            reversibility: "reversible",
            available: true,
          }}
          onConfirm={() => setSyncConfirms((n) => n + 1)}
        />
        <output data-test="sync-confirm-count">{syncConfirms}</output>
      </section>

      <section data-test="markdown-bounded">
        <MarkdownView content={hugeMarkdown} />
      </section>

      <section data-test="hold-lock">
        <HoldButton
          label="Commit release"
          onConfirm={() => setHoldConfirms((n) => n + 1)}
        />
        <output data-test="hold-confirm-count">{holdConfirms}</output>
      </section>

      <section data-test="expanding-menu-props">
        <ActionMenu
          label="Row actions"
          presentation="expanding"
          triggerEmphasis="quiet"
          align="end"
          items={[
            { id: "pin", label: "Pin workspace", checked: true },
            { id: "archive", label: "Archive", tone: "danger", separatorBefore: true },
            { id: "purge", label: "Purge locked", tone: "danger", disabled: true },
          ]}
          onSelect={setExpandingChoice}
        />
        <output data-test="expanding-choice">{expandingChoice}</output>
      </section>

      <section data-test="prop-contracts">
        <Combobox
          label="Invalid combo"
          invalid
          value={comboVal}
          onValueChange={setComboVal}
          options={[
            { id: "a", label: "Alpha" },
            { id: "b", label: "Beta" },
          ]}
        />
        <form data-test="seg-form" id="external-select-form">
          <SegmentedControl
            label="Default channel"
            name="default_channel"
            help="Pick default channel"
            error="Channel requires review"
            value={segDefault}
            onValueChange={setSegDefault}
            options={[
              { id: "a", label: "Alpha" },
              { id: "b", label: "Beta" },
            ]}
          />
          <SegmentedControl
            variant="rail"
            label="Rail channel"
            name="rail_channel"
            help="Pick rail channel"
            error="Rail conflict"
            value={segRail}
            onValueChange={(next) => {
              setSegRail(next);
              setRailChanges((n) => n + 1);
            }}
            options={[
              { id: "r1", label: "Trace", index: "01" },
              { id: "r2", label: "Diff", index: "02" },
              { id: "r3", label: "Audit", index: "03" },
            ]}
          />
        </form>
        <Select
          label="External select"
          name="ext_country"
          form="external-select-form"
          autoComplete="country"
          defaultValue="kr"
          options={[
            { id: "kr", label: "Korea" },
            { id: "us", label: "United States" },
          ]}
        />
        <output data-test="rail-changes">{railChanges}</output>
        <output data-test="rail-value">{segRail}</output>
      </section>
    </Yogurt>
  );
}

createRoot(document.getElementById("root")).render(<Harness />);
