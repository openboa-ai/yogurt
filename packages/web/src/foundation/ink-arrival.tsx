"use client";
import { type ReactNode, useCallback, useLayoutEffect, useRef, useState } from "react";
import { prefersReducedMotion, runCanvasSweep, sampleSurfaces } from "./bayer-shutter.js";
import { cx } from "./foundation.js";
import { SWEEP_DURATION_MS } from "./motion-cells.js";

function intersectsViewport(content: HTMLElement) {
  const bounds = content.getBoundingClientRect();
  return (
    bounds.bottom > 0 &&
    bounds.top < window.innerHeight &&
    bounds.right > 0 &&
    bounds.left < window.innerWidth
  );
}

function canDrawInk() {
  return (
    typeof requestAnimationFrame === "function" &&
    !prefersReducedMotion() &&
    !window.matchMedia?.("(forced-colors: active)").matches
  );
}

function hiddenInk(content: HTMLElement) {
  return content.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false;
}

function watchExit(content: HTMLElement, stop: () => void) {
  if (typeof IntersectionObserver === "undefined") return;
  // A newly expanded grid starts clipped to zero. It can only exit after
  // crossing into view, even when the first animation frame is delayed.
  let entered = false;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) entered = true;
      else if (entered) stop();
    }
  });
  observer.observe(content);
  return observer;
}

// A menu may be controlled by a sibling input or a trigger outside its portal.
// The first interaction takes precedence over the opening effect.
export function watchInkActivity(content: HTMLElement, stop: () => void) {
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  const doc = content.ownerDocument;
  for (const event of ["keydown", "pointerdown"]) {
    doc.addEventListener(event, stop, options);
  }
  // Selects can synchronize a hidden form control after their visible value
  // changes. That event must not cancel every new label in the document.
  content.addEventListener("input", stop, options);
  // A keyboard or assistive click inside a changing panel takes ownership immediately.
  content.addEventListener("click", stop, options);
  // Only scrolling inside the measured content can move a line separately
  // from its canvas. An opening panel may itself move with its anchor.
  content.addEventListener("scroll", stop, options);
  doc.defaultView?.addEventListener("resize", stop, options);
  doc.addEventListener(
    "selectionchange",
    () => {
      const selection = doc.getSelection();
      if (selection && !selection.isCollapsed && selection.containsNode(content, true)) stop();
    },
    options,
  );
  content.addEventListener("pointermove", stop, options);
  const original = content.textContent;
  const changes = new MutationObserver(() => {
    if (content.textContent !== original) stop();
  });
  changes.observe(content, { childList: true, subtree: true, characterData: true });
  return () => {
    controller.abort();
    changes.disconnect();
  };
}

type Surfaces = ReturnType<typeof sampleSurfaces>;
export type PanelPaints = Surfaces["paints"];

// Mounted siblings share the last visible panel's paint, never its nodes.
function samplePanel(content: HTMLElement, panelPaints?: { current: PanelPaints }) {
  if (!panelPaints) return;
  const surfaces = sampleSurfaces(content, panelPaints.current);
  panelPaints.current = surfaces.paints;
  return surfaces;
}

function hasInk(content: HTMLElement, surfaces?: Surfaces) {
  return surfaces?.changed.length || content.textContent?.trim();
}

function canStartReadout(content: HTMLElement, lastUpdate: { current: number }) {
  // A running counter must stay readable. Once updates arrive faster
  // than a sweep, settle immediately until the stream pauses.
  const now = performance.now();
  const elapsed = now - lastUpdate.current;
  lastUpdate.current = now;
  return elapsed >= SWEEP_DURATION_MS && intersectsViewport(content);
}

function readout(content: HTMLElement, prior?: string, next?: string) {
  const previousText = new WeakMap<Node, string>();
  const text = content.firstChild;
  if (
    prior !== undefined &&
    prior !== next &&
    text?.nodeType === Node.TEXT_NODE &&
    text.nodeValue === next
  )
    previousText.set(text, prior);
  return { changed: [], previousText };
}

/** Use the existing content box. The sweep never replaces or decodes its children. */
export function InkArrival({
  active,
  inline = false,
  expansionOnly = false,
  skipInitial = false,
  discrete = false,
  ownLiveRegion = false,
  triggerKey,
  panelPaints,
  className,
  children,
}: {
  active: boolean;
  inline?: boolean;
  expansionOnly?: boolean;
  skipInitial?: boolean;
  discrete?: boolean;
  ownLiveRegion?: boolean;
  triggerKey?: string;
  panelPaints?: { current: PanelPaints };
  className?: string;
  children: ReactNode;
}) {
  const Tag = inline ? "span" : "div";
  const host = useRef<HTMLElement | null>(null);
  const bindHost = useCallback((node: HTMLElement | null) => {
    host.current = node;
  }, []);
  const veil = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState<Pick<Surfaces, "changed" | "previousText"> | null>(null);
  const initiallyVisible = useRef(skipInitial && active);
  const firstKey = useRef(triggerKey);
  const lastKey = useRef(triggerKey);
  const lastUpdate = useRef(-Infinity);

  useLayoutEffect(() => {
    initiallyVisible.current &&= active && firstKey.current === triggerKey;
    const content = host.current;
    const prior = lastKey.current;
    lastKey.current = triggerKey;
    if (!active || !content || (initiallyVisible.current && !panelPaints) || !canDrawInk()) {
      setDrawing(null);
      return;
    }
    if (discrete && !canStartReadout(content, lastUpdate)) {
      setDrawing(null);
      return;
    }
    const surfaces = samplePanel(content, panelPaints);
    if (initiallyVisible.current || !hasInk(content, surfaces)) {
      setDrawing(null);
      return;
    }
    setDrawing(surfaces ?? readout(content, prior, triggerKey));
  }, [active, discrete, panelPaints, triggerKey]);

  useLayoutEffect(() => {
    const canvas = veil.current;
    const content = host.current;
    if (!drawing || !active || !canvas || !content) return;
    const finish = () => setDrawing(null);
    const panel = content.parentElement;
    let cancel: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;
    let opening = !expansionOnly;
    const unsubscribe = watchInkActivity(content, finish);

    // The SDK holds a new panel closed for its first frame. Stage the
    // ink synchronously before the first visible paint. Hydrated open panels
    // have no starting phase and must keep their already visible text.
    const deadline =
      (typeof performance !== "undefined" ? performance.now() : Date.now()) + SWEEP_DURATION_MS / 2;
    let frame = requestAnimationFrame(function ready(now) {
      if (
        now > deadline ||
        prefersReducedMotion() ||
        content.closest("[data-sweeping]") ||
        content.parentElement?.closest("[data-yg-inking]")
      )
        return finish();
      const starting = panel?.hasAttribute("data-starting-style");
      opening ||= !!starting;
      if (!opening) return finish();
      if (starting || hiddenInk(content)) {
        frame = requestAnimationFrame(ready);
        return;
      }
      if (!intersectsViewport(content)) return finish();
      cancel = runCanvasSweep(canvas, "optical", finish, {
        contentEl: content,
        changedSurfaces: drawing.changed,
        previousText: drawing.previousText,
      });
      observer = watchExit(content, finish);
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      unsubscribe();
      cancel?.();
    };
  }, [active, drawing, expansionOnly]);

  return (
    <Tag
      ref={bindHost}
      className={cx("yg-causal-shutter-content", className)}
      data-yg-inking={drawing ? "" : undefined}
      data-yg-live-ink={ownLiveRegion ? "" : undefined}
    >
      {children}
      {active && drawing && <canvas ref={veil} className="yg-shutter-veil" inert />}
    </Tag>
  );
}

// A discrete readout has no entrance. Rich children own their own feedback.
export function ChangedInk({ children }: { children: ReactNode }) {
  if (typeof children !== "string" && typeof children !== "number") return children;
  const text = String(children);
  return (
    <InkArrival active inline discrete skipInitial triggerKey={text}>
      {text}
    </InkArrival>
  );
}
