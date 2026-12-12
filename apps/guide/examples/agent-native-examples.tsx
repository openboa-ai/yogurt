import {
  ApprovalFolio,
  BudgetGuardband,
  ContextScopeBar,
  type ContextScopeItem,
  DiffViewer,
  ExecutionTimeline,
  FleetStrip,
  ProvenanceBadge,
  type ReceiptRecord,
  Stack,
  Text,
} from "@openboa/yogurt";
import { useState } from "react";

const SAMPLE_DIFF = `diff --git a/packages/policy/guard.ts b/packages/policy/guard.ts
--- a/packages/policy/guard.ts
+++ b/packages/policy/guard.ts
@@ -12,4 +12,5 @@ export function enforceBudget(used: number, limit: number) {
-  if (used > limit) return "warn";
+  if (used > limit) return "halt";
   return "ok";
 }`;

export function AgentNativeExample({ id }: { id: string }) {
  const [selectedRun, setSelectedRun] = useState("run-2");
  const [limit, setLimit] = useState(80);
  const [autoContinue, setAutoContinue] = useState(true);
  const [receipt, setReceipt] = useState<ReceiptRecord | null>(null);
  const [scopes, setScopes] = useState<ContextScopeItem[]>([
    { id: "s1", label: "packages/policy/guard.ts", kind: "file", tokens: 4200 },
    { id: "s2", label: "branch: main", kind: "branch", tokens: 800, removable: false },
    { id: "s3", label: "staging-metrics", kind: "memory", tokens: 6100, stale: true },
  ]);

  if (id === "fleet-strip") {
    return (
      <FleetStrip
        label="Sourdough fleet"
        selectedRunId={selectedRun}
        onSelectRun={setSelectedRun}
        budgetSummary="64 / 80k"
        runs={[
          {
            id: "run-1",
            agentId: "arch-mandarin",
            name: "Verifier",
            roleLabel: "Verify",
            state: "working",
            summary: "Running deterministic Playwright matrix",
            elapsed: "1m 12s",
          },
          {
            id: "run-2",
            agentId: "pear-slate",
            name: "Release Gate",
            roleLabel: "Release",
            state: "waiting",
            summary: "Awaiting irreversible production approval",
            elapsed: "42s",
            needsAction: true,
          },
        ]}
      />
    );
  }

  if (id === "execution-timeline") {
    return (
      <ExecutionTimeline
        label="Run #412 execution"
        streamState="live"
        steps={[
          {
            id: "st-1",
            title: "Inspect policy diff",
            tool: "git.diff",
            state: "done",
            duration: "180ms",
            exitCode: 0,
            stdout: "1 file changed, 1 insertion(+), 1 deletion(-)",
            artifacts: [{ id: "diff-1", label: "guard.patch", kind: "diff" }],
            source: "workspace",
            asOf: "14:02 UTC",
          },
          {
            id: "st-2",
            title: "Run unit verification floor",
            tool: "npm.verify",
            state: "running",
            duration: "1.4s",
            args: "node scripts/verify.mjs --fast",
          },
        ]}
      />
    );
  }

  if (id === "provenance-badge") {
    return (
      <Stack gap={8}>
        <ProvenanceBadge source="Ledger" revision="rev 42" asOf="14:02 UTC" status="verified" />
        <ProvenanceBadge source="Telemetry" asOf="13:40 UTC" status="stale" />
        <ProvenanceBadge source="Upstream feed" status="unavailable" />
      </Stack>
    );
  }

  if (id === "context-scope-bar") {
    return (
      <ContextScopeBar
        items={scopes}
        maxTokens={16000}
        onRemove={(removeId) => setScopes((prev) => prev.filter((item) => item.id !== removeId))}
      />
    );
  }

  if (id === "budget-guardband") {
    return (
      <BudgetGuardband
        label="Session token budget"
        used={62}
        limit={limit}
        max={120}
        unit="k tok"
        step={10}
        detail="Tier 2 autonomous"
        autoContinue={autoContinue}
        onLimitChange={setLimit}
        onAutoContinueChange={setAutoContinue}
      />
    );
  }

  if (id === "approval-folio") {
    return (
      <ApprovalFolio
        id="dec-412"
        revision="7"
        title="Enforce hard halt on guardband breach"
        consequence="Agents exceeding the session ceiling will immediately pause instead of warning."
        reversibility="irreversible"
        source="Policy Engine"
        asOf="14:05 UTC"
        receipt={receipt}
        onApprove={({ id: refId, revision }) => {
          setReceipt({
            id: `${refId}-r${revision}`,
            state: "confirmed",
            description: "Hard halt policy applied to all active Sourdough workers.",
            source: "Policy Engine",
            revision,
            asOf: "14:06 UTC",
            facts: [
              { id: "f1", label: "Scope", value: "All Tier 2 workers" },
              { id: "f2", label: "Mode", value: "Halt on breach" },
            ],
          });
        }}
      >
        <DiffViewer diff={SAMPLE_DIFF} hideToolbar />
      </ApprovalFolio>
    );
  }

  return <Text variant="help">Preview unavailable.</Text>;
}
