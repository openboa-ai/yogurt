"use client";
import { PopoverContent, PopoverTrigger, Popover as SDKPopover } from "@ui-sdk/react/popover";
import { type ReactNode, useId, useRef, useState } from "react";
import { Button, IconButton } from "../controls/actions.js";
import {
  BinaryGate,
  CalibratedVernier,
  GuardbandTray,
  KineticGlyph,
  type KineticGlyphTone,
  type KineticGlyphVariant,
} from "../controls/atelier.js";
import { Badge } from "../controls/feedback.js";
import { formatNumber } from "../foundation/format.js";
import { cx, Heading, Icon, Stack, type Tone } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import type {
  LivingCultureForm,
  LivingCulturePigment,
  LivingCultureState,
} from "../identity/living-culture.js";
import { type FreeCultureItem, FreeCultureTray, HonestRealityTray } from "./atelier-instruments.js";
import { Receipt, type ReceiptRecord } from "./decisions.js";
import { DetailInk } from "./detail-ink.js";
import { HoldButton } from "./motion-confirm.js";

export { Trace, type TraceEvent } from "./editorial.js";
export { WorkEvent, type WorkEventRecord } from "./operations.js";

/* ============================================================================
 * 1. ProvenanceBadge — Inline Radical Honesty Attribution
 * ========================================================================== */

export type ProvenanceStatus = "verified" | "unverified" | "stale" | "unavailable";

export interface ProvenanceBadgeProps {
  source: string;
  asOf?: string;
  timeLabel?: string;
  revision?: string;
  status?: ProvenanceStatus;
  onInspect?: () => void;
  className?: string;
}

const PROVENANCE_META: Record<
  ProvenanceStatus,
  { glyph: KineticGlyphVariant; tone: KineticGlyphTone; label: string }
> = {
  verified: { glyph: "equals", tone: "neutral", label: "Verified" },
  unverified: { glyph: "dot", tone: "neutral", label: "Unverified" },
  stale: { glyph: "minus", tone: "warning", label: "Stale" },
  unavailable: { glyph: "cross", tone: "danger", label: "Unavailable" },
};

export function ProvenanceBadge({
  source,
  asOf,
  timeLabel,
  revision,
  status = "verified",
  onInspect,
  className,
}: ProvenanceBadgeProps) {
  const meta = PROVENANCE_META[status];
  const content = (
    <>
      <KineticGlyph variant={meta.glyph} size={10} tone={meta.tone} />
      <span className="yg-provenance-source">{source}</span>
      {revision && <span className="yg-provenance-rev">· {revision}</span>}
      {asOf && (
        <time className="yg-provenance-time" dateTime={asOf}>
          · {timeLabel ?? asOf}
        </time>
      )}
      {status !== "verified" && <span className="yg-provenance-state">· {meta.label}</span>}
    </>
  );

  if (onInspect) {
    return (
      <button
        type="button"
        className={cx("yg-provenance-badge yg-provenance-interactive", className)}
        data-status={status}
        onClick={onInspect}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={cx("yg-provenance-badge", className)} data-status={status}>
      {content}
    </span>
  );
}

/* ============================================================================
 * 2. FleetStrip — Exception-First Peripheral Fleet Supervision (Moment 1)
 * ========================================================================== */

export interface FleetRunSummary {
  id: string;
  agentId: string;
  form?: LivingCultureForm;
  pigment?: LivingCulturePigment;
  name: string;
  roleLabel: string;
  state: LivingCultureState;
  summary: string;
  elapsed?: string;
  needsAction?: boolean;
}

export interface FleetStripProps {
  label?: string;
  runs: readonly FleetRunSummary[];
  budgetBreached?: boolean;
  budgetSummary?: string;
  selectedRunId?: string;
  onSelectRun?: (runId: string) => void;
  footer?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

function countFleetRuns(runs: readonly FleetRunSummary[]) {
  const blocked = runs.filter((run) => run.state === "blocked").length;
  const waiting = runs.filter(
    (run) => run.state !== "blocked" && (run.state === "waiting" || Boolean(run.needsAction)),
  ).length;
  const running = runs.filter((run) => run.state === "working" || run.state === "thinking").length;
  return { running, waiting, blocked };
}

function resolveFleetToneAndGlyph(
  hasDanger: boolean,
  hasWarning: boolean,
  running: number,
): { tone: "neutral" | "warning" | "danger"; glyph: KineticGlyphVariant } {
  if (hasDanger) return { tone: "danger", glyph: "cross" };
  if (hasWarning) return { tone: "warning", glyph: "asterisk" };
  return { tone: "neutral", glyph: running > 0 ? "dot" : "equals" };
}

function summarizeFleet(runs: readonly FleetRunSummary[], budgetBreached: boolean) {
  const { running, waiting, blocked } = countFleetRuns(runs);
  const hasDanger = blocked > 0 || budgetBreached;
  const hasWarning = !hasDanger && waiting > 0;
  const { tone, glyph } = resolveFleetToneAndGlyph(hasDanger, hasWarning, running);
  const parts = [
    blocked > 0 ? `${blocked} blocked` : null,
    waiting > 0 ? `${waiting} waiting` : null,
    budgetBreached ? "budget cap" : null,
  ].filter((item): item is string => item !== null);
  const headline =
    parts.length > 0
      ? parts.join(" · ")
      : running > 0
        ? `${running} running`
        : `${runs.length} quiet`;
  return { running, waiting, blocked, tone, headline, glyph };
}

export function FleetStrip({
  label = "Fleet",
  runs,
  budgetBreached = false,
  budgetSummary,
  selectedRunId,
  onSelectRun,
  footer,
  open,
  defaultOpen,
  onOpenChange,
  className,
}: FleetStripProps) {
  const stats = summarizeFleet(runs, budgetBreached);
  const cultures: FreeCultureItem[] = runs.map((run) => ({
    id: run.id,
    seed: run.agentId,
    form: run.form,
    pigment: run.pigment,
    state: run.state,
    roleLabel: run.roleLabel,
    summary: run.summary,
  }));
  const attentionRuns = runs.filter(
    (run) => run.state === "blocked" || run.state === "waiting" || run.needsAction,
  );
  const visibleRuns = attentionRuns.length > 0 ? attentionRuns : runs;

  return (
    <SDKPopover open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)}>
      <PopoverTrigger
        className={cx("yg-fleet-strip-trigger", className)}
        data-tone={stats.tone !== "neutral" ? stats.tone : undefined}
        aria-label={`${label}: ${stats.headline}`}
      >
        <KineticGlyph
          variant={stats.glyph}
          size={11}
          tone={stats.tone === "neutral" ? "neutral" : stats.tone}
        />
        <span className="yg-fleet-strip-label">{label}</span>
        <InkArrival
          inline
          active
          skipInitial
          triggerKey={stats.headline}
          className="yg-fleet-strip-summary"
        >
          {stats.headline}
        </InkArrival>
        {budgetSummary && <span className="yg-fleet-strip-budget">{budgetSummary}</span>}
        <Icon name="down" size={14} className="yg-island-chevron" />
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={8}
        collisionPadding={8}
        className="yg-popover yg-fleet-strip-panel"
        aria-label={`${label} status`}
        render={(props, state) => (
          <div
            {...props}
            role="dialog"
            aria-label={`${label} status`}
            aria-hidden={!state.open || undefined}
            inert={!state.open}
          />
        )}
      >
        {({ open }) => (
          <InkArrival active={open}>
            <Stack gap={12}>
              {cultures.length > 0 && (
                <FreeCultureTray
                  label={`${label} living cultures`}
                  cultures={cultures}
                  selectedId={selectedRunId ?? visibleRuns[0]?.id}
                  onSelect={onSelectRun}
                  avatarSize={38}
                  showLabels
                />
              )}
              <ul className="yg-fleet-run-list" aria-label={`${label} runs`}>
                {visibleRuns.map((run) => (
                  <li key={run.id}>
                    <button
                      type="button"
                      className="yg-fleet-run-item"
                      aria-current={run.id === selectedRunId ? "true" : undefined}
                      data-state={run.state}
                      onClick={() => onSelectRun?.(run.id)}
                    >
                      <span className="yg-fleet-run-head">
                        <strong>{run.name}</strong>
                        {run.elapsed && <span className="yg-meta">{run.elapsed}</span>}
                      </span>
                      <span className="yg-fleet-run-summary">{run.summary}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {footer}
            </Stack>
          </InkArrival>
        )}
      </PopoverContent>
    </SDKPopover>
  );
}

/* ============================================================================
 * 3. ExecutionTimeline + ToolStep — Unified Verifiable Run Ledger (Moment 2)
 * ========================================================================== */

export type ToolStepState =
  | "queued"
  | "running"
  | "done"
  | "failed"
  | "cancelled"
  | "flagged"
  | "unknown";

export interface ToolArtifactRef {
  id: string;
  label: string;
  kind?: string;
}

export interface ToolStepRecord {
  id: string;
  title: string;
  tool?: string;
  state: ToolStepState;
  duration?: string;
  exitCode?: number;
  args?: string;
  stdout?: string;
  stderr?: string;
  detail?: ReactNode;
  artifacts?: readonly ToolArtifactRef[];
  source?: string;
  asOf?: string;
}

const STEP_GLYPH: Record<
  ToolStepState,
  { glyph: KineticGlyphVariant; tone: KineticGlyphTone; label: string }
> = {
  queued: { glyph: "dot", tone: "neutral", label: "Queued" },
  running: { glyph: "asterisk", tone: "brand", label: "Running" },
  done: { glyph: "equals", tone: "neutral", label: "Done" },
  failed: { glyph: "cross", tone: "danger", label: "Failed" },
  cancelled: { glyph: "minus", tone: "warning", label: "Cancelled" },
  flagged: { glyph: "asterisk", tone: "warning", label: "Flagged" },
  unknown: { glyph: "minus", tone: "neutral", label: "Unreported" },
};

function hasToolStepDetail(step: ToolStepRecord): boolean {
  return Boolean(
    step.args ||
      step.stdout ||
      step.stderr ||
      step.detail != null ||
      step.source ||
      (step.artifacts && step.artifacts.length > 0),
  );
}

function revealStep(step: ToolStepRecord) {
  if (step.state === "failed" || step.stderr || step.exitCode) return false;
  return step.detail == null || typeof step.detail === "string";
}

export function ToolStep({
  step,
  defaultOpen = false,
  onOpenArtifact,
  className,
}: {
  step: ToolStepRecord;
  defaultOpen?: boolean;
  onOpenArtifact?: (artifactId: string) => void;
  className?: string;
}) {
  const meta = STEP_GLYPH[step.state];
  const hasDetail = hasToolStepDetail(step);
  const exitFailed = step.exitCode !== undefined && step.exitCode !== 0;

  const summaryBody = (
    <>
      <span className="yg-tool-step-glyph" aria-hidden="true">
        <KineticGlyph variant={meta.glyph} size={12} tone={meta.tone} />
      </span>
      <span className="yg-tool-step-copy">
        <strong className="yg-tool-step-title">{step.title}</strong>
        {step.tool && <span className="yg-tool-step-tool">{step.tool}</span>}
      </span>
      <span className="yg-tool-step-meta">
        {step.exitCode !== undefined && (
          <Badge tone={exitFailed ? "danger" : "neutral"}>{`exit ${step.exitCode}`}</Badge>
        )}
        {step.duration && <span className="yg-tool-step-duration">{step.duration}</span>}
        <span className="yg-sr-only">{meta.label}</span>
        {hasDetail && <Icon name="down" size={14} className="yg-tool-step-chevron" />}
      </span>
    </>
  );

  if (!hasDetail) {
    return (
      <div className={cx("yg-tool-step yg-tool-step-static", className)} data-state={step.state}>
        {summaryBody}
      </div>
    );
  }

  return (
    <DetailInk
      className={cx("yg-tool-step", className)}
      data-state={step.state}
      open={defaultOpen || undefined}
      summary={<summary className="yg-tool-step-summary">{summaryBody}</summary>}
      bodyClassName="yg-tool-step-body"
      reveal={revealStep(step)}
    >
      {step.args && (
        <div className="yg-tool-step-block">
          <span className="yg-tool-step-kicker">Args</span>
          <pre className="yg-tool-step-pre">{step.args}</pre>
        </div>
      )}
      {step.stdout && (
        <div className="yg-tool-step-block">
          <span className="yg-tool-step-kicker">Output</span>
          <pre className="yg-tool-step-pre">{step.stdout}</pre>
        </div>
      )}
      {step.stderr && (
        <div className="yg-tool-step-block" data-tone="danger">
          <span className="yg-tool-step-kicker">Stderr</span>
          <pre className="yg-tool-step-pre">{step.stderr}</pre>
        </div>
      )}
      {step.detail != null && <div className="yg-tool-step-block">{step.detail}</div>}
      {step.artifacts && step.artifacts.length > 0 && (
        <div className="yg-tool-step-artifacts">
          {step.artifacts.map((art) => (
            <button
              key={art.id}
              type="button"
              className="yg-tool-artifact-chip"
              disabled={!onOpenArtifact}
              onClick={() => onOpenArtifact?.(art.id)}
            >
              <Icon name="file" size={14} />
              <span>{art.label}</span>
              {art.kind && <span className="yg-meta">{art.kind}</span>}
            </button>
          ))}
        </div>
      )}
      {step.source && <ProvenanceBadge source={step.source} asOf={step.asOf} />}
    </DetailInk>
  );
}

export interface ExecutionTimelineProps {
  label?: string;
  steps: readonly ToolStepRecord[];
  streamState?: "live" | "complete" | "queued" | "halted" | "disconnected" | "unavailable";
  unavailableReason?: string;
  realityTitle?: string;
  realityTone?: "unavailable" | "stale" | "breach";
  onRetryStream?: () => void;
  onOpenArtifact?: (artifactId: string) => void;
  className?: string;
}

export function ExecutionTimeline({
  label = "Execution timeline",
  steps,
  streamState = "complete",
  unavailableReason,
  realityTitle,
  realityTone,
  onRetryStream,
  onOpenArtifact,
  className,
}: ExecutionTimelineProps) {
  const headingId = useId();
  const completed = steps.filter((step) => step.state === "done").length;
  const failed = steps.filter((step) => step.state === "failed").length;
  const flagged = steps.filter((step) => step.state === "flagged").length;
  const unreported = steps.filter((step) => step.state === "unknown").length;
  const countParts = [`${completed}/${steps.length} done`];
  if (failed > 0) countParts.push(`${failed} failed`);
  if (flagged > 0) countParts.push(`${flagged} flagged`);
  if (unreported > 0) countParts.push(`${unreported} unreported`);
  const counts = countParts.join(" · ");
  const showRealityTray =
    streamState === "disconnected" || streamState === "unavailable" || streamState === "halted";
  const defaultTitle =
    streamState === "disconnected"
      ? "Telemetry stream disconnected"
      : streamState === "halted"
        ? "Execution halted"
        : "Run unavailable";
  const defaultTone =
    streamState === "disconnected" ? "stale" : streamState === "halted" ? "breach" : "unavailable";

  return (
    <section
      className={cx("yg-execution-timeline", className)}
      aria-labelledby={headingId}
      data-stream={streamState}
    >
      <header className="yg-execution-timeline-head">
        <Heading id={headingId} level={3}>
          {label}
        </Heading>
        <InkArrival
          inline
          active
          skipInitial
          triggerKey={counts}
          className="yg-execution-timeline-counts"
        >
          {counts}
        </InkArrival>
      </header>
      <ol className="yg-execution-timeline-list">
        {steps.map((step) => (
          <li key={step.id}>
            <ToolStep
              step={step}
              defaultOpen={step.state === "failed"}
              onOpenArtifact={onOpenArtifact}
            />
          </li>
        ))}
      </ol>
      {showRealityTray && (
        <div className="yg-execution-timeline-reality">
          <HonestRealityTray
            title={realityTitle ?? defaultTitle}
            reason={
              unavailableReason ??
              "Live execution events paused. Displayed steps reflect the last confirmed checkpoint."
            }
            tone={realityTone ?? defaultTone}
            onRetry={onRetryStream}
          />
        </div>
      )}
    </section>
  );
}

/* ============================================================================
 * 4. ContextScopeBar — Removable & Inspectable Context Chips (Moment 3)
 * ========================================================================== */

export interface ContextScopeItem {
  id: string;
  label: string;
  kind?: "file" | "branch" | "tool" | "memory" | "policy";
  tokens?: number;
  stale?: boolean;
  removable?: boolean;
}

export interface ContextScopeBarProps {
  label?: string;
  items: readonly ContextScopeItem[];
  maxTokens?: number;
  onInspect?: (id: string) => void;
  onRemove?: (id: string) => void;
  onAdd?: () => void;
  className?: string;
}

function isTokenCount(tokens: number | undefined): tokens is number {
  return tokens !== undefined && Number.isSafeInteger(tokens) && tokens >= 0;
}

function formatTokenWeight(tokens: number, compact = true): string {
  if (!isTokenCount(tokens)) return "—";
  if (compact && tokens >= 1000 && tokens % 100 === 0) return `${(tokens / 1000).toFixed(1)}k`;
  return formatNumber(tokens, { locale: "en-US" });
}

function summarizeScopeWeight(items: readonly ContextScopeItem[], maxTokens?: number) {
  let knownTokens = 0;
  let knownCount = 0;
  for (const item of items) {
    if (isTokenCount(item.tokens)) {
      knownTokens += item.tokens;
      knownCount += 1;
    }
  }
  const missingCount = items.length - knownCount;
  const partial = items.length > 0 && missingCount > 0;
  const hasLimit = isTokenCount(maxTokens);
  const overBudget = hasLimit && knownTokens > maxTokens;
  const compact = !hasLimit || (knownTokens % 100 === 0 && maxTokens % 100 === 0);
  const budgetTail = hasLimit ? ` / ${formatTokenWeight(maxTokens, compact)} tok` : " tok";
  let text: string | null = null;
  if (knownCount > 0) {
    const weight = formatTokenWeight(knownTokens, compact);
    text = partial ? `${weight}+${budgetTail} · partial` : `${weight}${budgetTail}`;
  } else if (items.length > 0 && hasLimit) {
    text = `Weight unavailable${budgetTail}`;
  }
  return { text, overBudget, partial };
}

export function ContextScopeBar({
  label = "Context scope",
  items,
  maxTokens,
  onInspect,
  onRemove,
  onAdd,
  className,
}: ContextScopeBarProps) {
  const weight = summarizeScopeWeight(items, maxTokens);

  return (
    <section className={cx("yg-context-scope-bar", className)} aria-label={label}>
      <div className="yg-context-scope-head">
        <span className="yg-context-scope-label">{label}</span>
        {weight.text && (
          <span
            className="yg-context-scope-weight"
            data-over={weight.overBudget || undefined}
            data-partial={weight.partial || undefined}
          >
            {weight.text}
          </span>
        )}
      </div>
      <ul className="yg-context-scope-list">
        {items.map((item) => (
          <li
            key={item.id}
            className="yg-context-scope-chip"
            data-stale={item.stale || undefined}
            data-kind={item.kind}
          >
            {onInspect ? (
              <button
                type="button"
                className="yg-context-scope-trigger"
                onClick={() => onInspect(item.id)}
              >
                <span className="yg-context-scope-name">{item.label}</span>
                {item.tokens !== undefined && (
                  <span className="yg-context-scope-tok">{formatTokenWeight(item.tokens)}</span>
                )}
                {item.stale && <span className="yg-context-scope-stale">Stale</span>}
              </button>
            ) : (
              <span className="yg-context-scope-static">
                <span className="yg-context-scope-name">{item.label}</span>
                {item.tokens !== undefined && (
                  <span className="yg-context-scope-tok">{formatTokenWeight(item.tokens)}</span>
                )}
                {item.stale && <span className="yg-context-scope-stale">Stale</span>}
              </span>
            )}
            {onRemove && item.removable !== false && (
              <IconButton
                icon="close"
                size="compact"
                emphasis="quiet"
                label={`Remove ${item.label}`}
                className="yg-context-scope-remove"
                onClick={() => onRemove(item.id)}
              />
            )}
          </li>
        ))}
        {onAdd && (
          <li>
            <Button emphasis="quiet" size="compact" onClick={onAdd}>
              <Icon name="plus" size={14} />
              Add scope
            </Button>
          </li>
        )}
      </ul>
    </section>
  );
}

/* ============================================================================
 * 5. BudgetGuardband — Autonomous Spend/Token Governor (Moment 3)
 * ========================================================================== */

export interface BudgetGuardbandProps {
  label?: string;
  used: number;
  limit: number;
  max: number;
  unit?: string;
  step?: number;
  detail?: string;
  autoContinue?: boolean;
  onLimitChange?: (nextLimit: number) => void;
  onAutoContinueChange?: (enabled: boolean) => void;
  className?: string;
}

function resolveGuardbandVernier(used: number, limit: number, max: number, step: number) {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const validRange = Number.isFinite(max) && max > 0 && limit >= 0 && limit <= max;
  if (!Number.isFinite(used) || !validRange) {
    return { safeStep, min: 0, max: validRange ? max : limit, minCeiling: 0, disabled: true };
  }
  const minCeiling = Math.max(safeStep, Math.ceil(Math.max(0, used) / safeStep) * safeStep);
  // Keep the committed limit visible even when only a higher ceiling can be requested.
  return {
    safeStep,
    min: Math.min(limit, minCeiling),
    max,
    minCeiling,
    disabled: minCeiling > max,
  };
}

export function BudgetGuardband({
  label = "Autonomous budget",
  used,
  limit,
  max,
  unit = "k tok",
  step = 10,
  detail,
  autoContinue = false,
  onLimitChange,
  onAutoContinueChange,
  className,
}: BudgetGuardbandProps) {
  const vernier = resolveGuardbandVernier(used, limit, max, step);

  return (
    <section className={cx("yg-budget-guardband", className)} aria-label={label}>
      <GuardbandTray
        label={label}
        value={used}
        limit={limit}
        max={max}
        unit={unit}
        detail={detail}
      />
      {onLimitChange && Number.isFinite(limit) && limit >= 0 && (
        <CalibratedVernier
          label={`${label} ceiling`}
          value={limit}
          min={vernier.min}
          max={vernier.max}
          step={vernier.safeStep}
          unit={unit}
          disabled={vernier.disabled}
          onValueChange={(next) => onLimitChange(Math.max(next, vernier.minCeiling))}
        />
      )}
      {onAutoContinueChange && (
        <div className="yg-budget-guardband-gate">
          <BinaryGate
            label="Autonomous continuation"
            description="Pause and request approval if usage crosses the guardband ceiling."
            checked={autoContinue}
            onCheckedChange={onAutoContinueChange}
          />
        </div>
      )}
    </section>
  );
}

/* ============================================================================
 * 6. ApprovalFolio — Calibrated Human-in-the-Loop Commitment (Moment 4)
 * ========================================================================== */

export type RiskTier = "tier-1" | "tier-2" | "tier-3";

export interface ApprovalFolioProps {
  id: string;
  revision: string;
  title: string;
  consequence: string;
  reversibility: "reversible" | "irreversible";
  riskTier?: RiskTier;
  source: string;
  asOf: string;
  confirmLabel?: string;
  rejectLabel?: string;
  stale?: boolean;
  pending?: boolean;
  receipt?: ReceiptRecord | null;
  onApprove: (ref: { id: string; revision: string }) => Promise<void> | void;
  onReject?: (ref: { id: string; revision: string }) => void;
  onLookupReceipt?: (receiptId: string) => void;
  children?: ReactNode;
  className?: string;
}

const RISK_COPY: Record<RiskTier, { label: string; tone: Tone }> = {
  "tier-1": { label: "Tier 1 · Low risk", tone: "neutral" },
  "tier-2": { label: "Tier 2 · Review", tone: "warning" },
  "tier-3": { label: "Tier 3 · High risk", tone: "danger" },
};

function ApprovalFolioActions({
  requiresHold,
  riskTier,
  confirmLabel,
  rejectLabel,
  blocked,
  busy,
  onReject,
  onCommit,
}: {
  requiresHold: boolean;
  riskTier: RiskTier;
  confirmLabel: string;
  rejectLabel: string;
  blocked: boolean;
  busy: boolean;
  onReject?: () => void;
  onCommit: () => Promise<void>;
}) {
  return (
    <footer className="yg-approval-folio-actions">
      {onReject && (
        <Button emphasis="quiet" disabled={blocked} onClick={onReject}>
          {rejectLabel}
        </Button>
      )}
      {requiresHold ? (
        <HoldButton
          label={confirmLabel}
          holdingLabel="Keep holding to commit"
          pendingLabel="Committing…"
          doneLabel="Approved"
          variant="bayer"
          tone={riskTier === "tier-3" ? "danger" : "brand"}
          disabled={blocked}
          onConfirm={onCommit}
        />
      ) : (
        <Button
          tone="brand"
          pending={busy}
          disabled={blocked}
          onClick={() => {
            void onCommit();
          }}
        >
          {confirmLabel}
        </Button>
      )}
    </footer>
  );
}

function ApprovalFolioHeader({
  headingId,
  risk,
  reversibility,
  source,
  asOf,
  revision,
  stale,
  title,
  consequence,
}: {
  headingId: string;
  risk: { label: string; tone: Tone };
  reversibility: "reversible" | "irreversible";
  source: string;
  asOf: string;
  revision: string;
  stale: boolean;
  title: string;
  consequence: string;
}) {
  return (
    <header className="yg-approval-folio-head">
      <div className="yg-approval-folio-title">
        <div className="yg-approval-folio-tags">
          <Badge tone={risk.tone}>{risk.label}</Badge>
          <Badge tone={reversibility === "irreversible" ? "warning" : "neutral"}>
            {reversibility === "irreversible" ? "Irreversible" : "Reversible"}
          </Badge>
          <ProvenanceBadge
            source={source}
            asOf={asOf}
            revision={`rev ${revision}`}
            status={stale ? "stale" : "verified"}
          />
        </div>
        <Heading id={headingId} level={3}>
          {title}
        </Heading>
        <p className="yg-help">{consequence}</p>
      </div>
    </header>
  );
}

function formatApprovalError(error: unknown): string {
  return error instanceof Error && error.message.trim()
    ? error.message
    : "Approval failed. Review state and retry.";
}

function addOutstandingKey(keys: ReadonlySet<string>, key: string): ReadonlySet<string> {
  const next = new Set(keys);
  next.add(key);
  return next;
}

function removeOutstandingKey(keys: ReadonlySet<string>, key: string): ReadonlySet<string> {
  if (!keys.has(key)) return keys;
  const next = new Set(keys);
  next.delete(key);
  return next;
}

export function ApprovalFolio({
  id,
  revision,
  title,
  consequence,
  reversibility,
  riskTier = reversibility === "irreversible" ? "tier-3" : "tier-2",
  source,
  asOf,
  confirmLabel = reversibility === "irreversible" ? "Hold to approve" : "Approve",
  rejectLabel = "Reject",
  stale = false,
  pending = false,
  receipt = null,
  onApprove,
  onReject,
  onLookupReceipt,
  children,
  className,
}: ApprovalFolioProps) {
  const headingId = useId();
  const [submittingKeys, setSubmittingKeys] = useState<ReadonlySet<string>>(() => new Set());
  const submittingKeysRef = useRef<Set<string>>(new Set());
  const [commitError, setCommitError] = useState<{ key: string; message: string } | null>(null);
  const commitmentKey = `${id}:${revision}`;
  const activeKeyRef = useRef(commitmentKey);
  activeKeyRef.current = commitmentKey;
  const visibleCommitError = commitError?.key === commitmentKey ? commitError.message : null;
  const risk = RISK_COPY[riskTier];
  const requiresHold = reversibility === "irreversible" || riskTier === "tier-3";
  const busy = pending || submittingKeys.has(commitmentKey);
  const blocked = stale || busy;

  async function handleCommit() {
    if (blocked) return;
    const targetId = id;
    const targetRevision = revision;
    const targetKey = `${targetId}:${targetRevision}`;
    if (submittingKeysRef.current.has(targetKey)) return;
    submittingKeysRef.current.add(targetKey);
    setCommitError(null);
    setSubmittingKeys((current) => addOutstandingKey(current, targetKey));
    try {
      await onApprove({ id: targetId, revision: targetRevision });
    } catch (error) {
      if (requiresHold) throw error;
      if (activeKeyRef.current === targetKey) {
        setCommitError({ key: targetKey, message: formatApprovalError(error) });
      }
    } finally {
      submittingKeysRef.current.delete(targetKey);
      setSubmittingKeys((current) => removeOutstandingKey(current, targetKey));
    }
  }

  return (
    <section
      className={cx("yg-approval-folio", className)}
      aria-labelledby={headingId}
      data-reversibility={reversibility}
      data-stale={stale || undefined}
    >
      <ApprovalFolioHeader
        headingId={headingId}
        risk={risk}
        reversibility={reversibility}
        source={source}
        asOf={asOf}
        revision={revision}
        stale={stale}
        title={title}
        consequence={consequence}
      />

      {children && <div className="yg-approval-folio-preview">{children}</div>}

      {stale && (
        <HonestRealityTray
          title="Revision superseded"
          reason={`Revision ${revision} changed while open. Reload the latest diff before committing.`}
          tone="stale"
        />
      )}

      {visibleCommitError && !receipt && (
        <p className="yg-error" role="alert">
          {visibleCommitError}
        </p>
      )}

      {receipt ? (
        <Receipt record={receipt} onLookup={onLookupReceipt} pending={pending} />
      ) : (
        <ApprovalFolioActions
          key={commitmentKey}
          requiresHold={requiresHold}
          riskTier={riskTier}
          confirmLabel={confirmLabel}
          rejectLabel={rejectLabel}
          blocked={blocked}
          busy={busy}
          onReject={onReject ? () => onReject({ id, revision }) : undefined}
          onCommit={handleCommit}
        />
      )}
    </section>
  );
}
