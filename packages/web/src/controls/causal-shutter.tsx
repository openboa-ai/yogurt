"use client";
import { type ReactNode, useCallback, useLayoutEffect, useRef, useState } from "react";
import {
  clearCanvas,
  paintBayerFill,
  prefersReducedMotion,
  runCanvasSweep,
  sampleSurfaces,
} from "../foundation/bayer-shutter.js";
import { cx } from "../foundation/foundation.js";
import { watchInkActivity } from "../foundation/ink-arrival.js";

export type CausalShutterMode = "optical" | "dither" | "bayer";

export interface CausalShutterProps {
  /** Optical and dither reveal content. Bayer fills reflect deliberate hold progress. */
  mode?: CausalShutterMode;
  /** Increment or change this key to fire a single bounded causal canvas sweep. */
  triggerKey?: string | number;
  /** Normalized progress (0..1) for mode="bayer". At 0 the canvas stays unmounted and quiet. */
  progress?: number;
  /** Opt in only for decorative lettering. Keep labels, values and instructions stable. */
  decodeText?: boolean;
  /** Mark a shutter that owns its own live region (`role="log"` / `role="status"`). */
  ownLiveRegion?: boolean;
  children?: ReactNode;
  className?: string;
}

function CausalShutterSweepCanvas({
  mode,
  hostRef,
  contentRef,
  sample,
  decodeText,
  onComplete,
}: {
  mode: "optical" | "dither";
  hostRef: { current: HTMLDivElement | null };
  contentRef: { current: HTMLDivElement | null };
  sample: ReturnType<typeof sampleSurfaces> | null;
  decodeText: boolean;
  onComplete: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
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
      changedSurfaces: sample?.changed,
      previousText: sample?.previousText,
      decodeText,
    });
    const unsubscribe =
      contentEl && !decodeText
        ? watchInkActivity(contentEl, () => {
            cancel();
            done();
          })
        : undefined;
    return () => {
      unsubscribe?.();
      cancel();
    };
  }, [mode, hostRef, contentRef, sample, decodeText]);

  return <canvas ref={ref} className="yg-shutter-veil" />;
}

export function CausalShutter({
  mode = "optical",
  triggerKey = 0,
  progress = 0,
  decodeText = false,
  ownLiveRegion = false,
  children,
  className,
}: CausalShutterProps) {
  const [sweepRun, setSweepRun] = useState({ id: 0, active: false });
  const previousKey = useRef(triggerKey);
  const hostRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const bayerCanvasRef = useRef<HTMLCanvasElement>(null);
  const surfaces = useRef<ReturnType<typeof sampleSurfaces> | null>(null);
  const isSweepMode = mode === "optical" || mode === "dither";

  useLayoutEffect(() => {
    // Retained routes keep their state while hidden. Only the incoming route owns ink.
    if (hostRef.current?.closest("[hidden]")) {
      surfaces.current = null;
      previousKey.current = triggerKey;
      setSweepRun((prev) => (prev.active ? { id: prev.id, active: false } : prev));
      return;
    }
    if (mode === "optical" && hostRef.current) {
      surfaces.current = sampleSurfaces(hostRef.current, surfaces.current?.paints ?? new Map());
    } else {
      surfaces.current = null;
    }
    if (!isSweepMode) {
      previousKey.current = triggerKey;
      setSweepRun((prev) => (prev.active ? { id: prev.id, active: false } : prev));
      return;
    }
    if (previousKey.current === triggerKey) return;
    previousKey.current = triggerKey;
    if (prefersReducedMotion()) {
      setSweepRun((prev) => (prev.active ? { id: prev.id, active: false } : prev));
      return;
    }
    setSweepRun((prev) => ({ id: prev.id + 1, active: true }));
  }, [isSweepMode, triggerKey, mode]);

  const handleSweepComplete = useCallback(() => {
    setSweepRun((prev) => (prev.active ? { id: prev.id, active: false } : prev));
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

  return (
    <div
      ref={hostRef}
      className={cx("yg-causal-shutter", className)}
      data-mode={mode}
      data-yg-shutter={mode}
      data-yg-live-ink={ownLiveRegion ? "" : undefined}
      data-sweeping={sweepRun.active || undefined}
      data-bayer-active={bayerActive || undefined}
    >
      <div ref={contentRef} className="yg-causal-shutter-content">
        {children}
      </div>
      {isSweepMode && sweepRun.active && (
        <CausalShutterSweepCanvas
          key={sweepRun.id}
          mode={mode}
          hostRef={hostRef}
          contentRef={contentRef}
          sample={surfaces.current}
          decodeText={decodeText}
          onComplete={handleSweepComplete}
        />
      )}
      {bayerActive && <canvas ref={bayerCanvasRef} className="yg-bayer-canvas" />}
    </div>
  );
}
