"use client";
import { type ReactNode, useId } from "react";
import { Badge } from "../controls/feedback.js";
import {
  KineticGlyph,
  type KineticGlyphTone,
  type KineticGlyphVariant,
} from "../controls/kinetic-glyph.js";
import { PressTarget } from "../controls/press-target.js";
import { cx, Heading, Icon } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import { ProvenanceBadge } from "./agent-native.js";
import { HonestRealityTray } from "./atelier-instruments.js";
import { DetailInk } from "./detail-ink.js";

export { Trace, type TraceEvent } from "./editorial.js";
export { WorkEvent, type WorkEventRecord } from "./operations.js";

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
            <PressTarget
              key={art.id}
              type="button"
              className="yg-tool-artifact-chip"
              disabled={!onOpenArtifact}
              onClick={() => onOpenArtifact?.(art.id)}
            >
              <Icon name="file" size={14} />
              <span>{art.label}</span>
              {art.kind && <span className="yg-meta">{art.kind}</span>}
            </PressTarget>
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
