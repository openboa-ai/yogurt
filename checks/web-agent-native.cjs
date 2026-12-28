const assert = require("node:assert/strict");
const { join } = require("node:path");
const { chromium } = require("playwright-core");
const { buildSync } = require("esbuild");

const ROOT = join(__dirname, "..");

const fullCss = buildSync({
  stdin: {
    resolveDir: ROOT,
    loader: "css",
    contents: `
      @import "./design/styles/core.css";
      @import "./design/styles/agent-kit.css";
    `,
  },
  bundle: true,
  write: false,
  loader: { ".woff2": "dataurl" },
}).outputFiles[0].text;

const bundle = buildSync({
  stdin: {
    resolveDir: ROOT,
    sourcefile: "slice5-agent-native-fixture.jsx",
    loader: "jsx",
    contents: `
      import React, { useState } from "react";
      import { createRoot } from "react-dom/client";
      import { Yogurt, Stack, ConfirmDialog } from "./packages/web/dist/index.js";
      import {
        AgentMesh,
        FleetStrip,
        ExecutionTimeline,
        ProvenanceBadge,
        ContextScopeBar,
        BudgetGuardband,
        ApprovalFolio,
        StreamingReply,
        DiffViewer,
        Composer,
        Receipt,
        WorkEvent,
        LivingCultureAvatar,
      } from "./packages/web/dist/agent-kit.js";

      const SAMPLE_DIFF = [
        "diff --git a/src/policy.ts b/src/policy.ts",
        "--- a/src/policy.ts",
        "+++ b/src/policy.ts",
        "@@ -10,3 +10,4 @@ export function gate(used: number, max: number) {",
        "-  return used > max ? 'warn' : 'ok';",
        "+  return used > max ? 'halt' : 'ok';",
        " }",
      ].join("\\n");

      function PulseProbe() {
        const [size, setSize] = useState(1);
        const [active, setActive] = useState(true);
        const [parallel, setParallel] = useState(true);
        const nodes = Array.from({length: size}, (_, i) => ({
          id: "p" + i, name: "Agent " + i, state: "ready"
        }));
        return (
          <div data-test="pulse">
            <button type="button" onClick={() => setSize(3)}>Small team</button>
            <button type="button" onClick={() => setSize(100)}>Expand team</button>
            <button type="button" onClick={() => setParallel(false)}>End peer review</button>
            <button type="button" onClick={() => setActive(false)}>Stop links</button>
            <AgentMesh variant="pulse" nodes={nodes} edges={[
              {id:"a", from:"p0", to:"p1", kind:"peer_review", active: active && parallel},
              {id:"f",from:"p0",to:"p1",kind:"delegation",active},
              {id:"b", from:"p0", to:"p12", kind:"delegation", active},
              {id:"c", from:"p3", to:"p0", kind:"blocker"},
              {id:"d", from:"p0", to:"missing", kind:"escalation", active:true},
              {id:"e", from:"p0", to:"p0", kind:"authority", active:true},
            ]} renderPeek={node => <span>Inspect {node.name}</span>} />
          </div>
        );
      }

      function Probe() {
        const [selectedRun, setSelectedRun] = useState("r1");
        const [openedEvent, setOpenedEvent] = useState("");
        const [retried, setRetried] = useState(0);
        const [resumed, setResumed] = useState(0);
        const [artifactOpened, setArtifactOpened] = useState("");
        const [hunks, setHunks] = useState({});
        const [draft, setDraft] = useState("Prioritize security tests first");
        const [steered, setSteered] = useState("");
        const [scopes, setScopes] = useState([
          { id: "c1", label: "src/policy.ts", kind: "file", tokens: 3200 },
          { id: "c2", label: "telemetry-cache", kind: "memory", tokens: 5000, stale: true },
        ]);
        const [limit, setLimit] = useState(80);
        const [sessionLimit, setSessionLimit] = useState(100);
        const [autoContinue, setAutoContinue] = useState(false);
        const [receipt, setReceipt] = useState(null);
        const [holdDialogOpen, setHoldDialogOpen] = useState(false);
        const [inspectedChip, setInspectedChip] = useState("");
        const [folioRev, setFolioRev] = useState("r1");
        const [folioApprovedRevs, setFolioApprovedRevs] = useState([]);

        return (
          <Yogurt appearance="light" data-slice5-root>
            <Stack gap={16}>
              {/* Moment 1: Quiet healthy FleetStrip vs Escalated FleetStrip */}
              <div data-test="fleet-healthy">
                <FleetStrip
                  label="Healthy fleet"
                  runs={[
                    { id: "r0", agentId: "arch-mandarin", name: "Builder", roleLabel: "Build", state: "working", summary: "Compiling SDK" },
                  ]}
                />
              </div>
              <div data-test="fleet-escalated">
                <FleetStrip
                  label="Live fleet"
                  selectedRunId={selectedRun}
                  onSelectRun={setSelectedRun}
                  runs={[
                    { id: "r1", agentId: "arch-mandarin", name: "Builder", roleLabel: "Build", state: "working", summary: "Running tests" },
                    { id: "r2", agentId: "pear-slate", name: "Releaser", roleLabel: "Release", state: "waiting", summary: "Needs approval", needsAction: true },
                  ]}
                />
                <span data-test="selected-run">{selectedRun}</span>
              </div>

              {/* Moment 2: ExecutionTimeline + StreamingReply + Interactive Hunk DiffViewer + ProvenanceBadge */}
              <ExecutionTimeline
                label="Run #77"
                streamState="disconnected"
                onRetryStream={() => setRetried((n) => n + 1)}
                onOpenArtifact={setArtifactOpened}
                steps={[
                  {
                    id: "s1",
                    title: "Run policy suite",
                    tool: "npm.test",
                    state: "done",
                    duration: "240ms",
                    exitCode: 0,
                    stdout: "All 12 policy guards passed.",
                    detail: <a href="#reconnect-notes">Reconnect project notes</a>,
                    artifacts: [{ id: "art-9", label: "policy.log", kind: "log" }],
                    source: "ci-runner",
                    asOf: "14:00 UTC",
                  },
                  {
                    id: "s2",
                    title: "Ping sensor hub",
                    state: "done",
                    source: "sensor-bus",
                    asOf: "14:01 UTC",
                  },
                ]}
              />
              <span data-test="retry-count">{retried}</span>
              <span data-test="artifact-opened">{artifactOpened}</span>

              <StreamingReply
                format="markdown"
                active
                value={"## Verification summary\\nPolicy checks completed."}
                status="interrupted"
                provenance={{ source: "Worker-02", asOf: "14:01 UTC" }}
                onResume={() => setResumed((n) => n + 1)}
              />
              <span data-test="resume-count">{resumed}</span>
              <StreamingReply value="" status="streaming" provenance={{ source: "Test reports" }} />

              <DiffViewer
                diff={SAMPLE_DIFF}
                riskTier="high"
                provenance={{ source: "git", revision: "rev 7" }}
                hunkDecisions={hunks}
                onHunkDecision={(hunkId, next) => setHunks((prev) => ({ ...prev, [hunkId]: next }))}
              />

              <ProvenanceBadge source="Ledger" revision="rev 7" asOf="14:02 UTC" status="stale" />

              {/* Moment 3: Active-run SteerComposer + ContextScopeBar + BudgetGuardband */}
              <ContextScopeBar
                items={scopes}
                maxTokens={12000}
                onRemove={(id) => setScopes((prev) => prev.filter((item) => item.id !== id))}
              />
              <Composer
                value={draft}
                onValueChange={setDraft}
                onSend={() => {}}
                runState="running"
                onSteer={setSteered}
                onPause={() => {}}
                onFork={() => {}}
                onTakeover={() => {}}
                onStop={() => {}}
              />
              <span data-test="steered">{steered}</span>
              <BudgetGuardband
                used={60}
                limit={limit}
                max={120}
                autoContinue={autoContinue}
                onLimitChange={setLimit}
                onAutoContinueChange={setAutoContinue}
              />

              {/* Moment 4: ApprovalFolio (irreversible hold + stale lock) + Receipt */}
              <div data-test="stale-folio">
                <ApprovalFolio
                  id="dec-stale"
                  revision="4"
                  title="Drop staging snapshot"
                  consequence="Cannot be undone."
                  reversibility="irreversible"
                  source="Ops"
                  asOf="14:03 UTC"
                  stale
                  onApprove={() => {}}
                />
              </div>
              <div data-test="live-folio">
                <ApprovalFolio
                  id="dec-live"
                  revision="5"
                  title="Promote release 2.0"
                  consequence="Publishes package metadata."
                  reversibility="reversible"
                  source="Release Desk"
                  asOf="14:04 UTC"
                  receipt={receipt}
                  onApprove={({ id, revision }) =>
                    setReceipt({
                      id: id + "-r" + revision,
                      state: "confirmed",
                      description: "Release 2.0 promoted.",
                      source: "Release Desk",
                      revision,
                      asOf: "14:05 UTC",
                      facts: [{ id: "f1", label: "Version", value: "2.0.0" }],
                    })
                  }
                />
              </div>
              <div data-test="readonly-diff">
                <DiffViewer
                  diff={SAMPLE_DIFF}
                  hunkDecisions={{ "file-0-src/policy.ts:hunk-0": "accepted" }}
                />
              </div>
              <div data-test="overbudget-guardband">
                <BudgetGuardband
                  label="Over-budget guardband"
                  used={121}
                  limit={100}
                  max={120}
                  step={10}
                  onLimitChange={() => {}}
                />
              </div>
              <div data-test="adjustable-guardband">
                <BudgetGuardband
                  label="Session budget"
                  used={101}
                  limit={sessionLimit}
                  max={120}
                  unit="tok"
                  step={10}
                  onLimitChange={setSessionLimit}
                />
              </div>
              <div data-test="nan-guardband">
                <BudgetGuardband
                  label="Unavailable telemetry guardband"
                  used={Number.NaN}
                  limit={100}
                  max={120}
                  step={10}
                  onLimitChange={() => {}}
                />
              </div>
              <div data-test="failing-folio">
                <ApprovalFolio
                  id="dec-fail"
                  revision="2"
                  title="Sync staging flags"
                  consequence="Updates staging feature flags."
                  reversibility="reversible"
                  source="Policy Desk"
                  asOf="14:04 UTC"
                  onApprove={() => Promise.reject(new Error("Policy service unavailable"))}
                />
              </div>
              <button type="button" data-test="open-hold-dialog" onClick={() => setHoldDialogOpen(true)}>
                Open hold confirm
              </button>
              <ConfirmDialog
                open={holdDialogOpen}
                onOpenChange={setHoldDialogOpen}
                autoClose={false}
                commitment="hold"
                holdDurationMs={220}
                decision={{
                  id: "dec-hold-reject",
                  revision: "1",
                  title: "Purge cold archive",
                  consequence: "Irreversible archive deletion.",
                  reversibility: "irreversible",
                  confirmLabel: "Hold to purge",
                  available: true,
                }}
                onConfirm={() => Promise.reject(new Error("Archive lock busy"))}
              />
              <div data-test="plain-streaming">
                <StreamingReply
                  format="plain"
                  value={"**literal asterisks**"}
                  status="complete"
                  provenance={{ source: "PlainWorker", asOf: "14:02 UTC" }}
                />
              </div>
              <div data-test="partial-scope">
                <ContextScopeBar
                  label="Partial scope"
                  items={[
                    { id: "p1", label: "spec.md", tokens: 100 },
                    { id: "p2", label: "live-db" },
                  ]}
                  maxTokens={200}
                />
              </div>
              <div data-test="boundary-scope">
                <ContextScopeBar items={[{ id: "report", label: "Report", tokens: 1001 }]} maxTokens={1000} />
              </div>
              <div data-test="chip-inspect-composer">
                <Composer
                  label="Inspect chip composer"
                  value=""
                  onValueChange={() => {}}
                  onSend={() => {}}
                  contextChips={[
                    { id: "ch1", label: "brief.md", tokens: 1200, onInspect: () => setInspectedChip("ch1") },
                  ]}
                />
                <span data-test="inspected-chip">{inspectedChip}</span>
              </div>
              <div data-test="rev-change-folio">
                <button type="button" data-test="bump-rev" onClick={() => setFolioRev("r2")}>
                  Bump rev
                </button>
                <ApprovalFolio
                  id="dec-rev"
                  revision={folioRev}
                  title="Rotate signing key"
                  consequence="Rotates active key."
                  reversibility="irreversible"
                  source="KMS"
                  asOf="14:04 UTC"
                  onApprove={({ revision }) => setFolioApprovedRevs((prev) => [...prev, revision])}
                />
                <span data-test="folio-approved-revs">{folioApprovedRevs.join(",")}</span>
              </div>
              <Receipt
                record={{
                  id: "req-unknown-9",
                  state: "unknown",
                  description: "Awaiting ledger acknowledgement.",
                }}
              />
              <div data-test="work-log">
                <WorkEvent
                  variant="log"
                  actor={{ name: "Ari", avatar: <LivingCultureAvatar seed="ari" animated={false} /> }}
                  event={{
                    id: "sync-4",
                    kind: "artifact",
                    title: openedEvent ? "Rechecking sources" : "Reading sources",
                    detail: "One source unavailable",
                    state: "running",
                    time: "14:05:03",
                    dateTime: "2026-12-13T14:05:03Z",
                  }}
                  inlineMeta={<span>Build 43</span>}
                  actions={<button type="button" onClick={() => setOpenedEvent("")}>Reset row</button>}
                  onOpen={setOpenedEvent}
                />
                <WorkEvent variant="log" event={{id: "queued", kind: "routine", title: "Awaiting input"}} />
                <span data-test="opened-event">{openedEvent}</span>
              </div>
              <PulseProbe />
            </Stack>
          </Yogurt>
        );
      }

      createRoot(document.getElementById("root")).render(<Probe />);
    `,
  },
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  loader: { ".css": "empty", ".module.css": "empty" },
}).outputFiles[0].text;

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 960 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setContent(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${fullCss}</style></head><body><div id="root"></div></body></html>`,
    );
    await page.addScriptTag({ content: bundle });
    await page.locator("[data-slice5-root]").waitFor();

    // Moment 1: FleetStrip quiet vs escalated + popover run selection
    const healthyTrigger = page.locator('[data-test="fleet-healthy"] .yg-fleet-strip-trigger');
    assert.equal(
      await healthyTrigger.getAttribute("data-tone"),
      null,
      "Healthy fleet stays monochrome",
    );
    const escalatedTrigger = page.locator('[data-test="fleet-escalated"] .yg-fleet-strip-trigger');
    assert.equal(await escalatedTrigger.getAttribute("data-tone"), "warning");
    await escalatedTrigger.click();
    await page.getByRole("button", { name: /Releaser/ }).click();
    assert.equal(await page.locator('[data-test="selected-run"]').textContent(), "r2");

    // Moment 2: ExecutionTimeline disclosure + rich JSX detail + artifact + HonestRealityTray retry
    await page.getByText("Run policy suite").click();
    await page.getByText("All 12 policy guards passed.").waitFor({ state: "visible" });
    await page.getByRole("link", { name: "Reconnect project notes" }).waitFor({ state: "visible" });
    await page.getByRole("button", { name: /policy\.log/ }).click();
    assert.equal(await page.locator('[data-test="artifact-opened"]').textContent(), "art-9");
    await page
      .locator(".yg-execution-timeline .yg-reality-tray")
      .getByRole("button", { name: /Retry/ })
      .click();
    assert.equal(await page.locator('[data-test="retry-count"]').textContent(), "1");

    // Structured StreamingReply interrupted + Resume
    await page.getByText("Interrupted — partial output").waitFor();
    const waiting = page.locator('.yg-streaming-structured[data-status="streaming"]');
    assert.equal(await waiting.getAttribute("aria-busy"), "true");
    assert.equal(await waiting.locator(".yg-meta").textContent(), "Streaming response…");
    const interrupted = page.locator('.yg-streaming-structured[data-status="interrupted"]');
    assert.equal(await interrupted.getAttribute("aria-busy"), null);
    await page
      .locator(".yg-streaming-structured")
      .first()
      .getByRole("button", { name: "Resume" })
      .click();
    assert.equal(await page.locator('[data-test="resume-count"]').textContent(), "1");

    // Interactive Hunk DiffViewer accept/reject
    const acceptBtn = page
      .locator(".yg-diff-hunk-bar")
      .first()
      .getByRole("button", { name: "Accept" });
    await acceptBtn.click();
    assert.equal(await acceptBtn.getAttribute("aria-pressed"), "true");
    assert.equal(
      await page.locator(".yg-diff-hunk-bar").first().getAttribute("data-decision"),
      "accepted",
    );
    const rejectBtn = page
      .locator(".yg-diff-hunk-bar")
      .first()
      .getByRole("button", { name: "Reject" });
    await rejectBtn.click();
    assert.equal(
      await page.locator(".yg-diff-hunk-bar").first().getAttribute("data-decision"),
      "rejected",
    );

    // Read-only DiffViewer renders supplied hunkDecisions without callbacks
    const roHunkBar = page.locator('[data-test="readonly-diff"] .yg-diff-hunk-bar');
    assert.equal(
      await roHunkBar.count(),
      1,
      "Read-only hunkDecisions must render DiffHunkHeaderBar",
    );
    assert.equal(await roHunkBar.getAttribute("data-decision"), "accepted");
    assert.match(await roHunkBar.textContent(), /Accepted/);

    // Moment 3: ContextScopeBar token sum + chip removal + SteerComposer preserves draft
    const boundary = page.locator('[data-test="boundary-scope"]');
    const weight = boundary.locator(".yg-context-scope-weight");
    assert.equal(await weight.textContent(), "1,001 / 1,000 tok");
    assert.equal(await weight.getAttribute("data-over"), "true");
    assert.equal(await boundary.locator(".yg-context-scope-tok").textContent(), "1,001");
    assert.match(
      await page.locator(".yg-context-scope-weight").first().textContent(),
      /8\.2k \/ 12\.0k tok/,
    );
    await page.getByRole("button", { name: "Remove telemetry-cache" }).click();
    assert.match(
      await page.locator(".yg-context-scope-weight").first().textContent(),
      /3\.2k \/ 12\.0k tok/,
    );

    await page.locator(".yg-run-control-bar").getByRole("button", { name: "Steer" }).click();
    assert.equal(
      await page.locator('[data-test="steered"]').textContent(),
      "Prioritize security tests first",
    );
    assert.equal(
      await page.locator(".yg-composer textarea").first().inputValue(),
      "Prioritize security tests first",
      "Steering must preserve operator draft",
    );

    // BudgetGuardband binary gate toggle + over-budget ceiling guard
    const gate = page.locator(".yg-budget-guardband").first().getByRole("switch");
    assert.equal(await gate.getAttribute("aria-checked"), "false");
    await gate.click();
    assert.equal(await gate.getAttribute("aria-checked"), "true");

    const overBudget = page.locator('[data-test="overbudget-guardband"]');
    const adjustable = page.locator('[data-test="adjustable-guardband"]');
    const readout = adjustable.locator(".yg-vernier-readout");
    assert.equal(await readout.textContent(), "100");
    assert.equal(await adjustable.getByRole("slider").getAttribute("aria-valuenow"), "100");
    assert.equal(await adjustable.getByRole("button", { name: /Decrease/ }).isDisabled(), true);
    await adjustable.getByRole("button", { name: /Increase/ }).click();
    assert.equal(await readout.textContent(), "110");
    const overReadout = await overBudget.locator(".yg-vernier-readout").textContent();
    assert.equal(overReadout?.trim(), "100", "Over-budget ceiling must stay at 100, never 130");
    assert.equal(
      await overBudget.locator(".yg-vernier-readout").isDisabled(),
      true,
      "Over-budget ceiling editor must disable when no permitted ceiling remains",
    );
    assert.equal(
      await overBudget.getByRole("button", { name: /Decrease/ }).isDisabled(),
      true,
      "Over-budget Decrease step must be disabled",
    );

    const nanBudget = page.locator('[data-test="nan-guardband"]');
    assert.equal(
      (await nanBudget.locator(".yg-vernier-readout").textContent())?.trim(),
      "100",
      "Unavailable telemetry must not render NaN ceiling readout",
    );
    assert.equal(
      await nanBudget.locator(".yg-vernier-readout").isDisabled(),
      true,
      "Unavailable telemetry must disable budget ceiling editor",
    );

    // Moment 4: Stale irreversible ApprovalFolio locks Bayer HoldButton; live ApprovalFolio transitions to Receipt
    const staleHold = page
      .locator('[data-test="stale-folio"]')
      .getByRole("button", { name: /Hold to approve/ });
    assert.equal(await staleHold.isDisabled(), true, "Stale revision must lock HoldButton");
    await page.locator('[data-test="stale-folio"] .yg-reality-tray').waitFor();

    await page.locator('[data-test="live-folio"]').getByRole("button", { name: "Approve" }).click();
    await page.locator('[data-test="live-folio"] .yg-receipt').waitFor();
    assert.match(
      await page.locator('[data-test="live-folio"] .yg-receipt').textContent(),
      /dec-live-r5/,
    );

    // Failing non-hold ApprovalFolio catches rejection and renders visible alert
    const failingFolio = page.locator('[data-test="failing-folio"]');
    await failingFolio.getByRole("button", { name: "Approve" }).click();
    await failingFolio.getByRole("alert").waitFor();
    assert.match(await failingFolio.getByRole("alert").textContent(), /Policy service unavailable/);
    assert.equal(
      await failingFolio.getByRole("button", { name: "Approve" }).isDisabled(),
      false,
      "Failed non-hold ApprovalFolio must remain retryable",
    );

    // ConfirmDialog hold path awaits host promise and surfaces rejection instead of false success
    await page.locator('[data-test="open-hold-dialog"]').click();
    const holdConfirmBtn = page
      .getByRole("alertdialog")
      .getByRole("button", { name: /Hold to purge/ });
    await holdConfirmBtn.waitFor({ state: "visible" });
    await holdConfirmBtn.hover();
    await page.mouse.down();
    await page.waitForTimeout(360);
    await page.mouse.up();
    await page
      .getByRole("alertdialog")
      .getByText("Archive lock busy")
      .waitFor({ state: "visible" });
    assert.equal(await holdConfirmBtn.getAttribute("data-phase"), "error");
    await page.keyboard.press("Escape");

    // Lightweight ToolStep without output still exposes ProvenanceBadge
    await page.getByText("Ping sensor hub").click();
    await page.getByText("sensor-bus").waitFor({ state: "visible" });

    // Plain StreamingReply with metadata preserves literal asterisks (no Markdown bolding)
    assert.equal(
      await page.locator('[data-test="plain-streaming"] strong').count(),
      0,
      "format=plain must not parse Markdown when metadata is supplied",
    );
    assert.match(
      await page.locator('[data-test="plain-streaming"]').textContent(),
      /\*\*literal asterisks\*\*/,
    );

    // Partial ContextScopeBar marks missing token weights explicitly instead of silent zero
    const partialWeight = page.locator('[data-test="partial-scope"] .yg-context-scope-weight');
    assert.equal(await partialWeight.getAttribute("data-partial"), "true");
    assert.match(await partialWeight.textContent(), /100\+ \/ 200 tok · partial/);

    // Composer contextChip.onInspect invokes callback via accessible button
    await page
      .locator('[data-test="chip-inspect-composer"]')
      .getByRole("button", { name: /brief\.md/ })
      .click();
    assert.equal(await page.locator('[data-test="inspected-chip"]').textContent(), "ch1");

    // P1: ApprovalFolio resets in-progress HoldButton commitment when revision changes mid-hold
    const revHoldBtn = page
      .locator('[data-test="rev-change-folio"]')
      .getByRole("button", { name: /Hold to approve/ });
    await revHoldBtn.hover();
    await page.mouse.down();
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      document.querySelector('[data-test="bump-rev"]').click();
    });
    await page.waitForTimeout(1050);
    await page.mouse.up();
    assert.equal(
      await page.locator('[data-test="folio-approved-revs"]').textContent(),
      "",
      "Changing revision mid-hold must reset HoldButton instead of committing new revision",
    );

    // Unknown Receipt shows HonestRealityTray
    assert.equal(
      await page.locator(".yg-receipt .yg-reality-tray").count(),
      1,
      "Unknown Receipt must surface HonestRealityTray",
    );

    // Host-controlled activity rows expose real actors, actions and time even during a reveal.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const log = page.locator('[data-test="work-log"]');
    const passive = log.getByRole("article", { name: "Awaiting input" });
    assert.equal(await passive.locator("button,time,.yg-work-actor").count(), 0);
    assert.equal(await log.locator(".yg-shutter-veil").count(), 0);
    const entry = log.getByRole("article", { name: "Reading sources" });
    await entry.getByText("Ari").waitFor();
    assert.equal(await entry.locator("time").getAttribute("datetime"), "2026-12-13T14:05:03Z");
    await log.evaluate((node) => {
      const observer = new MutationObserver(() => {
        if (node.querySelector('.yg-causal-shutter[data-mode="optical"] .yg-shutter-veil')) {
          node.dataset.didReveal = "true";
          observer.disconnect();
        }
      });
      observer.observe(node, { childList: true, subtree: true });
    });
    await entry.getByRole("button", { name: "Open Reading sources" }).press("Enter");
    assert.equal(await log.locator('[data-test="opened-event"]').textContent(), "sync-4");
    const updated = log.getByRole("article", { name: "Rechecking sources" });
    for (const value of ["Ari", "14:05:03", "In progress", "Build 43", "One source unavailable"]) {
      await updated.getByText(value, { exact: true }).waitFor();
    }
    assert.equal(await log.getAttribute("data-did-reveal"), "true");
    await log.locator(".yg-shutter-veil").waitFor({ state: "detached" });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await updated.getByRole("button", { name: "Reset row" }).click();
    await entry.waitFor();
    assert.equal(await log.locator(".yg-shutter-veil").count(), 0);
    await log.evaluate((node) => {
      node.style.width = "256px";
    });
    assert(await entry.evaluate((node) => node.scrollWidth <= node.clientWidth + 1));
    const mesh = page.locator('[data-test="pulse"]');
    const buttons = mesh.locator(".yg-pulse-node");
    const waves = mesh.locator(".yg-pulse-wave");
    assert.equal(await buttons.count(), 1);
    assert.equal(await waves.count(), 0);
    const size = () => buttons.first().evaluate((node) => node.getBoundingClientRect().width);
    const solo = await size();
    await mesh.getByText("Small team").click();
    assert.equal(await buttons.count(), 3);
    const small = await size();
    await mesh.getByText("Expand team").click();
    assert.equal(await buttons.count(), 100);
    assert(solo > small && small > (await size()), "Art scales with team size in the same space");
    const span = () =>
      mesh.locator(".yg-pulse-field").evaluate((field) => {
        const nodes = [...field.querySelectorAll("button")].map((node) =>
          node.getBoundingClientRect(),
        );
        return (
          (Math.max(...nodes.map((node) => node.right)) -
            Math.min(...nodes.map((node) => node.left))) /
          field.clientWidth
        );
      });
    assert((await span()) > 0.85, "A large team uses the available width");
    assert.equal(
      await buttons.evaluateAll(
        (nodes) => new Set(nodes.map((n) => n.getAttribute("aria-label"))).size,
      ),
      100,
    );
    assert.equal(await waves.count(), 3);
    assert.equal(
      await waves.evaluateAll((paths) => new Set(paths.map((p) => p.getAttribute("d"))).size),
      3,
    );
    assert.equal(await waves.first().evaluate((el) => getComputedStyle(el).animationName), "none");
    await buttons.first().press("Enter");
    assert.equal(await buttons.first().getAttribute("aria-pressed"), "true");
    assert.equal(
      await buttons.first().evaluate((node) => getComputedStyle(node, "::after").content),
      "none",
      "Selecting a node should not add a second glyph",
    );
    await mesh.getByText("Inspect Agent 0", { exact: true }).waitFor();
    await mesh.getByText("Agent 0 → Agent 1 · peer review (active)", { exact: true }).waitFor();
    await mesh.getByText("Agent 3 → Agent 0 · blocker", { exact: true }).waitFor();
    await page.keyboard.press("ArrowRight");
    assert(await buttons.nth(1).evaluate((el) => el === document.activeElement));
    await page.keyboard.press("End");
    assert(await buttons.last().evaluate((el) => el === document.activeElement));
    await page.emulateMedia({ reducedMotion: "no-preference" });
    assert(
      await waves.evaluateAll((paths) => paths.every((path) => path.getAnimations().length === 1)),
    );
    await mesh.getByText("End peer review").click();
    assert.equal(await waves.count(), 2);
    await mesh.getByText("Stop links").click();
    assert.equal(await waves.count(), 0);
    await mesh.evaluate((el) => {
      el.style.width = "320px";
    });
    await page.waitForFunction(
      () => {
        const field = document.querySelector("[data-test=pulse] .yg-pulse-field");
        const box = field.getBoundingClientRect();
        const rects = Array.from(field.querySelectorAll("button"), (b) =>
          b.getBoundingClientRect(),
        );
        return rects.every(
          (r, i) =>
            r.left >= box.left - 0.5 &&
            r.right <= box.right + 0.5 &&
            rects
              .slice(i + 1)
              .every(
                (s) =>
                  Math.min(s.right, r.right) - Math.max(s.left, r.left) <= 0.5 ||
                  Math.min(s.bottom, r.bottom) - Math.max(s.top, r.top) <= 0.5,
              ),
        );
      },
      null,
      { timeout: 2500 },
    );
    assert.deepEqual(errors, [], `Page errors: ${errors.join("; ")}`);
    console.log("Yogurt 2.0 Slice 5 AI-Native Agent-OS primitives verified across all 4 moments.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
