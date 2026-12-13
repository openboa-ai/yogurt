"use client";
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { Button } from "../controls/actions.js";
import { KineticGlyph } from "../controls/kinetic-glyph.js";
import { cx } from "../foundation/foundation.js";
import { MarkdownView } from "./markdown-view.js";

interface StreamToken {
  key: string;
  text: string;
  whitespace: boolean;
}

function tokenizeStreamingText(value: string): StreamToken[] {
  if (!value) return [];
  const tokens: StreamToken[] = [];
  let offset = 0;
  for (const part of value.split(/(\s+)/)) {
    tokens.push({ key: `w-${offset}`, text: part, whitespace: /\s+/.test(part) });
    offset += part.length;
  }
  return tokens;
}

export type StreamingReplyStatus = "streaming" | "complete" | "partial" | "interrupted";

export interface StreamingReplyProps {
  value: string;
  active?: boolean;
  /** "plain" = compact animated token box; "markdown" = full-width structured Markdown + steps host. */
  format?: "plain" | "markdown";
  fullWidth?: boolean;
  steps?: ReactNode;
  status?: StreamingReplyStatus;
  provenance?: { source: string; asOf?: string };
  onResume?: () => void;
  className?: string;
}

const STREAM_STATUS_LABEL: Record<StreamingReplyStatus, string> = {
  streaming: "Streaming",
  complete: "Complete",
  partial: "Partial output",
  interrupted: "Interrupted — partial output",
};

function StreamingReplyFooter({
  status,
  provenance,
  onResume,
}: {
  status: StreamingReplyStatus;
  provenance?: { source: string; asOf?: string };
  onResume?: () => void;
}) {
  const isIncomplete = status === "partial" || status === "interrupted";
  if (!isIncomplete && !provenance) return null;
  const glyphVariant = status === "streaming" ? "asterisk" : isIncomplete ? "minus" : "equals";
  const glyphTone = isIncomplete ? "warning" : "neutral";
  const sourceTail = provenance
    ? `· ${provenance.source}${provenance.asOf ? ` · ${provenance.asOf}` : ""}`
    : null;
  return (
    <footer className="yg-streaming-foot">
      <span className="yg-streaming-status" data-status={status}>
        <KineticGlyph variant={glyphVariant} size={11} tone={glyphTone} />
        <span>{STREAM_STATUS_LABEL[status]}</span>
        {sourceTail && <span>{sourceTail}</span>}
      </span>
      {isIncomplete && onResume && (
        <Button emphasis="soft" size="compact" onClick={onResume}>
          Resume
        </Button>
      )}
    </footer>
  );
}

function StructuredStreamingReply({
  value,
  format,
  steps,
  status,
  provenance,
  onResume,
  className,
}: {
  value: string;
  format: "plain" | "markdown";
  steps?: ReactNode;
  status: StreamingReplyStatus;
  provenance?: { source: string; asOf?: string };
  onResume?: () => void;
  className?: string;
}) {
  const active = status === "streaming";
  return (
    <div
      className={cx("yg-streaming-structured", className)}
      aria-busy={active || undefined}
      data-status={status}
    >
      {steps && <div className="yg-streaming-steps">{steps}</div>}
      {value ? (
        format === "markdown" ? (
          <MarkdownView content={value} />
        ) : (
          <p className="yg-streaming-plain">{value}</p>
        )
      ) : (
        <span className="yg-meta yg-streaming-placeholder">
          {active && !provenance && <KineticGlyph variant="asterisk" className="yg-spinner" />}
          {active ? "Streaming response…" : "No response received."}
        </span>
      )}
      <StreamingReplyFooter status={status} provenance={provenance} onResume={onResume} />
    </div>
  );
}

/**
 * Legacy streaming reply block kept for `@openboa/yogurt@2.0` compatibility.
 * @deprecated Prefer `ExecutionTimeline`, `MarkdownView`, and `Receipt` for observable agent output.
 */
export function StreamingReply({
  value,
  active = false,
  format = "plain",
  fullWidth = false,
  steps,
  status,
  provenance,
  onResume,
  className,
}: StreamingReplyProps) {
  const surface = useRef<HTMLDivElement>(null);
  const reply = useRef<HTMLDivElement>(null);
  const wait = useRef<HTMLSpanElement>(null);
  const wasActive = useRef(active);
  const streaming = active || wasActive.current;
  const resolvedStatus: StreamingReplyStatus = status ?? (active ? "streaming" : "complete");
  const structured =
    format === "markdown" || fullWidth || Boolean(steps || provenance || status !== undefined);

  useLayoutEffect(() => {
    if (structured) return;
    const box = surface.current;
    const words = reply.current;
    const thinking = wait.current;
    if (!box || !words || !thinking) return;
    const resize = () => {
      const max = box.clientWidth;
      box.style.setProperty("--yg-reply-available", `${max}px`);
      const inline = value ? max : Math.min(max, thinking.offsetWidth + 28);
      const block = Math.max(40, words.offsetHeight + 18);
      box.style.setProperty("--yg-reply-width", `${inline}px`);
      box.style.setProperty("--yg-reply-height", `${block}px`);
    };
    if (active) wasActive.current = true;
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(words);
    observer.observe(thinking);
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, [structured, active, value]);

  if (structured) {
    return (
      <StructuredStreamingReply
        value={value}
        format={format}
        steps={steps}
        status={resolvedStatus}
        provenance={provenance}
        onResume={onResume}
        className={className}
      />
    );
  }

  return (
    <div ref={surface} className={cx("yg-streaming-shell", className)}>
      <div
        className="yg-streaming-reply"
        aria-busy={active || undefined}
        data-streaming={streaming || undefined}
      >
        <span ref={wait} className="yg-streaming-wait">
          {active && !value && (
            <>
              <KineticGlyph variant="asterisk" className="yg-spinner" />
              Thinking
            </>
          )}
        </span>
        <div ref={reply} className="yg-streaming-body">
          {tokenizeStreamingText(value).map((token) =>
            token.whitespace ? (
              token.text
            ) : (
              <span className="yg-streaming-word" key={token.key}>
                {token.text}
              </span>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
