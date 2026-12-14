const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { buildSync } = require("esbuild");
const { readFileSync } = require("node:fs");
const { dirname, join } = require("node:path");

function inlineCss(file) {
  return readFileSync(file, "utf8").replace(/^@import\s+"\.\/([^"]+)";$/gm, (_, imported) =>
    inlineCss(join(dirname(file), imported)),
  );
}

const css = inlineCss(join(process.cwd(), "design/styles/ui.css"));

const bundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    sourcefile: "honesty-fencing-fixture.jsx",
    loader: "jsx",
    contents: `
      import React, { useState } from "react";
      import { createRoot } from "react-dom/client";
      import { Yogurt, Stack, Button, ConfirmDialog, Receipt } from "./packages/web/dist/index.js";
      import { ApprovalFolio } from "./packages/web/dist/agent-kit.js";
      import { RunInspector } from "./packages/recipes/run-inspector/web.tsx";
      import { WorkDirection } from "./packages/recipes/work-direction/web.tsx";
      import { AttentionInbox } from "./packages/recipes/attention-inbox/web.tsx";
      import { ProjectAccess } from "./packages/recipes/project-access/web.tsx";
      import { DecisionReview } from "./packages/recipes/decision-review/web.tsx";
      import { CollectionBrowser } from "./packages/recipes/collection-browser/web.tsx";

      function HonestyProbe() {
        const [lookupCount, setLookupCount] = useState(0);
        const [receiptPending, setReceiptPending] = useState(true);
        const [selectedRun, setSelectedRun] = useState("run-1");

        const [confirmOpen, setConfirmOpen] = useState(false);
        const [confirmShouldFail, setConfirmShouldFail] = useState(true);
        const [confirmSuccessCount, setConfirmSuccessCount] = useState(0);

        const [folioRev, setFolioRev] = useState("r1");
        const [folioLog, setFolioLog] = useState([]);
        const resolversRef = React.useRef({});

        const [inboxRev, setInboxRev] = useState("rev-1");
        const [accessRev, setAccessRev] = useState("a1");
        const [inviteFail, setInviteFail] = useState(true);
        const [discardMismatchCount, setDiscardMismatchCount] = useState(0);
        const [decisionLookupCount, setDecisionLookupCount] = useState(0);

        const runs = [
          {
            id: "run-1",
            title: "Audit trace",
            state: "failed",
            canRetry: true,
            steps: [
              { id: "s1", title: "Step complete", state: "complete" },
              { id: "s2", title: "Step omitted" },
              { id: "s3", title: "Step flagged", state: "flagged" },
              { id: "s4", title: "Step failed", state: "failed", detail: "boom" },
            ],
          },
          {
            id: "run-empty-fail",
            title: "Immediate failure",
            state: "failed",
            canRetry: true,
            steps: [],
          },
          {
            id: "run-queued",
            title: "Queued run",
            state: "queued",
            steps: [{ id: "q1", title: "Waiting worker" }],
          },
        ];

        return (
          <Yogurt appearance="light">
            <Stack gap={16}>
              <section data-test="receipt-unknown">
                <Receipt
                  record={{ id: "req-unk", state: "unknown", description: "Still waiting." }}
                  pending={receiptPending}
                  onLookup={() => setLookupCount((n) => n + 1)}
                />
                <Button size="compact" data-test="toggle-receipt-pending" onClick={() => setReceiptPending((v) => !v)}>
                  Toggle pending
                </Button>
                <output data-test="receipt-lookups">{lookupCount}</output>
              </section>

              <section data-test="receipt-confirmed">
                <Receipt
                  record={{ id: "req-ok", state: "confirmed", description: "Done." }}
                  onLookup={() => setLookupCount((n) => n + 1)}
                />
              </section>

              <section data-test="run-inspector">
                <RunInspector
                  runs={runs}
                  selectedId={selectedRun}
                  onSelect={setSelectedRun}
                  onRetry={() => {}}
                />
              </section>

              <section data-test="confirm-async">
                <Button size="compact" data-test="open-confirm" onClick={() => setConfirmOpen(true)}>
                  Open async confirm
                </Button>
                <Button size="compact" data-test="toggle-confirm-fail" onClick={() => setConfirmShouldFail(false)}>
                  Allow confirm
                </Button>
                <output data-test="confirm-success">{confirmSuccessCount}</output>
                <ConfirmDialog
                  open={confirmOpen}
                  onOpenChange={setConfirmOpen}
                  decision={{
                    id: "d1",
                    revision: "r1",
                    title: "Publish release?",
                    consequence: "Publishes artifacts.",
                    confirmLabel: "Publish",
                    available: true,
                  }}
                  onConfirm={() =>
                    new Promise((resolve, reject) => {
                      setTimeout(() => {
                        if (confirmShouldFail) reject(new Error("Registry locked"));
                        else {
                          setConfirmSuccessCount((n) => n + 1);
                          resolve();
                        }
                      }, 40);
                    })
                  }
                />
              </section>

              <section data-test="stale-folio">
                <ApprovalFolio
                  id="f-stale"
                  revision="r1"
                  title="Stale folio"
                  consequence="Cannot approve or reject stale."
                  reversibility="reversible"
                  source="Policy"
                  asOf="10:00Z"
                  stale
                  onApprove={() => {}}
                  onReject={() => {}}
                />
              </section>

              <section data-test="scoped-folio">
                <ApprovalFolio
                  id="f-scope"
                  revision={folioRev}
                  title="Scoped folio"
                  consequence="Rev scoped."
                  reversibility="reversible"
                  source="Policy"
                  asOf="10:00Z"
                  onApprove={({ revision }) =>
                    new Promise((resolve) => {
                      setFolioLog((prev) => [...prev, "start:" + revision]);
                      resolversRef.current[revision] = () => {
                        setFolioLog((prev) => [...prev, "end:" + revision]);
                        resolve();
                      };
                    })
                  }
                />
                <Button size="compact" data-test="bump-folio-rev" onClick={() => setFolioRev("r2")}>
                  Bump folio rev
                </Button>
                <Button size="compact" data-test="back-folio-r1" onClick={() => setFolioRev("r1")}>
                  Back to r1
                </Button>
                <Button size="compact" data-test="resolve-r1" onClick={() => resolversRef.current.r1?.()}>
                  Resolve r1
                </Button>
                <output data-test="folio-log">{folioLog.join(",")}</output>
              </section>

              <section data-test="direction-stale">
                <WorkDirection
                  title="Brief rule"
                  label="Rule text"
                  observed={{ objectId: "obj-1", revision: "rev-2", value: "New rule" }}
                  draft={{ objectId: "obj-1", revision: "rev-1", value: "My edit" }}
                  scope="Applies to morning brief."
                  error="Save failed: conflict"
                  onChange={() => {}}
                  onDiscard={() => {}}
                  onSave={() => {}}
                />
              </section>

              <section data-test="direction-mismatch">
                <WorkDirection
                  title="Mismatched"
                  label="Rule text"
                  observed={{ objectId: "obj-2", revision: "rev-1", value: "A" }}
                  draft={{ objectId: "obj-1", revision: "rev-1", value: "B" }}
                  scope="Scope"
                  onChange={() => {}}
                  onDiscard={() => setDiscardMismatchCount((n) => n + 1)}
                  onSave={() => {}}
                />
                <output data-test="mismatch-discard">{discardMismatchCount}</output>
              </section>

              <section data-test="attention-inbox">
                <AttentionInbox
                  items={[
                    {
                      id: "att-1",
                      kind: "review",
                      title: "Approve feed",
                      detail: "Needs review",
                      time: "1m ago",
                      state: "waiting",
                      unread: true,
                      attention: true,
                      review: {
                        revision: inboxRev,
                        consequence: "Enables feed.",
                        confirmLabel: "Approve feed",
                        available: true,
                      },
                    },
                  ]}
                  onReview={() => Promise.reject(new Error("Feed gate busy"))}
                />
                <Button size="compact" data-test="bump-inbox-rev" onClick={() => setInboxRev("rev-2")}>
                  Bump inbox rev
                </Button>
              </section>

              <section data-test="project-access">
                <ProjectAccess
                  project={{ id: "p1", name: "Core" }}
                  revision={accessRev}
                  members={[
                    { id: "u1", name: "Ari", role: "owner" },
                    { id: "u2", name: "Sol", role: "edit" },
                  ]}
                  onInvite={() =>
                    inviteFail ? Promise.reject(new Error("Invite rejected")) : Promise.resolve()
                  }
                  onRemove={() => {}}
                />
                <Button size="compact" data-test="bump-access-rev" onClick={() => setAccessRev("a2")}>
                  Bump access rev
                </Button>
                <Button size="compact" data-test="allow-invite" onClick={() => setInviteFail(false)}>
                  Allow invite
                </Button>
              </section>

              <section data-test="decision-review-held">
                <DecisionReview
                  title="Hold release"
                  facts={[{ id: "f1", label: "Source", value: "REG-04" }]}
                  observation={{ source: "Register", asOf: "08:15Z", status: "verified" }}
                  decision={{
                    id: "dr-1",
                    revision: "r1",
                    title: "Hold release?",
                    consequence: "Holds release.",
                    confirmLabel: "Confirm",
                    available: true,
                  }}
                  state="held"
                  result="On hold"
                  receipt={{ id: "rc-1", state: "unknown", description: "Pending upstream." }}
                  onConfirm={() => {}}
                  onLookup={() => setDecisionLookupCount((n) => n + 1)}
                />
                <output data-test="decision-lookups">{decisionLookupCount}</output>
              </section>

              <section data-test="collection-single">
                <CollectionBrowser
                  title="Views"
                  records={[{ id: "v1", title: "Overview", detail: "Main view" }]}
                  onOpen={() => {}}
                />
              </section>

              <section data-test="collection-archived-only">
                <CollectionBrowser
                  title="Snapshots"
                  itemLabel={{ singular: "snapshot", plural: "snapshots" }}
                  records={[{ id: "s1", title: "Q1 freeze", detail: "Archived", archived: true }]}
                  onOpen={() => {}}
                />
              </section>
            </Stack>
          </Yogurt>
        );
      }

      createRoot(document.getElementById("root")).render(<HonestyProbe />);
    `,
  },
  bundle: true,
  format: "iife",
  write: false,
  jsx: "automatic",
  target: "es2022",
  alias: {
    "@openboa/yogurt": join(process.cwd(), "packages/web/dist/index.js"),
  },
  define: { "process.env.NODE_ENV": '"production"' },
}).outputFiles[0].text;

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on("pageerror", (err) => {
      errors.push(String(err));
      console.error("PAGEERROR:", err);
    });
    page.on("console", (msg) => {
      if (msg.type() === "error") console.error("CONSOLE:", msg.text());
    });
    await page.setContent(
      `<!doctype html><html><head><style>${css}</style></head><body><div id="root"></div></body></html>`,
    );
    await page.addScriptTag({ content: bundle });
    await page.locator('[data-test="receipt-unknown"]').waitFor();

    // 1. Issue #28 part 2: Receipt pending suppresses HonestRealityTray lookup clicks; confirmed omits lookup
    const unkTrayBtn = page.locator('[data-test="receipt-unknown"] .yg-reality-tray button');
    assert.equal(
      await unkTrayBtn.isDisabled(),
      true,
      "Pending unknown Receipt must disable lookup",
    );
    await page.locator('[data-test="toggle-receipt-pending"]').click();
    assert.equal(await unkTrayBtn.isDisabled(), false);
    await unkTrayBtn.click();
    assert.equal(await page.locator('[data-test="receipt-lookups"]').textContent(), "1");
    assert.equal(
      await page
        .locator('[data-test="receipt-confirmed"] button', { hasText: /Look up original/ })
        .count(),
      0,
      "Confirmed Receipt must not show Look up original",
    );

    // 2. Issue #28 part 1: RunInspector honest step mapping, non-disconnected failure, single Retry, empty-step tray
    const runSec = page.locator('[data-test="run-inspector"]');
    const countsText = await runSec.locator(".yg-execution-timeline-counts").textContent();
    assert.match(countsText, /1\/4 done/, `Expected 1/4 done, got ${countsText}`);
    assert.match(countsText, /1 failed/);
    assert.match(countsText, /1 flagged/);
    assert.match(countsText, /1 unreported/);
    assert.equal(
      await runSec.locator('.yg-tool-step[data-state="unknown"]').count(),
      1,
      "Omitted TraceEvent.state must map to unknown",
    );
    assert.equal(
      await runSec.locator('.yg-tool-step[data-state="flagged"]').count(),
      1,
      "Flagged TraceEvent.state must map to flagged (not cancelled)",
    );
    const runText = await runSec.textContent();
    assert.doesNotMatch(runText, /Telemetry stream disconnected/);
    assert.match(runText, /Run failed/);
    assert.equal(
      await runSec.getByRole("button", { name: /Retry/ }).count(),
      1,
      "RunInspector must show a single Retry run action",
    );
    await runSec.getByText("Immediate failure").click();
    await runSec.locator(".yg-reality-tray").waitFor();
    await runSec.getByText("Queued run").click();
    assert.equal(
      await runSec.locator(".yg-execution-timeline").getAttribute("data-stream"),
      "queued",
    );

    // 3. ConfirmDialog async rejection stays open & surfaces alert; closes on resolve
    await page.locator('[data-test="open-confirm"]').click();
    const dialog = page.getByRole("alertdialog");
    await dialog.waitFor({ state: "visible" });
    await dialog.getByRole("button", { name: "Publish" }).click();
    await dialog.getByRole("alert").waitFor({ state: "visible" });
    assert.match(await dialog.getByRole("alert").textContent(), /Registry locked/);
    await page.evaluate(() => document.querySelector('[data-test="toggle-confirm-fail"]').click());
    await dialog.getByRole("button", { name: "Publish" }).click();
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await page.locator('[data-test="confirm-success"]').textContent(), "1");

    // 4. ApprovalFolio stale disables Reject; revision-scoped submitting lock
    const staleReject = page
      .locator('[data-test="stale-folio"]')
      .getByRole("button", { name: "Reject" });
    assert.equal(await staleReject.isDisabled(), true, "Stale ApprovalFolio must disable Reject");
    const scopedApprove = page
      .locator('[data-test="scoped-folio"]')
      .getByRole("button", { name: "Approve" });
    await scopedApprove.click();
    assert.equal(await scopedApprove.isDisabled(), true, "In-flight r1 Approve must lock");
    await page.locator('[data-test="bump-folio-rev"]').click();
    assert.equal(
      await scopedApprove.isDisabled(),
      false,
      "Switching to r2 must not inherit r1 lock",
    );
    await scopedApprove.click();
    assert.equal(await scopedApprove.isDisabled(), true, "In-flight r2 Approve must lock");
    await page.locator('[data-test="back-folio-r1"]').click();
    assert.equal(
      await scopedApprove.isDisabled(),
      true,
      "Switching back to r1 while r1 is still in-flight must keep r1 locked",
    );
    await page.locator('[data-test="resolve-r1"]').click();
    await page.waitForTimeout(30);
    assert.equal(await scopedApprove.isDisabled(), false, "Resolving r1 should unlock r1");
    await page.locator('[data-test="bump-folio-rev"]').click();
    assert.equal(await scopedApprove.isDisabled(), true, "Completing r1 must not unlock r2");

    // 5. WorkDirection readOnly when stale, shows observed revision & independent error, mismatch Discard
    const staleDir = page.locator('[data-test="direction-stale"]');
    assert.equal(await staleDir.getByRole("textbox").getAttribute("readonly"), "");
    assert.match(await staleDir.textContent(), /current rev-2/);
    assert.match(await staleDir.textContent(), /Save failed: conflict/);
    await page
      .locator('[data-test="direction-mismatch"]')
      .getByRole("button", { name: "Discard" })
      .click();
    assert.equal(await page.locator('[data-test="mismatch-discard"]').textContent(), "1");

    // 6. AttentionInbox keeps ConfirmDialog mounted with stale warning + singular count
    assert.equal(
      (
        await page.locator('[data-test="attention-inbox"] .yg-section-line .yg-badge').textContent()
      ).trim(),
      "1 item",
    );
    await page
      .locator('[data-test="attention-inbox"]')
      .getByRole("button", { name: /Review Approve feed/ })
      .click();
    const attDialog = page.getByRole("alertdialog");
    await attDialog.waitFor({ state: "visible" });
    await attDialog.getByRole("button", { name: "Approve feed" }).click();
    await attDialog.getByRole("alert").waitFor({ state: "visible" });
    assert.match(
      await attDialog.getByRole("alert").textContent(),
      /Feed gate busy/,
      "AttentionInbox must forward async onReview rejection to ConfirmDialog",
    );
    await page.evaluate(() => document.querySelector('[data-test="bump-inbox-rev"]').click());
    await attDialog.getByText(/This decision changed/).waitFor({ state: "visible" });
    assert.equal(await attDialog.getByRole("button", { name: "Approve feed" }).isDisabled(), true);
    await attDialog.getByRole("button", { name: "Cancel" }).click();
    await attDialog.waitFor({ state: "hidden" });

    // 7. ProjectAccess preserves email + surfaces alert on rejected invite & keeps ConfirmDialog mounted on stale rev
    const accessSec = page.locator('[data-test="project-access"]');
    const emailInput = accessSec.getByRole("textbox", { name: "Email" });
    await emailInput.fill("alex@openboa.ai");
    await accessSec.getByRole("button", { name: "Invite", exact: true }).click();
    await accessSec.getByRole("alert").waitFor({ state: "visible" });
    assert.match(
      await accessSec.getByRole("alert").textContent(),
      /Invite rejected/,
      "ProjectAccess must surface rejected invite errors via role=alert",
    );
    assert.equal(
      await emailInput.inputValue(),
      "alex@openboa.ai",
      "Rejected invite must not wipe email",
    );
    await page.locator('[data-test="allow-invite"]').click();
    await accessSec.getByRole("button", { name: "Invite", exact: true }).click();
    await page.waitForTimeout(40);
    assert.equal(await emailInput.inputValue(), "", "Resolved invite should clear email");
    assert.equal(await accessSec.getByRole("alert").count(), 0, "Resolved invite clears alert");
    await accessSec.getByRole("button", { name: "Actions for Sol" }).click();
    await page.getByRole("menuitem", { name: "Remove" }).click();
    const rmDialog = page.getByRole("alertdialog");
    await rmDialog.waitFor({ state: "visible" });
    await page.evaluate(() => document.querySelector('[data-test="bump-access-rev"]').click());
    await rmDialog.getByText(/This decision changed/).waitFor({ state: "visible" });
    assert.equal(await rmDialog.getByRole("button", { name: "Remove access" }).isDisabled(), true);
    await rmDialog.getByRole("button", { name: "Cancel" }).click();

    // 8. DecisionReview honest held tone + onLookup forwarding + CollectionBrowser singular count
    const heldStatus = page.locator('[data-test="decision-review-held"] .yg-status');
    assert.equal(await heldStatus.getAttribute("data-tone"), "warning");
    await page.locator('[data-test="decision-review-held"] .yg-reality-tray button').click();
    assert.equal(await page.locator('[data-test="decision-lookups"]').textContent(), "1");
    assert.equal(
      (
        await page
          .locator('[data-test="collection-single"] .yg-section-line .yg-badge')
          .textContent()
      ).trim(),
      "1 view",
    );
    const archivedSec = page.locator('[data-test="collection-archived-only"]');
    await archivedSec.getByText("No active snapshots", { exact: true }).waitFor();
    await archivedSec.getByText(/1 archived snapshot hidden by filter/).waitFor();
    await archivedSec.getByRole("searchbox", { name: "Find a snapshot" }).fill("Q1");
    await archivedSec.getByText("No active snapshots match “Q1”", { exact: true }).waitFor();
    await archivedSec.getByRole("button", { name: "Show archived" }).click();
    await archivedSec.getByText("Q1 freeze", { exact: true }).waitFor();

    assert.deepEqual(errors, [], `Unexpected page errors: ${errors.join("; ")}`);
    console.log("Honesty, confirmation fencing, and Issue #28 regression suite passed.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
