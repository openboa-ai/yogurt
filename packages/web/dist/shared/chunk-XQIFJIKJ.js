"use client";
import {
  SWEEP_DURATION_MS,
  cx,
  prefersReducedMotion,
  runCanvasSweep,
  sampleSurfaces
} from "./chunk-FLBH3ER4.js";

// packages/web/src/foundation/ink-arrival.tsx
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function intersectsViewport(content) {
  const bounds = content.getBoundingClientRect();
  return bounds.bottom > 0 && bounds.top < window.innerHeight && bounds.right > 0 && bounds.left < window.innerWidth;
}
function canDrawInk() {
  return typeof requestAnimationFrame === "function" && !prefersReducedMotion() && !window.matchMedia?.("(forced-colors: active)").matches;
}
function hiddenInk(content) {
  return content.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false;
}
function watchExit(content, stop) {
  if (typeof IntersectionObserver === "undefined") return;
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
function watchInkActivity(content, stop) {
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  const doc = content.ownerDocument;
  for (const event of ["keydown", "pointerdown"]) {
    doc.addEventListener(event, stop, options);
  }
  content.addEventListener("input", stop, options);
  content.addEventListener("scroll", stop, options);
  doc.defaultView?.addEventListener("resize", stop, options);
  doc.addEventListener(
    "selectionchange",
    () => {
      const selection = doc.getSelection();
      if (selection && !selection.isCollapsed && selection.containsNode(content, true)) stop();
    },
    options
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
function InkArrival({
  active,
  inline = false,
  expansionOnly = false,
  skipInitial = false,
  ownLiveRegion = false,
  triggerKey,
  panelPaints,
  className,
  children
}) {
  const Tag = inline ? "span" : "div";
  const host = useRef(null);
  const bindHost = useCallback((node) => {
    host.current = node;
  }, []);
  const veil = useRef(null);
  const [drawing, setDrawing] = useState(null);
  const initiallyVisible = useRef(skipInitial && active);
  const firstKey = useRef(triggerKey);
  useLayoutEffect(() => {
    initiallyVisible.current &&= active && firstKey.current === triggerKey;
    const content = host.current;
    if (!active || !content || !canDrawInk()) {
      setDrawing(null);
      return;
    }
    const surfaces = panelPaints ? sampleSurfaces(content, panelPaints.current) : void 0;
    if (panelPaints && surfaces) panelPaints.current = surfaces.paints;
    const changed = surfaces?.changed ?? [];
    const visible = changed.length || content.textContent?.trim();
    setDrawing(!initiallyVisible.current && visible ? changed : null);
  }, [active, panelPaints, triggerKey]);
  useLayoutEffect(() => {
    const canvas = veil.current;
    const content = host.current;
    if (!drawing || !active || !canvas || !content) return;
    const finish = () => setDrawing(null);
    const panel = content.parentElement;
    let cancel;
    let observer;
    let opening = !expansionOnly;
    const unsubscribe = watchInkActivity(content, finish);
    const deadline = (typeof performance !== "undefined" ? performance.now() : Date.now()) + SWEEP_DURATION_MS / 2;
    let frame = requestAnimationFrame(function ready(now) {
      if (now > deadline || prefersReducedMotion() || content.closest("[data-sweeping]"))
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
        changedSurfaces: drawing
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
  return /* @__PURE__ */ jsxs(
    Tag,
    {
      ref: bindHost,
      className: cx("yg-causal-shutter-content", className),
      "data-yg-live-ink": ownLiveRegion ? "" : void 0,
      children: [
        children,
        active && drawing && /* @__PURE__ */ jsx("canvas", { ref: veil, className: "yg-shutter-veil", inert: true })
      ]
    }
  );
}

export {
  watchInkActivity,
  InkArrival
};
