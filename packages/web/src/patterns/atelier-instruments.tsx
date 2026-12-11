"use client";
import { type KeyboardEvent, useRef, useState } from "react";
import { Button } from "../controls/actions.js";
import { KineticGlyph, type KineticGlyphVariant } from "../controls/atelier.js";
import { cx } from "../foundation/foundation.js";
import {
  LivingCultureAvatar,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCultureState,
} from "../identity/living-culture.js";

/* ============================================================================
 * 1. FreeCultureTray — Partition-Free Matte Stage for Unnamed Living Cultures
 * ========================================================================== */

export interface FreeCultureItem {
  readonly id: string;
  /** Deterministic seed mapped across the 6x6 culture matrix (defaults to id). */
  readonly seed?: string;
  readonly form?: LivingCultureForm;
  readonly pigment?: LivingCulturePigment;
  readonly state: LivingCultureState;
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

function resolveListboxKeyIndex(key: string, index: number, length: number): number | null {
  if (length <= 0) return null;
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % length;
  if (key === "ArrowLeft" || key === "ArrowUp") return (index - 1 + length) % length;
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
  animated = true,
  avatarSize = 54,
  className,
}: FreeCultureTrayProps) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeId = selectedId ?? cultures[0]?.id;
  const activeCulture = cultures.find((item) => item.id === activeId) ?? cultures[0];

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const nextIndex = resolveListboxKeyIndex(event.key, index, cultures.length);
    if (nextIndex === null) return;
    event.preventDefault();
    const target = cultures[nextIndex];
    if (!target) return;
    onSelect?.(target.id);
    itemRefs.current[nextIndex]?.focus();
  }

  return (
    <div className={cx("yg-culture-tray", className)}>
      <div className="yg-culture-tray-stage" role="listbox" aria-label={label}>
        {cultures.map((culture, index) => {
          const selected = culture.id === activeId;
          return (
            <button
              key={culture.id}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              role="option"
              className="yg-culture-slot"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              data-selected={selected || undefined}
              data-state={culture.state}
              onClick={() => onSelect?.(culture.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <LivingCultureAvatar
                seed={culture.seed ?? culture.id}
                form={culture.form}
                pigment={culture.pigment}
                state={culture.state}
                size={avatarSize}
                animated={animated}
                trackCursor={selected}
                externalGaze={externalGaze}
                label=""
              />
              <span className="yg-culture-role">{culture.roleLabel}</span>
              <span className="yg-culture-state" data-state={culture.state}>
                {CULTURE_STATE_COPY[culture.state]}
              </span>
            </button>
          );
        })}
      </div>
      {activeCulture?.summary && (
        <div className="yg-culture-tray-foot" role="status">
          <span className="yg-culture-foot-role">{activeCulture.roleLabel}</span>
          <span className="yg-culture-foot-summary">{activeCulture.summary}</span>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 2. QuantizedLedger — Hairline Ledger with Monochrome Bead Track & Trace Stem
 * ========================================================================== */

export interface QuantizedLedgerRow {
  readonly id: string;
  readonly index?: string;
  readonly title: string;
  readonly valueLabel: string;
  /** Normalized fill ratio (0..1) mapped onto 10 monochrome quantized beads. */
  readonly ratio: number;
  readonly status?: "verified" | "pending" | "breach" | "neutral";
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
  } | null
> = {
  verified: { variant: "equals", tone: "success", label: "Verified" },
  breach: { variant: "cross", tone: "danger", label: "Breach" },
  pending: { variant: "asterisk", tone: "warning", label: "Pending" },
  neutral: null,
};

function QuantizedLedgerItem({
  row,
  indexCode,
  isOpen,
  onToggle,
}: {
  row: QuantizedLedgerRow;
  indexCode: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const hasTrace = Boolean(row.trace?.length || row.detail);
  const filledBeads = Math.max(
    0,
    Math.min(
      BEAD_SLOTS.length,
      Math.round(Math.max(0, Math.min(1, row.ratio)) * BEAD_SLOTS.length),
    ),
  );
  const statusGlyph = row.status ? LEDGER_STATUS_GLYPHS[row.status] : null;
  const traceSteps = row.trace ?? [];

  return (
    <li className="yg-ledger-item" data-open={isOpen || undefined}>
      <div className="yg-ledger-row">
        <button
          type="button"
          className="yg-ledger-trigger"
          disabled={!hasTrace}
          aria-expanded={hasTrace ? isOpen : undefined}
          onClick={() => {
            if (hasTrace) onToggle();
          }}
        >
          <span className="yg-ledger-index">{indexCode}</span>
          <span className="yg-ledger-title">{row.title}</span>
          <span className="yg-ledger-beads" aria-hidden="true">
            {BEAD_SLOTS.map((bead) => (
              <span
                key={bead.id}
                className="yg-ledger-bead"
                data-lit={bead.rank < filledBeads || undefined}
              />
            ))}
          </span>
          <span className="yg-ledger-value">{row.valueLabel}</span>
          <span className="yg-ledger-end">
            {statusGlyph && (
              <KineticGlyph
                variant={statusGlyph.variant}
                size={12}
                tone={statusGlyph.tone}
                label={statusGlyph.label}
              />
            )}
            {hasTrace && <KineticGlyph variant={isOpen ? "minus" : "plus"} size={12} />}
          </span>
        </button>
      </div>
      {hasTrace && isOpen && (
        <div className="yg-ledger-trace">
          {row.detail && <div className="yg-ledger-detail">{row.detail}</div>}
          {traceSteps.length > 0 && (
            <ol className="yg-ledger-stem">
              {traceSteps.map((step) => (
                <li key={`${row.id}:${step}`} className="yg-ledger-step">
                  <span className="yg-ledger-step-dot" aria-hidden="true" />
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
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
      <ul className="yg-ledger-list">
        {rows.map((row, idx) => (
          <QuantizedLedgerItem
            key={row.id}
            row={row}
            indexCode={row.index ?? String(idx + 1).padStart(2, "0")}
            isOpen={expanded.includes(row.id)}
            onToggle={() => toggleRow(row.id)}
          />
        ))}
      </ul>
    </section>
  );
}

/* ============================================================================
 * 3. HonestRealityTray — 5x5 × Unavailability Matrix + Elapsed Age + Retry
 * ========================================================================== */

const REALITY_MATRIX_CELLS: readonly { readonly id: string; readonly center: boolean }[] =
  Array.from({ length: 25 }, (_, pos) => ({ id: `rm-${pos}`, center: pos === 12 }));

export interface HonestRealityTrayProps {
  title: string;
  reason: string;
  /** Elapsed age or failure tag, e.g. "× 14m". */
  elapsedLabel?: string;
  tone?: "unavailable" | "stale" | "breach";
  retryLabel?: string;
  onRetry?: () => void;
  pending?: boolean;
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
  className,
}: HonestRealityTrayProps) {
  return (
    <section
      className={cx("yg-reality-tray", className)}
      data-tone={tone}
      role="status"
      aria-live="polite"
    >
      <div className="yg-reality-matrix" aria-hidden="true">
        {REALITY_MATRIX_CELLS.map((cell) => (
          <span key={cell.id} className="yg-reality-cell" data-center={cell.center || undefined}>
            {"\u00d7"}
          </span>
        ))}
      </div>
      <div className="yg-reality-body">
        <div className="yg-reality-head">
          <strong className="yg-reality-title">{title}</strong>
          {elapsedLabel && <span className="yg-reality-elapsed">{elapsedLabel}</span>}
        </div>
        <span className="yg-reality-reason">{reason}</span>
      </div>
      {onRetry && (
        <div className="yg-reality-action">
          <Button emphasis="soft" size="compact" pending={pending} onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      )}
    </section>
  );
}
