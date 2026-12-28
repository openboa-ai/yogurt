"use client";
import { PopoverContent, PopoverTrigger, Popover as SDKPopover } from "@ui-sdk/react/popover";
import type { ReactNode } from "react";
import { Button, IconButton } from "../controls/actions.js";
import { BinaryGate } from "../controls/binary-gate.js";
import { CalibratedVernier } from "../controls/calibrated-vernier.js";
import { GuardbandTray } from "../controls/guardband-tray.js";
import {
  KineticGlyph,
  type KineticGlyphTone,
  type KineticGlyphVariant,
} from "../controls/kinetic-glyph.js";
import { PressTarget } from "../controls/press-target.js";
import { formatNumber } from "../foundation/format.js";
import { cx, Icon, Stack } from "../foundation/foundation.js";
import { ChangedInk, InkArrival } from "../foundation/ink-arrival.js";
import type {
  LivingCultureForm,
  LivingCulturePigment,
  LivingCultureState,
} from "../identity/living-culture.js";
import { type FreeCultureItem, FreeCultureTray } from "./atelier-instruments.js";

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
      {revision && (
        <span className="yg-provenance-rev">
          · <ChangedInk>{revision}</ChangedInk>
        </span>
      )}
      {asOf && (
        <time className="yg-provenance-time" dateTime={asOf}>
          · {timeLabel ?? asOf}
        </time>
      )}
      {status !== "verified" && (
        <span className="yg-provenance-state">
          · <ChangedInk>{meta.label}</ChangedInk>
        </span>
      )}
    </>
  );

  if (onInspect) {
    return (
      <PressTarget
        type="button"
        className={cx("yg-provenance-badge yg-provenance-interactive", className)}
        data-status={status}
        onClick={onInspect}
      >
        {content}
      </PressTarget>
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
  placement?: "standalone" | "toolbar";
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
  placement = "standalone",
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
        data-placement={placement}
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
            <Stack>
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
                    <PressTarget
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
                    </PressTarget>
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

function formatTokenWeight(tokens: number, abbreviate = true): string {
  if (!isTokenCount(tokens)) return "—";
  if (abbreviate && tokens >= 1000 && tokens % 100 === 0) return `${(tokens / 1000).toFixed(1)}k`;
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
  const abbreviate = !hasLimit || (knownTokens % 100 === 0 && maxTokens % 100 === 0);
  const budgetTail = hasLimit ? ` / ${formatTokenWeight(maxTokens, abbreviate)} tok` : " tok";
  let text: string | null = null;
  if (knownCount > 0) {
    const weight = formatTokenWeight(knownTokens, abbreviate);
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
            <ChangedInk>{weight.text}</ChangedInk>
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
              <PressTarget
                type="button"
                className="yg-context-scope-trigger"
                onClick={() => onInspect(item.id)}
              >
                <span className="yg-context-scope-name">{item.label}</span>
                {item.tokens !== undefined && (
                  <span className="yg-context-scope-tok">
                    <ChangedInk>{formatTokenWeight(item.tokens)}</ChangedInk>
                  </span>
                )}
                {item.stale && <span className="yg-context-scope-stale">Stale</span>}
              </PressTarget>
            ) : (
              <span className="yg-context-scope-static">
                <span className="yg-context-scope-name">{item.label}</span>
                {item.tokens !== undefined && (
                  <span className="yg-context-scope-tok">
                    <ChangedInk>{formatTokenWeight(item.tokens)}</ChangedInk>
                  </span>
                )}
                {item.stale && <span className="yg-context-scope-stale">Stale</span>}
              </span>
            )}
            {onRemove && item.removable !== false && (
              <IconButton
                icon="close"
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
            <Button emphasis="quiet" onClick={onAdd}>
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

function countStepDecimals(num: number): number {
  const text = num.toString().toLowerCase();
  if (text.includes("e-")) {
    const [mantissa = "", expPart = "0"] = text.split("e-");
    const frac = mantissa.includes(".") ? (mantissa.split(".")[1]?.length ?? 0) : 0;
    return Math.min(15, frac + Number.parseInt(expPart, 10));
  }
  return text.includes(".") ? Math.min(15, text.split(".")[1]?.length ?? 0) : 0;
}

function resolveGuardbandVernier(used: number, limit: number, max: number, step: number) {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const validRange = Number.isFinite(max) && max > 0 && limit >= 0 && limit <= max;
  if (!Number.isFinite(used) || !validRange) {
    return { safeStep, min: 0, max: validRange ? max : limit, minCeiling: 0, disabled: true };
  }
  const decimals = countStepDecimals(safeStep);
  const rawSteps = Math.max(0, used) / safeStep;
  const minCeiling = Number(
    Math.max(safeStep, Math.ceil(rawSteps - 1e-12) * safeStep).toFixed(decimals),
  );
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
          onValueChange={(next) => {
            const clamped = Math.max(next, vernier.minCeiling);
            if (clamped !== limit) onLimitChange(clamped);
          }}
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
