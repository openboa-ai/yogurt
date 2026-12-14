"use client";
import {
  watchInkActivity
} from "./chunk-XQIFJIKJ.js";
import {
  clearCanvas,
  cx,
  paintBayerFill,
  prefersReducedMotion,
  runCanvasSweep,
  sampleSurfaces
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/causal-shutter.tsx
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function CausalShutterSweepCanvas({
  mode,
  hostRef,
  contentRef,
  changedSurfaces,
  decodeText,
  onComplete
}) {
  const ref = useRef(null);
  const doneRef = useRef(onComplete);
  doneRef.current = onComplete;
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const contentEl = contentRef.current;
    const done = () => doneRef.current();
    const cancel = runCanvasSweep(canvas, mode, done, {
      hostEl: hostRef.current,
      contentEl,
      changedSurfaces,
      decodeText
    });
    const unsubscribe = contentEl && !decodeText ? watchInkActivity(contentEl, () => {
      cancel();
      done();
    }) : void 0;
    return () => {
      unsubscribe?.();
      cancel();
    };
  }, [mode, hostRef, contentRef, changedSurfaces, decodeText]);
  return /* @__PURE__ */ jsx("canvas", { ref, className: "yg-shutter-veil" });
}
function CausalShutter({
  mode = "optical",
  triggerKey = 0,
  progress = 0,
  decodeText = false,
  ownLiveRegion = false,
  children,
  className
}) {
  const [sweepRun, setSweepRun] = useState({ id: 0, active: false });
  const previousKey = useRef(triggerKey);
  const hostRef = useRef(null);
  const contentRef = useRef(null);
  const bayerCanvasRef = useRef(null);
  const surfaces = useRef({ paints: /* @__PURE__ */ new Map(), changed: [] });
  const isSweepMode = mode === "optical" || mode === "dither";
  useLayoutEffect(() => {
    if (hostRef.current?.closest("[hidden]")) {
      previousKey.current = triggerKey;
      setSweepRun((prev) => prev.active ? { id: prev.id, active: false } : prev);
      return;
    }
    if (mode === "optical" && hostRef.current && !prefersReducedMotion()) {
      surfaces.current = sampleSurfaces(hostRef.current, surfaces.current.paints);
    }
    if (!isSweepMode) {
      previousKey.current = triggerKey;
      setSweepRun((prev) => prev.active ? { id: prev.id, active: false } : prev);
      return;
    }
    if (previousKey.current === triggerKey) return;
    previousKey.current = triggerKey;
    if (prefersReducedMotion()) {
      setSweepRun((prev) => prev.active ? { id: prev.id, active: false } : prev);
      return;
    }
    setSweepRun((prev) => ({ id: prev.id + 1, active: true }));
  }, [isSweepMode, triggerKey, mode]);
  const handleSweepComplete = useCallback(() => {
    setSweepRun((prev) => prev.active ? { id: prev.id, active: false } : prev);
  }, []);
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const bayerActive = mode === "bayer" && clamped > 0;
  useLayoutEffect(() => {
    const canvas = bayerCanvasRef.current;
    if (!bayerActive || !canvas) {
      clearCanvas(canvas);
      return;
    }
    paintBayerFill(canvas, clamped, "--yg-brand");
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      paintBayerFill(canvas, clamped, "--yg-brand");
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [bayerActive, clamped]);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: hostRef,
      className: cx("yg-causal-shutter", className),
      "data-mode": mode,
      "data-yg-shutter": mode,
      "data-yg-live-ink": ownLiveRegion ? "" : void 0,
      "data-sweeping": sweepRun.active || void 0,
      "data-bayer-active": bayerActive || void 0,
      children: [
        /* @__PURE__ */ jsx("div", { ref: contentRef, className: "yg-causal-shutter-content", children }),
        isSweepMode && sweepRun.active && /* @__PURE__ */ jsx(
          CausalShutterSweepCanvas,
          {
            mode,
            hostRef,
            contentRef,
            changedSurfaces: surfaces.current.changed,
            decodeText,
            onComplete: handleSweepComplete
          },
          sweepRun.id
        ),
        bayerActive && /* @__PURE__ */ jsx("canvas", { ref: bayerCanvasRef, className: "yg-bayer-canvas" })
      ]
    }
  );
}

export {
  CausalShutter
};
