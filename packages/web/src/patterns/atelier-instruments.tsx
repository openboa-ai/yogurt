"use client";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { Button } from "../controls/actions.js";
import { CausalShutter } from "../controls/causal-shutter.js";
import { KineticGlyph, type KineticGlyphVariant } from "../controls/kinetic-glyph.js";
import { isNodeRtl } from "../foundation/bayer-shutter.js";
import { cx } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import {
  LivingCultureAvatar,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCulturePropInput,
  type LivingCultureState,
} from "../identity/living-culture.js";

/* ============================================================================
 * 1. FreeCultureTray — Uncaged Partition-Free Matte Tray for Living Cultures
 * ========================================================================== */

export interface FreeCultureItem {
  readonly id: string;
  /** Deterministic seed mapped across the 12x8 culture matrix (defaults to id). */
  readonly seed?: string;
  readonly form?: LivingCultureForm;
  readonly pigment?: LivingCulturePigment;
  readonly state: LivingCultureState;
  /** Optional situational/emotional solid mini-object override ("auto" | "none" | prop). */
  readonly prop?: LivingCulturePropInput;
  /** Plain operational role label (e.g. "Verification", "Synthesis", "Ops"). */
  readonly roleLabel: string;
  readonly summary?: string;
}

export interface FreeCultureTrayProps {
  label: string;
  cultures: readonly FreeCultureItem[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Optional normalized gaze (-1..1), e.g. coupled to CalibratedVernier drag. */
  externalGaze?: number | null;
  /** "tray" = continuous borderless recessed matte surface; "stage" = open ground canvas with whisper rings. */
  variant?: "tray" | "stage";
  /** Show quiet 11px operational labels below each culture (default false for maximum breathing room). */
  showLabels?: boolean;
  animated?: boolean;
  avatarSize?: number;
  className?: string;
}

const CULTURE_STATE_COPY: Record<LivingCultureState, string> = {
  ready: "Ready",
  thinking: "Thinking",
  working: "Working",
  waiting: "Waiting",
  blocked: "Blocked",
  done: "Verified",
};

function resolveListboxKeyIndex(
  key: string,
  index: number,
  length: number,
  rtl: boolean,
): number | null {
  if (length <= 0) return null;
  const nextKey = rtl ? "ArrowLeft" : "ArrowRight";
  const prevKey = rtl ? "ArrowRight" : "ArrowLeft";
  if (key === nextKey || key === "ArrowDown") return (index + 1) % length;
  if (key === prevKey || key === "ArrowUp") return (index - 1 + length) % length;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return null;
}

export function FreeCultureTray({
  label,
  cultures,
  selectedId,
  onSelect,
  externalGaze = null,
  variant = "tray",
  showLabels = false,
  animated = true,
  avatarSize = 48,
  className,
}: FreeCultureTrayProps) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeCulture = cultures.find((item) => item.id === selectedId) ?? cultures[0];
  const activeId = activeCulture?.id;

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const nextIndex = resolveListboxKeyIndex(
      event.key,
      index,
      cultures.length,
      isNodeRtl(event.currentTarget),
    );
    if (nextIndex === null) return;
    event.preventDefault();
    const target = cultures[nextIndex];
    if (!target) return;
    onSelect?.(target.id);
    itemRefs.current[nextIndex]?.focus();
  }

  return (
    <div className={cx("yg-culture-tray", className)} data-variant={variant}>
      <div className="yg-culture-tray-stage" role="listbox" aria-label={label}>
        {cultures.map((culture, index) => {
          const selected = culture.id === activeId;
          const stateText = CULTURE_STATE_COPY[culture.state];
          return (
            <button
              key={culture.id}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              role="option"
              className="yg-culture-slot"
              aria-label={`${culture.roleLabel} — ${stateText}`}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              data-selected={selected || undefined}
              data-state={culture.state}
              onClick={() => onSelect?.(culture.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className="yg-culture-ring" data-selected={selected || undefined}>
                <LivingCultureAvatar
                  seed={culture.seed ?? culture.id}
                  form={culture.form}
                  pigment={culture.pigment}
                  state={culture.state}
                  prop={culture.prop}
                  size={avatarSize}
                  animated={animated}
                  trackCursor={selected}
                  externalGaze={externalGaze}
                  label=""
                />
              </span>
              {showLabels && (
                <span className="yg-culture-caption">
                  <span className="yg-culture-role">{culture.roleLabel}</span>
                  <span className="yg-culture-state" data-state={culture.state}>
                    {stateText}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      {activeCulture?.summary && (
        <CausalShutter mode="optical" triggerKey={`${activeCulture.id}:${activeCulture.state}`}>
          <div className="yg-culture-tray-foot" role="status">
            <span
              className="yg-culture-foot-dot"
              data-state={activeCulture.state}
              aria-hidden="true"
            />
            <span className="yg-culture-foot-role">{activeCulture.roleLabel}</span>
            <span className="yg-culture-foot-summary">{activeCulture.summary}</span>
          </div>
        </CausalShutter>
      )}
    </div>
  );
}

/* ============================================================================
 * 2. QuantizedLedger — 4-Column Hairline Ledger with Monochrome Bead Track & Left Stem
 * ========================================================================== */

export interface QuantizedLedgerRow {
  readonly id: string;
  readonly index?: string;
  readonly title: string;
  /** Formatted right-aligned telemetry metric (e.g. "+0.4%", "14=14", "× 14m"). */
  readonly valueLabel: string;
  /** Normalized 0..1 reading mapped onto the 10-bead monochrome density track, or null/NaN when unavailable. */
  readonly ratio?: number | null;
  readonly status?: "verified" | "breach" | "pending" | "neutral";
  /** Optional concise state word shown beside the mineral status glyph (e.g. "approval", "verified", "halted"). */
  readonly stateLabel?: string;
  readonly detail?: string;
  readonly trace?: readonly string[];
}

export interface QuantizedLedgerProps {
  label: string;
  rows: readonly QuantizedLedgerRow[];
  defaultExpandedIds?: readonly string[];
  className?: string;
}

const BEAD_SLOTS: readonly { readonly id: string; readonly rank: number }[] = Array.from(
  { length: 10 },
  (_, rank) => ({ id: `bead-${rank}`, rank }),
);

const LEDGER_STATUS_GLYPHS: Record<
  NonNullable<QuantizedLedgerRow["status"]>,
  {
    variant: KineticGlyphVariant;
    tone: "success" | "danger" | "warning" | "neutral";
    label: string;
    word: string;
  } | null
> = {
  verified: { variant: "equals", tone: "success", label: "Verified", word: "verified" },
  breach: { variant: "cross", tone: "danger", label: "Breach", word: "halted" },
  pending: { variant: "asterisk", tone: "warning", label: "Pending", word: "approval" },
  neutral: null,
};

function QuantizedLedgerTrace({
  rowId,
  detail,
  traceSteps,
  isOpen,
}: {
  rowId: string;
  detail?: ReactNode;
  traceSteps: readonly string[];
  isOpen: boolean;
}) {
  return (
    <div
      className="yg-ledger-trace"
      data-open={isOpen || undefined}
      aria-hidden={!isOpen || undefined}
      inert={!isOpen}
    >
      <div className="yg-ledger-trace-inner">
        <InkArrival active={isOpen} className="yg-ledger-stem-wrap">
          {detail && <div className="yg-ledger-detail">{detail}</div>}
          {traceSteps.length > 0 && (
            <ol className="yg-ledger-stem">
              {traceSteps.map((step) => (
                <li key={`${rowId}:${step}`} className="yg-ledger-step">
                  {step}
                </li>
              ))}
            </ol>
          )}
        </InkArrival>
      </div>
    </div>
  );
}

function QuantizedLedgerDensityTrack({ ratio }: { ratio?: number | null }) {
  if (typeof ratio !== "number" || !Number.isFinite(ratio)) {
    return (
      <span
        className="yg-ledger-beads yg-ledger-beads-unavailable"
        data-unavailable="true"
        role="img"
        aria-label="Density unavailable"
      >
        <span aria-hidden="true">{"\u2014"}</span>
      </span>
    );
  }
  const clampedRatio = Math.max(0, Math.min(1, ratio));
  const filledBeads = Math.max(
    0,
    Math.min(BEAD_SLOTS.length, Math.round(clampedRatio * BEAD_SLOTS.length)),
  );
  const anchorRank = filledBeads - 1;
  return (
    <span className="yg-ledger-beads" aria-hidden="true">
      {BEAD_SLOTS.map((bead) => (
        <span
          key={bead.id}
          className="yg-ledger-bead"
          data-lit={bead.rank < filledBeads || undefined}
          data-anchor={bead.rank === anchorRank || undefined}
        />
      ))}
    </span>
  );
}

function QuantizedLedgerItem({
  row,
  isOpen,
  onToggle,
}: {
  row: QuantizedLedgerRow;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const traceSteps = row.trace ?? [];
  const hasTrace = Boolean(traceSteps.length > 0 || row.detail);
  const statusGlyph = row.status ? LEDGER_STATUS_GLYPHS[row.status] : null;
  const stateWord = row.stateLabel ?? statusGlyph?.word ?? "\u2014";
  const pmVariant: KineticGlyphVariant = hasTrace ? (isOpen ? "minus" : "plus") : "dot";

  return (
    <li className="yg-ledger-item" data-open={isOpen || undefined}>
      <div className="yg-ledger-row">
        <button
          type="button"
          className="yg-ledger-trigger"
          disabled={!hasTrace}
          aria-expanded={hasTrace ? isOpen : undefined}
          onClick={hasTrace ? onToggle : undefined}
        >
          <span className="yg-ledger-scope">
            <span className="yg-ledger-pm">
              <KineticGlyph variant={pmVariant} size={11} />
            </span>
            <span className="yg-ledger-title">{row.title}</span>
          </span>
          <span className="yg-ledger-state">
            {statusGlyph && (
              <KineticGlyph
                variant={statusGlyph.variant}
                size={11}
                tone={statusGlyph.tone}
                label={statusGlyph.label}
              />
            )}
            <span>{stateWord}</span>
          </span>
          <QuantizedLedgerDensityTrack ratio={row.ratio} />
          <span className="yg-ledger-value">{row.valueLabel}</span>
        </button>
      </div>
      {hasTrace && (
        <QuantizedLedgerTrace
          rowId={row.id}
          detail={row.detail}
          traceSteps={traceSteps}
          isOpen={isOpen}
        />
      )}
    </li>
  );
}

export function QuantizedLedger({
  label,
  rows,
  defaultExpandedIds = [],
  className,
}: QuantizedLedgerProps) {
  const [expanded, setExpanded] = useState<readonly string[]>(defaultExpandedIds);

  function toggleRow(id: string) {
    setExpanded((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  return (
    <section className={cx("yg-ledger", className)} aria-label={label}>
      <div className="yg-ledger-cols" aria-hidden="true">
        <span>+ SCOPE</span>
        <span>STATE</span>
        <span>DENSITY</span>
        <span className="yg-ledger-col-num">METRIC</span>
      </div>
      <ol className="yg-ledger-list">
        {rows.map((row) => (
          <QuantizedLedgerItem
            key={row.id}
            row={row}
            isOpen={expanded.includes(row.id)}
            onToggle={() => toggleRow(row.id)}
          />
        ))}
      </ol>
    </section>
  );
}

/* ============================================================================
 * 3. HonestRealityTray — Borderless Matte Tray + 5x5 Geometric Dot-Matrix ×
 * ========================================================================== */

const REALITY_CELLS: readonly { readonly id: string; readonly diag: boolean }[] = Array.from(
  { length: 25 },
  (_, pos) => {
    const r = Math.floor(pos / 5);
    const c = pos % 5;
    return { id: `rx-${pos}`, diag: r === c || r + c === 4 };
  },
);

export interface HonestRealityTrayProps {
  title: string;
  reason: string;
  /** Explicit elapsed age or last-known timestamp (e.g. "14m" or "× 14m"). */
  elapsedLabel?: string;
  tone?: "unavailable" | "stale" | "breach";
  retryLabel?: string;
  onRetry?: () => void;
  pending?: boolean;
  disabled?: boolean;
  className?: string;
}

export function HonestRealityTray({
  title,
  reason,
  elapsedLabel,
  tone = "unavailable",
  retryLabel = "Retry",
  onRetry,
  pending = false,
  disabled = false,
  className,
}: HonestRealityTrayProps) {
  const glyphTone = tone === "stale" ? "warning" : "danger";
  const glyphVariant = tone === "stale" ? "asterisk" : "cross";
  return (
    <div className={cx("yg-reality-tray", className)} data-tone={tone} role="status">
      <div className="yg-reality-matrix" aria-hidden="true">
        {REALITY_CELLS.map((cell) => (
          <span key={cell.id} className="yg-reality-cell" data-diag={cell.diag || undefined} />
        ))}
      </div>
      <div className="yg-reality-body">
        <div className="yg-reality-head">
          <KineticGlyph variant={glyphVariant} size={11} tone={glyphTone} />
          <span className="yg-reality-title">{title}</span>
          {elapsedLabel && <span className="yg-reality-elapsed">· {elapsedLabel}</span>}
        </div>
        <div className="yg-reality-reason">{reason}</div>
      </div>
      {onRetry && (
        <div className="yg-reality-action">
          <Button
            emphasis="soft"
            size="compact"
            pending={pending}
            disabled={disabled}
            onClick={onRetry}
          >
            {retryLabel}
            <span aria-hidden="true"> {"\u2197"}</span>
          </Button>
        </div>
      )}
    </div>
  );
}
