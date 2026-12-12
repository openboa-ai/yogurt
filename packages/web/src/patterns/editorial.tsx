"use client";
import { AvatarFallback, AvatarImage, Avatar as SDKAvatar } from "@ui-sdk/react/avatar";
import { type ReactNode, useId, useState } from "react";
import { CopyButton } from "../controls/actions.js";
import { Badge } from "../controls/feedback.js";
import { cssVars, cx, type Density, Heading, Icon, type Tone } from "../foundation/foundation.js";

type Content = { children: ReactNode };
type NamedSection = Content & {
  title?: string;
  description?: string;
  headerAction?: ReactNode;
  action?: ReactNode;
};

function normalizeCardDensity(density?: Density): "compact" | "regular" | "spacious" {
  if (density === "compact") return "compact";
  if (density === "comfortable" || density === "spacious") return "spacious";
  return "regular";
}

export function Card({
  title,
  description,
  headerAction,
  children,
  action,
  density = "default",
  variant = "raised",
  className,
  "data-state": dataState,
}: NamedSection & {
  density?: Density;
  variant?: "raised" | "outlined" | "subtle";
  className?: string;
  "data-state"?: string;
}) {
  const hasHeader = Boolean(title || description || headerAction);
  return (
    <section
      className={cx("yg-card", className)}
      data-density={normalizeCardDensity(density)}
      data-variant={variant}
      data-state={dataState}
    >
      {hasHeader && (
        <header className="yg-card-header">
          <div className="yg-card-header-copy">
            {title && <Heading level={3}>{title}</Heading>}
            {description && <p className="yg-help">{description}</p>}
          </div>
          {headerAction && <div className="yg-card-header-action">{headerAction}</div>}
        </header>
      )}
      <div className="yg-card-body">{children}</div>
      {action && <footer className="yg-card-footer">{action}</footer>}
    </section>
  );
}

export function GridList({
  label,
  items,
  minWidth = 128,
}: {
  label: string;
  items: { id: string; content: ReactNode }[];
  minWidth?: number;
}) {
  return (
    <ul
      className="yg-grid-list"
      aria-label={label}
      style={cssVars({ "--yg-cell": `${Math.max(1, minWidth)}px` })}
    >
      {items.map((item) => (
        <li key={item.id}>{item.content}</li>
      ))}
    </ul>
  );
}

export function ListHeader({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <header className="yg-section-line">
      <div>
        <Heading level={3}>{title}</Heading>
        {detail && <span className="yg-help">{detail}</span>}
      </div>
      {action}
    </header>
  );
}

export function PageHeader({
  title,
  detail,
  eyebrow,
  subtitle,
  leading,
  action,
  featured = false,
  className,
}: {
  title: string;
  detail?: string;
  eyebrow?: string;
  subtitle?: string;
  leading?: ReactNode;
  action?: ReactNode;
  featured?: boolean;
  className?: string;
}) {
  return (
    <header
      className={cx("yg-section-line", "yg-page-header", className)}
      data-featured={featured || undefined}
    >
      <div>
        {eyebrow && <p className="yg-meta">{eyebrow}</p>}
        <div className="yg-page-header-title">
          {leading}
          <Heading level={1} tabIndex={-1}>
            {title}
          </Heading>
        </div>
        {subtitle && <p className="yg-page-header-subtitle">{subtitle}</p>}
        {detail && <p className="yg-page-header-detail">{detail}</p>}
      </div>
      {action && <div className="yg-page-header-actions">{action}</div>}
    </header>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <span className="yg-loading" role="status" aria-label={label}>
      <span className="yg-spinner" aria-hidden="true" />
    </span>
  );
}

const avatarSizes = { compact: 26, regular: 36, large: 44 } as const;

export function Avatar({
  label,
  src,
  size = 36,
}: {
  label: string;
  src?: string;
  size?: number | keyof typeof avatarSizes;
}) {
  const [prevSrc, setPrevSrc] = useState(src);
  const [broken, setBroken] = useState(false);
  if (src !== prevSrc) {
    setPrevSrc(src);
    setBroken(false);
  }
  const px = typeof size === "number" ? size : avatarSizes[size];
  const initials = label
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => Array.from(s)[0])
    .join("")
    .toUpperCase();
  return (
    <SDKAvatar
      role="img"
      aria-label={label}
      className="yg-avatar"
      style={cssVars({ "--yg-avatar-size": `${px}px` })}
    >
      {src && !broken && <AvatarImage src={src} alt="" onError={() => setBroken(true)} />}
      <AvatarFallback aria-hidden="true">{initials}</AvatarFallback>
    </SDKAvatar>
  );
}

export function CodeBlock({
  code,
  language,
  onCopy,
}: {
  code: string;
  language: string;
  onCopy?: (text: string) => Promise<void>;
}) {
  return (
    <section className="yg-code" aria-label={`${language} code`}>
      <header>
        <span>{language}</span>
        <CopyButton value={code} onCopy={onCopy} presentation="quiet" errorLabel="Copy failed" />
      </header>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </section>
  );
}

export interface TraceEvent {
  id: string;
  title: string;
  detail: ReactNode;
  state?: "working" | "complete" | "failed" | "flagged";
  latency?: string;
  index?: string;
}

const traceStateMeta: Record<NonNullable<TraceEvent["state"]>, { label: string; tone: Tone }> = {
  working: { label: "Running", tone: "brand" },
  complete: { label: "Done", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  flagged: { label: "Flagged", tone: "warning" },
};

export function Trace({ label, events }: { label: string; events: TraceEvent[] }) {
  const id = useId();
  return (
    <section className="yg-trace" aria-labelledby={id}>
      <div className="yg-trace-header">
        <Heading id={id} level={4}>
          {label}
        </Heading>
        <span className="yg-trace-count">
          {events.length} {events.length === 1 ? "step" : "steps"}
        </span>
      </div>
      <ol>
        {events.map((e, i) => {
          const state = e.state && traceStateMeta[e.state];
          const stepIndex = e.index ?? String(i + 1).padStart(2, "0");
          return (
            <li key={e.id}>
              <details>
                <summary>
                  <span className="yg-trace-index">{stepIndex}</span>
                  <span className="yg-trace-title">{e.title}</span>
                  {e.latency && <span className="yg-trace-latency">{e.latency}</span>}
                  {state && <Badge tone={state.tone}>{state.label}</Badge>}
                  <Icon name="down" size={14} />
                </summary>
                <div>{e.detail}</div>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
