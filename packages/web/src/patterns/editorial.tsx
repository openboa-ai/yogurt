"use client";
import { AvatarFallback, AvatarImage, Avatar as SDKAvatar } from "@ui-sdk/react/avatar";
import {
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button, CopyButton } from "../controls/actions.js";
import { Badge, Toast } from "../controls/feedback.js";
import { cssVars, cx, type Density, Heading, Icon, type Tone } from "../foundation/foundation.js";
import { playSprings, snap, springPreset } from "../foundation/spring-motion.js";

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

type SwipeSample = { time: number; x: number };
type SwipeGesture = {
  id: number;
  x: number;
  y: number;
  start: number;
  axis?: "x" | "y";
  samples: SwipeSample[];
};

function computeSwipeVelocity(samples: SwipeSample[], now: number): number {
  const first = samples[0];
  const last = samples.at(-1) ?? first;
  if (!first || !last) return 0;
  const elapsed = last.time - first.time;
  return elapsed > 0 && now - last.time <= 80 ? (last.x - first.x) / elapsed : 0;
}

function lockSwipeAxis(gesture: SwipeGesture, event: PointerEvent<HTMLDivElement>): number {
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  if (!gesture.axis && Math.max(Math.abs(dx), Math.abs(dy)) >= 6) {
    gesture.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (gesture.axis === "x") event.currentTarget.setPointerCapture(event.pointerId);
  }
  return dx;
}

function recordSwipeSample(samples: SwipeSample[], time: number, x: number) {
  samples.push({ time, x });
  while (samples.length > 2) {
    const oldest = samples[0];
    if (!oldest || time - oldest.time <= 80) break;
    samples.shift();
  }
}

function SwipeToast({
  message,
  disabled,
  exiting,
  onDismiss,
}: {
  message: string;
  disabled: boolean;
  exiting: boolean;
  onDismiss: () => void;
}) {
  const card = useRef<HTMLDivElement>(null);
  const motion = useRef(springPreset(0, "snappy"));
  const stop = useRef<(() => void) | undefined>(undefined);
  const active = useRef<SwipeGesture | null>(null);
  const wasDisabled = useRef(disabled);

  useEffect(
    () => () => {
      active.current = null;
      stop.current?.();
    },
    [],
  );

  useLayoutEffect(() => {
    if (disabled) {
      active.current = null;
      stop.current?.();
    }
    if ((disabled && !exiting) || (!disabled && wasDisabled.current)) {
      snap(motion.current, 0);
      if (card.current) {
        card.current.style.translate = "0px 0";
        card.current.style.opacity = "1";
      }
    }
    wasDisabled.current = disabled;
  }, [disabled, exiting]);

  function paint(x: number) {
    if (!card.current) return;
    card.current.style.translate = `${x}px 0`;
    card.current.style.opacity = String(Math.max(0.3, 1 - Math.abs(x) / 240));
  }
  function settle(velocity = 0) {
    const state = motion.current;
    stop.current?.();
    state.target = 0;
    state.velocity = velocity * 1000;
    stop.current = playSprings([state], () => paint(state.position));
  }
  function release(event: PointerEvent<HTMLDivElement>) {
    const gesture = active.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    active.current = null;
    if (gesture.axis !== "x") {
      settle();
      return;
    }
    const velocity = computeSwipeVelocity(gesture.samples, event.timeStamp);
    const x = motion.current.position;
    const committed =
      event.type === "pointerup" &&
      (Math.abs(x) > 100 || (Math.abs(velocity) > 0.11 && Math.sign(x) === Math.sign(velocity)));
    settle(velocity);
    if (committed && !disabled) onDismiss();
  }

  return (
    <div
      ref={card}
      className="yg-toast-swipe"
      onPointerDown={(event) => {
        if (
          disabled ||
          active.current ||
          !event.isPrimary ||
          event.button !== 0 ||
          (event.target instanceof Element &&
            event.target.closest(
              "button, a, input, textarea, select, [contenteditable]:not([contenteditable='false'])",
            ))
        ) {
          return;
        }
        stop.current?.();
        active.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          start: motion.current.position,
          samples: [{ time: event.timeStamp, x: motion.current.position }],
        };
      }}
      onPointerMove={(event) => {
        const gesture = active.current;
        if (!gesture || gesture.id !== event.pointerId) return;
        const dx = lockSwipeAxis(gesture, event);
        if (gesture.axis !== "x") return;
        snap(motion.current, gesture.start + dx);
        paint(motion.current.position);
        recordSwipeSample(gesture.samples, event.timeStamp, motion.current.position);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) release(event);
      }}
    >
      <Toast message={message} onDismiss={onDismiss} />
    </div>
  );
}

type ToastEntry = { id: string; message: string; exiting: boolean };

function hasPopoverApi(
  el: HTMLElement,
): el is HTMLElement & { showPopover: () => void; hidePopover?: () => void } {
  return "showPopover" in el && typeof el.showPopover === "function";
}

function syncTopLayerPopover(el: HTMLElement | null, hasEntries: boolean) {
  if (!el || !hasPopoverApi(el)) return;
  try {
    if (el.matches(":popover-open")) el.hidePopover?.();
    if (hasEntries) el.showPopover();
  } catch {
    /* ignore unsupported popover state */
  }
}

function reconcileToastEntries(
  items: { id: string; message: string }[],
  entries: ToastEntry[],
  ids: Set<string>,
): ToastEntry[] | null {
  const active = items.map((item) => {
    const existing = entries.find(
      (entry) => entry.id === item.id && !entry.exiting && entry.message === item.message,
    );
    return existing ?? { ...item, exiting: false };
  });
  const leaving = entries
    .filter((entry) => !ids.has(entry.id))
    .map((entry) => (entry.exiting ? entry : { ...entry, exiting: true }));
  const next = [...active, ...leaving];
  const unchanged =
    next.length === entries.length &&
    next.every((entry, index) => {
      const prev = entries[index];
      return (
        prev !== undefined &&
        entry.id === prev.id &&
        entry.message === prev.message &&
        entry.exiting === prev.exiting
      );
    });
  return unchanged ? null : next;
}

function shiftFocusFromLeavingToast(host: HTMLElement | null, activeIds: Set<string>) {
  if (!host) return;
  const focus = host.ownerDocument.activeElement;
  const focusedEntry =
    focus instanceof Element ? focus.closest<HTMLElement>("[data-yg-toast-id]") : null;
  if (!focusedEntry || !host.contains(focusedEntry)) return;
  if (activeIds.has(focusedEntry.dataset.ygToastId ?? "")) return;
  const targets = [...host.querySelectorAll<HTMLElement>("[data-yg-toast-id]")];
  const replacement = targets
    .find((node) => activeIds.has(node.dataset.ygToastId ?? "") && !node.closest("[inert]"))
    ?.querySelector<HTMLButtonElement>("button:not(:disabled)");
  replacement?.focus();
  if (!replacement || host.ownerDocument.activeElement !== replacement) host.focus();
}

function parseCssMs(value: string): number {
  return value.trim().endsWith("ms") ? Number.parseFloat(value) : Number.parseFloat(value) * 1000;
}

function measureExitAnimationMs(element: HTMLElement | undefined): number {
  if (!element) return 0;
  const style = getComputedStyle(element);
  const durations = style.animationDuration.split(",").map(parseCssMs);
  const delays = style.animationDelay.split(",").map(parseCssMs);
  const iterations = style.animationIterationCount.split(",").map((value) => Number(value.trim()));
  return durations.reduce((longest, duration, index) => {
    const count = iterations[index % iterations.length] ?? 1;
    const delay = delays[index % delays.length] ?? 0;
    return Number.isFinite(count) ? Math.max(longest, duration * count + delay) : Infinity;
  }, 0);
}

function pruneStaleTimers(
  timers: Map<string, ReturnType<typeof setTimeout>>,
  activeOrExitingIds: Set<string>,
  keepMatching: boolean,
) {
  for (const [id, timer] of timers) {
    const matches = activeOrExitingIds.has(id);
    if (matches !== keepMatching) {
      clearTimeout(timer);
      timers.delete(id);
    }
  }
}

export function ToastStack({
  items,
  onDismiss,
  label = "Notifications",
  presentation = "list",
  defaultExpanded = false,
  swipe = false,
  topLayer = false,
}: {
  items: { id: string; message: string }[];
  onDismiss: (id: string) => void;
  label?: string;
  presentation?: "list" | "stacked";
  defaultExpanded?: boolean;
  swipe?: boolean;
  topLayer?: boolean;
}) {
  const [entries, setEntries] = useState<ToastEntry[]>(() =>
    items.map((item) => ({ ...item, exiting: false })),
  );
  const currentIds = useRef(new Set(items.map((item) => item.id)));
  const currentEntries = useRef(entries);
  const root = useRef<HTMLElement>(null);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const collectionId = useId();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [stackGap, setStackGap] = useState(8);
  const priorPositions = useRef(new Map<string, { y: number; scale: number; depth: number }>());
  const toggleNode = useRef<HTMLButtonElement | null>(null);
  const restoreToggleFocus = useRef(false);

  const setToggleNode = useCallback((node: HTMLButtonElement | null) => {
    if (!node && toggleNode.current?.ownerDocument.activeElement === toggleNode.current) {
      restoreToggleFocus.current = true;
    }
    toggleNode.current = node;
  }, []);

  useEffect(() => {
    if (!topLayer) return;
    syncTopLayerPopover(root.current, entries.length > 0);
  }, [topLayer, entries.length]);

  useLayoutEffect(() => {
    currentIds.current = new Set(items.map((item) => item.id));
    currentEntries.current = entries;
  }, [items, entries]);

  const finish = useCallback((id: string, expected: ToastEntry) => {
    if (currentEntries.current.find((entry) => entry.id === id) !== expected) return;
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    if (!currentIds.current.has(id)) {
      setEntries((previous) => previous.filter((entry) => entry.id !== id || !entry.exiting));
    }
  }, []);

  useLayoutEffect(() => {
    const ids = new Set(items.map((item) => item.id));
    pruneStaleTimers(timers.current, ids, false);
    const next = reconcileToastEntries(items, entries, ids);
    if (!next) return;
    shiftFocusFromLeavingToast(root.current, ids);
    setEntries(next);
  }, [items, entries]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => {
      if (!media.matches) return;
      for (const timer of timers.current.values()) clearTimeout(timer);
      timers.current.clear();
      setEntries((previous) =>
        previous.filter((entry) => !entry.exiting || currentIds.current.has(entry.id)),
      );
    };
    media.addEventListener("change", settle);
    settle();
    return () => {
      media.removeEventListener("change", settle);
      for (const timer of timers.current.values()) clearTimeout(timer);
      timers.current.clear();
    };
  }, []);

  useEffect(() => {
    const exitingEntries = entries.filter((entry) => entry.exiting);
    const exitingIds = new Set(exitingEntries.map((entry) => entry.id));
    pruneStaleTimers(timers.current, exitingIds, true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (exitingIds.size > 0) {
        setEntries((previous) =>
          previous.filter((entry) => !entry.exiting || currentIds.current.has(entry.id)),
        );
      }
      return;
    }
    const toastNodes = [
      ...(root.current?.querySelectorAll<HTMLElement>("[data-yg-toast-id]") ?? []),
    ];
    for (const entry of exitingEntries) {
      if (timers.current.has(entry.id)) continue;
      const element = toastNodes.find((node) => node.dataset.ygToastId === entry.id);
      const total = measureExitAnimationMs(element);
      if (Number.isFinite(total)) {
        timers.current.set(
          entry.id,
          setTimeout(() => finish(entry.id, entry), Math.max(0, total) + 100),
        );
      }
    }
  }, [entries, finish]);

  useLayoutEffect(() => {
    if (presentation !== "stacked" || !root.current) return;
    const expectedIds = new Set(entries.map((entry) => entry.id));
    const nodes = [...root.current.querySelectorAll<HTMLElement>("[data-yg-toast-id]")].filter(
      (node) => node.dataset.ygToastId !== undefined && expectedIds.has(node.dataset.ygToastId),
    );
    const measure = () => {
      const host = root.current;
      if (!host) return;
      const next: Record<string, number> = {};
      for (const node of nodes) {
        const id = node.dataset.ygToastId;
        if (id) next[id] = node.offsetHeight;
      }
      setHeights((previous) =>
        Object.keys(previous).length === Object.keys(next).length &&
        Object.keys(next).every((key) => previous[key] === next[key])
          ? previous
          : next,
      );
      const gap = Number.parseFloat(getComputedStyle(host).rowGap);
      if (Number.isFinite(gap)) setStackGap(gap);
    };
    measure();
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    for (const node of nodes) observer?.observe(node);
    return () => observer?.disconnect();
  }, [entries, presentation]);

  const active = entries.filter((entry) => !entry.exiting);
  const showToggle = presentation === "stacked" && active.length > 1;
  useLayoutEffect(() => {
    const host = root.current;
    if (showToggle || !restoreToggleFocus.current || !host) return;
    restoreToggleFocus.current = false;
    const focused = host.ownerDocument.activeElement;
    if (focused && focused !== host.ownerDocument.body && focused.isConnected) return;
    const remaining = [...host.querySelectorAll<HTMLElement>("[data-yg-toast-id]")].find(
      (node) => currentIds.current.has(node.dataset.ygToastId ?? "") && !node.closest("[inert]"),
    );
    const target = remaining?.querySelector<HTMLButtonElement>("button:not(:disabled)") ?? host;
    target.focus();
    if (host.ownerDocument.activeElement !== target) host.focus();
  }, [showToggle]);

  const compact = presentation === "stacked" && !expanded && active.length > 1;
  const firstActiveId = active[0]?.id;
  const firstHeight = firstActiveId !== undefined ? (heights[firstActiveId] ?? 0) : 0;
  let offset = 0;
  const positions = new Map<string, { y: number; scale: number; depth: number }>();
  active.forEach((entry, index) => {
    const depth = Math.min(index, 2);
    positions.set(
      entry.id,
      compact
        ? { y: depth * stackGap, scale: 1 - depth * 0.05, depth: index }
        : { y: offset, scale: 1, depth: index },
    );
    offset += (heights[entry.id] ?? 0) + stackGap;
  });
  const stackHeight = compact
    ? firstHeight + Math.min(active.length - 1, 2) * stackGap
    : Math.max(0, offset - stackGap);
  useLayoutEffect(() => {
    if (presentation !== "stacked") return;
    priorPositions.current = positions;
  });

  const renderEntry = (item: ToastEntry, obscured = false) => (
    <div
      key={item.id}
      data-yg-toast-id={item.id}
      data-exiting={item.exiting || undefined}
      aria-hidden={item.exiting || undefined}
      inert={item.exiting || undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && item.exiting) finish(item.id, item);
      }}
    >
      {swipe ? (
        <SwipeToast
          message={item.message}
          disabled={item.exiting || obscured}
          exiting={item.exiting}
          onDismiss={() => {
            if (!item.exiting) onDismiss(item.id);
          }}
        />
      ) : (
        <Toast
          message={item.message}
          onDismiss={() => {
            if (!item.exiting) onDismiss(item.id);
          }}
        />
      )}
    </div>
  );

  const popoverAttr = topLayer ? ({ popover: "manual" } as const) : {};

  if (presentation === "stacked") {
    return (
      <section
        ref={root}
        {...popoverAttr}
        className={cx("yg-stack yg-toast-stack", topLayer && "yg-toast-top-layer")}
        aria-label={label}
        tabIndex={-1}
      >
        {showToggle && (
          <Button
            ref={setToggleNode}
            emphasis="quiet"
            size="compact"
            aria-controls={collectionId}
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "Show fewer" : `Show all ${active.length}`}
          </Button>
        )}
        <div
          id={collectionId}
          className="yg-toast-stack-stage"
          data-expanded={!compact}
          style={cssVars({ "--yg-toast-stack-height": `${stackHeight}px` })}
          onFocusCapture={(event) => {
            const target = event.target instanceof Element ? event.target : null;
            const entry = target?.closest<HTMLElement>("[data-yg-toast-id]");
            if (compact && entry && entry.dataset.ygToastId !== active[0]?.id) setExpanded(true);
          }}
        >
          {entries.map((item) => {
            const position = positions.get(item.id) ??
              priorPositions.current.get(item.id) ?? { y: 0, scale: 1, depth: 0 };
            return (
              <div
                key={item.id}
                className="yg-toast-stack-slot"
                data-behind={(compact && position.depth > 0) || undefined}
                style={cssVars({
                  "--yg-toast-y": `${position.y}px`,
                  "--yg-toast-scale": position.scale,
                  "--yg-toast-z": entries.length - position.depth,
                  "--yg-toast-max-height":
                    compact && position.depth > 0 ? `${firstHeight}px` : "none",
                })}
              >
                {renderEntry(item, compact && position.depth > 0)}
              </div>
            );
          })}
        </div>
      </section>
    );
  }
  return (
    <section
      ref={root}
      {...popoverAttr}
      className={cx("yg-stack yg-toast-stack", topLayer && "yg-toast-top-layer")}
      aria-label={label}
      tabIndex={-1}
    >
      {entries.map((item) => renderEntry(item))}
    </section>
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
