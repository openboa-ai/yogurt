"use client";
import {
  KineticGlyph
} from "./chunk-HWSDHSF2.js";
import {
  Icon,
  clearCanvas,
  cssVars,
  cx,
  paintBayerFill,
  prefersReducedMotion
} from "./chunk-FLBH3ER4.js";

// packages/web/src/patterns/motion-confirm.tsx
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function animateFillDrain(fill, releasedAt) {
  if (releasedAt <= 0 || typeof fill?.animate !== "function" || prefersReducedMotion()) {
    return void 0;
  }
  return fill.animate([{ transform: `scaleX(${releasedAt})` }, { transform: "scaleX(0)" }], {
    duration: releasedAt * 260,
    easing: "cubic-bezier(.23, 1, .32, 1)"
  });
}
function isPointerOutsideElement(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
}
function canStartHold(disabled, phase, event, activePointer) {
  return !(disabled || phase === "pending" || phase === "done" || event.isPrimary === false || event.button !== 0 || activePointer !== null);
}
function resolveHoldLabelKey(phase, showHolding, armed) {
  if (phase === "done") return "complete";
  if (phase === "pending") return "pending";
  if (showHolding) return "holding";
  if (armed) return "armed";
  return "ready";
}
function resolveHoldLabel(phase, armed, showHolding, label, holdingLabel, pendingLabel) {
  if (phase === "pending") return pendingLabel;
  if (armed) return `Confirm ${label}`;
  if (showHolding) return holdingLabel ?? "Keep holding";
  return label;
}
function HoldButtonLabel({
  phase,
  armed,
  showHolding,
  label,
  holdingLabel,
  pendingLabel
}) {
  const labelKey = resolveHoldLabelKey(phase, showHolding, armed);
  const displayLabel = resolveHoldLabel(
    phase,
    armed,
    showHolding,
    label,
    holdingLabel,
    pendingLabel
  );
  return /* @__PURE__ */ jsx("span", { className: "yg-confirm-label", children: phase === "done" ? /* @__PURE__ */ jsx(Icon, { name: "check", size: 16, className: "yg-hold-check" }) : phase === "pending" ? /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(KineticGlyph, { variant: "asterisk", className: "yg-spinner" }),
    pendingLabel
  ] }) : displayLabel }, labelKey);
}
function BayerHoldContent({
  phase,
  armed,
  showHolding,
  label,
  holdingLabel,
  pendingLabel,
  doneLabel,
  elapsedSec
}) {
  const displayLabel = phase === "done" ? doneLabel ?? label : resolveHoldLabel(phase, armed, showHolding, label, holdingLabel, pendingLabel);
  const glyphVariant = phase === "done" ? "equals" : "asterisk";
  return /* @__PURE__ */ jsxs("span", { className: "yg-hold-bayer-row", children: [
    /* @__PURE__ */ jsxs("span", { className: "yg-hold-bayer-left", children: [
      phase === "pending" ? /* @__PURE__ */ jsx(KineticGlyph, { variant: "asterisk", className: "yg-spinner" }) : /* @__PURE__ */ jsx(KineticGlyph, { variant: glyphVariant, size: 12 }),
      /* @__PURE__ */ jsx("span", { children: displayLabel })
    ] }),
    /* @__PURE__ */ jsx("span", { className: "yg-hold-bayer-timer", children: elapsedSec })
  ] });
}
function HoldButtonBody({
  isBayer,
  bayerCanvas,
  fillRef,
  phase,
  armed,
  showHolding,
  progress,
  label,
  holdingLabel,
  pendingLabel,
  doneLabel,
  elapsedSec
}) {
  if (!isBayer) {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("span", { ref: fillRef, className: "yg-confirm-fill", "aria-hidden": "true" }),
      /* @__PURE__ */ jsx(
        HoldButtonLabel,
        {
          phase,
          armed,
          showHolding,
          label,
          holdingLabel,
          pendingLabel
        }
      )
    ] });
  }
  const showFilled = progress > 0 && phase !== "done";
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("canvas", { ref: bayerCanvas, className: "yg-bayer-hold-canvas" }),
    /* @__PURE__ */ jsx("span", { className: "yg-confirm-label yg-confirm-label-base", children: /* @__PURE__ */ jsx(
      BayerHoldContent,
      {
        phase,
        armed,
        showHolding,
        label,
        holdingLabel,
        pendingLabel,
        doneLabel,
        elapsedSec
      }
    ) }),
    showFilled && /* @__PURE__ */ jsx("span", { className: "yg-confirm-label yg-confirm-label-filled", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
      BayerHoldContent,
      {
        phase,
        armed,
        showHolding,
        label,
        holdingLabel,
        pendingLabel,
        doneLabel,
        elapsedSec
      }
    ) })
  ] });
}
function HoldButton({
  label,
  holdingLabel,
  pendingLabel = "Executing\u2026",
  doneLabel,
  tone = "neutral",
  variant = "linear",
  fullWidth = false,
  durationMs = 1200,
  disabled = false,
  onConfirm,
  className
}) {
  const [phase, setPhase] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [armed, setArmed] = useState(false);
  const [showHolding, setShowHolding] = useState(false);
  const [hint, setHint] = useState(null);
  const amount = useRef(0);
  const fill = useRef(null);
  const bayerCanvas = useRef(null);
  const drain = useRef(void 0);
  const drainFrame = useRef(null);
  const active = useRef(null);
  const frame = useRef(null);
  const doneTimer = useRef(null);
  const mounted = useRef(true);
  const executing = useRef(false);
  const armedRef = useRef(false);
  const callback = useRef(onConfirm);
  callback.current = onConfirm;
  const setArmedState = useCallback((next) => {
    armedRef.current = next;
    setArmed(next);
  }, []);
  const isBayer = variant === "bayer";
  const holdDuration = Math.max(200, Number.isFinite(durationMs) ? durationMs : 1200);
  const bayerToken = tone === "danger" ? "--yg-danger-fill" : "--yg-brand";
  const stopFrame = useCallback(() => {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    if (drainFrame.current !== null) {
      cancelAnimationFrame(drainFrame.current);
      drainFrame.current = null;
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      executing.current = false;
      stopFrame();
      if (doneTimer.current !== null) {
        clearTimeout(doneTimer.current);
        doneTimer.current = null;
      }
      drain.current?.cancel();
    };
  }, [stopFrame]);
  useLayoutEffect(() => {
    if (!isBayer) return;
    const canvas = bayerCanvas.current;
    if (!canvas) return;
    if (phase === "done" || progress <= 0) {
      clearCanvas(canvas);
      return;
    }
    paintBayerFill(canvas, progress, bayerToken);
  }, [isBayer, phase, progress, bayerToken]);
  const startBayerDrain = useCallback((releasedAt) => {
    if (releasedAt <= 0 || prefersReducedMotion() || typeof requestAnimationFrame === "undefined") {
      setProgress(0);
      return;
    }
    const started = performance.now();
    const total = Math.max(90, releasedAt * 220);
    const step = (now) => {
      if (!mounted.current) return;
      const frac = Math.min(1, (now - started) / total);
      const eased = 1 - (1 - frac) ** 3;
      setProgress(releasedAt * (1 - eased));
      if (frac < 1) {
        drainFrame.current = requestAnimationFrame(step);
      } else {
        drainFrame.current = null;
        setProgress(0);
      }
    };
    drainFrame.current = requestAnimationFrame(step);
  }, []);
  const cancel = useCallback(
    (showEarlyHint = false) => {
      if (active.current === null) return;
      const releasedAt = amount.current;
      active.current = null;
      amount.current = 0;
      stopFrame();
      setShowHolding(false);
      setPhase("idle");
      if (isBayer) {
        startBayerDrain(releasedAt);
      } else {
        const anim = animateFillDrain(fill.current, releasedAt);
        if (anim) drain.current = anim;
        setProgress(0);
      }
      if (showEarlyHint && releasedAt > 0.08 && releasedAt < 1) {
        setHint(`Hold ${(holdDuration / 1e3).toFixed(1)}s to confirm`);
      }
    },
    [holdDuration, isBayer, startBayerDrain, stopFrame]
  );
  useEffect(() => {
    if (!disabled) return;
    cancel(false);
    stopFrame();
    setProgress(0);
    setArmedState(false);
  }, [disabled, cancel, setArmedState, stopFrame]);
  useEffect(() => {
    const onWindowBlur = () => cancel(false);
    window.addEventListener("blur", onWindowBlur);
    return () => window.removeEventListener("blur", onWindowBlur);
  }, [cancel]);
  const execute = useCallback(async () => {
    if (executing.current) return;
    executing.current = true;
    active.current = null;
    amount.current = 0;
    stopFrame();
    setShowHolding(false);
    setProgress(1);
    setHint(null);
    setPhase("pending");
    try {
      await callback.current();
      if (!mounted.current) {
        executing.current = false;
        return;
      }
      setProgress(0);
      setPhase("done");
      if (doneTimer.current !== null) clearTimeout(doneTimer.current);
      doneTimer.current = setTimeout(() => {
        doneTimer.current = null;
        executing.current = false;
        if (mounted.current) setPhase("idle");
      }, 1800);
    } catch (err) {
      executing.current = false;
      if (!mounted.current) return;
      setProgress(0);
      setPhase("error");
      setHint(err instanceof Error ? err.message : "Action failed. Try again.");
    }
  }, [stopFrame]);
  const start = (event) => {
    if (executing.current || !canStartHold(disabled, phase, event, active.current)) return;
    stopFrame();
    drain.current?.cancel();
    setArmedState(false);
    setHint(null);
    setPhase("holding");
    active.current = event.pointerId ?? 1;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const started = performance.now();
    const tick = (now) => {
      if (active.current === null || !mounted.current) return;
      const elapsed = now - started;
      const next = Math.min(1, elapsed / holdDuration);
      amount.current = next;
      setProgress(next);
      if (elapsed >= 150) setShowHolding(true);
      if (next >= 1) void execute();
      else frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  const holding = phase === "holding";
  const pending = phase === "pending";
  const done = phase === "done";
  const elapsedSec = `${((done ? 1 : progress) * (holdDuration / 1e3)).toFixed(1)}s`;
  const handleKeyboardClick = (detail) => {
    if (disabled || pending || done || executing.current || detail !== 0) return;
    if (armedRef.current) {
      setArmedState(false);
      void execute();
    } else {
      setArmedState(true);
    }
  };
  return /* @__PURE__ */ jsxs("span", { className: cx("yg-hold-wrap", className), "data-full": fullWidth || void 0, children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        disabled: disabled || pending,
        "aria-label": armed ? `Confirm ${label}` : label,
        "aria-busy": pending || void 0,
        className: "yg-hold-confirm",
        "data-tone": tone !== "neutral" ? tone : void 0,
        "data-variant": isBayer ? "bayer" : void 0,
        "data-full": fullWidth || void 0,
        "data-phase": phase,
        "data-holding": holding || void 0,
        "data-pending": pending || void 0,
        "data-done": done || void 0,
        style: cssVars({ "--yg-confirm-progress": progress }),
        onPointerDown: start,
        onPointerMove: (event) => {
          if (active.current === event.pointerId && isPointerOutsideElement(event)) {
            cancel(false);
          }
        },
        onPointerUp: () => cancel(true),
        onPointerCancel: () => cancel(false),
        onLostPointerCapture: () => cancel(false),
        onBlur: () => {
          cancel(false);
          setArmedState(false);
        },
        onKeyDown: (event) => {
          if (event.key === "Escape") {
            cancel(false);
            setArmedState(false);
          }
        },
        onClick: (event) => handleKeyboardClick(event.detail),
        children: /* @__PURE__ */ jsx(
          HoldButtonBody,
          {
            isBayer,
            bayerCanvas,
            fillRef: fill,
            phase,
            armed,
            showHolding,
            progress,
            label,
            holdingLabel,
            pendingLabel,
            doneLabel,
            elapsedSec
          }
        )
      }
    ),
    hint && /* @__PURE__ */ jsx("span", { className: phase === "error" ? "yg-error" : "yg-help", role: "status", children: hint })
  ] });
}

export {
  HoldButton
};
