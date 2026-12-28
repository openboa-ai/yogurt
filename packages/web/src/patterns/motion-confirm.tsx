"use client";
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { KineticGlyph } from "../controls/kinetic-glyph.js";
import { PressTarget } from "../controls/press-target.js";
import { clearCanvas, paintBayerFill, prefersReducedMotion } from "../foundation/bayer-shutter.js";
import { cssVars, cx, Icon } from "../foundation/foundation.js";

export interface HoldButtonProps {
  label: string;
  holdingLabel?: string;
  pendingLabel?: string;
  doneLabel?: string;
  tone?: "neutral" | "brand" | "danger";
  /** "linear" = solid scaleX fill; "bayer" = 4px Ordered Bayer 4x4 canvas dither + dual-clip AA+ contrast + * -> = morph. */
  variant?: "linear" | "bayer";
  fullWidth?: boolean;
  durationMs?: number;
  disabled?: boolean;
  onConfirm: () => Promise<void> | void;
  className?: string;
}

type HoldPhase = "idle" | "holding" | "pending" | "done" | "error";

function animateFillDrain(fill: HTMLSpanElement | null, releasedAt: number): Animation | undefined {
  if (releasedAt <= 0 || typeof fill?.animate !== "function" || prefersReducedMotion()) {
    return undefined;
  }
  return fill.animate([{ transform: `scaleX(${releasedAt})` }, { transform: "scaleX(0)" }], {
    duration: releasedAt * 260,
    easing: "cubic-bezier(.23, 1, .32, 1)",
  });
}

function isPointerOutsideElement(event: PointerEvent<HTMLButtonElement>): boolean {
  const rect = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

function canStartHold(
  disabled: boolean,
  phase: HoldPhase,
  event: PointerEvent<HTMLButtonElement>,
  activePointer: number | null,
): boolean {
  return !(
    disabled ||
    phase === "pending" ||
    phase === "done" ||
    event.isPrimary === false ||
    event.button !== 0 ||
    activePointer !== null
  );
}

function resolveHoldLabelKey(phase: HoldPhase, showHolding: boolean, armed: boolean): string {
  if (phase === "done") return "complete";
  if (phase === "pending") return "pending";
  if (showHolding) return "holding";
  if (armed) return "armed";
  return "ready";
}

function resolveHoldLabel(
  phase: HoldPhase,
  armed: boolean,
  showHolding: boolean,
  label: string,
  holdingLabel: string | undefined,
  pendingLabel: string,
): string {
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
  pendingLabel,
}: {
  phase: HoldPhase;
  armed: boolean;
  showHolding: boolean;
  label: string;
  holdingLabel?: string;
  pendingLabel: string;
}) {
  const labelKey = resolveHoldLabelKey(phase, showHolding, armed);
  const displayLabel = resolveHoldLabel(
    phase,
    armed,
    showHolding,
    label,
    holdingLabel,
    pendingLabel,
  );
  return (
    <span key={labelKey} className="yg-confirm-label">
      {phase === "done" ? (
        <Icon name="check" size={16} className="yg-hold-check" />
      ) : phase === "pending" ? (
        <>
          <KineticGlyph variant="asterisk" className="yg-spinner" />
          {pendingLabel}
        </>
      ) : (
        displayLabel
      )}
    </span>
  );
}

function BayerHoldContent({
  phase,
  armed,
  showHolding,
  label,
  holdingLabel,
  pendingLabel,
  doneLabel,
  elapsedSec,
}: {
  phase: HoldPhase;
  armed: boolean;
  showHolding: boolean;
  label: string;
  holdingLabel?: string;
  pendingLabel: string;
  doneLabel?: string;
  elapsedSec: string;
}) {
  const displayLabel =
    phase === "done"
      ? (doneLabel ?? label)
      : resolveHoldLabel(phase, armed, showHolding, label, holdingLabel, pendingLabel);
  const glyphVariant = phase === "done" ? "equals" : "asterisk";
  return (
    <span className="yg-hold-bayer-row">
      <span className="yg-hold-bayer-left">
        {phase === "pending" ? (
          <KineticGlyph variant="asterisk" className="yg-spinner" />
        ) : (
          <KineticGlyph variant={glyphVariant} size={12} />
        )}
        <span>{displayLabel}</span>
      </span>
      <span className="yg-hold-bayer-timer">{elapsedSec}</span>
    </span>
  );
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
  elapsedSec,
}: {
  isBayer: boolean;
  bayerCanvas: { current: HTMLCanvasElement | null };
  fillRef: { current: HTMLSpanElement | null };
  phase: HoldPhase;
  armed: boolean;
  showHolding: boolean;
  progress: number;
  label: string;
  holdingLabel?: string;
  pendingLabel: string;
  doneLabel?: string;
  elapsedSec: string;
}) {
  if (!isBayer) {
    return (
      <>
        <span ref={fillRef} className="yg-confirm-fill" aria-hidden="true" />
        <HoldButtonLabel
          phase={phase}
          armed={armed}
          showHolding={showHolding}
          label={label}
          holdingLabel={holdingLabel}
          pendingLabel={pendingLabel}
        />
      </>
    );
  }
  const showFilled = progress > 0 && phase !== "done";
  return (
    <>
      <canvas ref={bayerCanvas} className="yg-bayer-hold-canvas" />
      <span className="yg-confirm-label yg-confirm-label-base">
        <BayerHoldContent
          phase={phase}
          armed={armed}
          showHolding={showHolding}
          label={label}
          holdingLabel={holdingLabel}
          pendingLabel={pendingLabel}
          doneLabel={doneLabel}
          elapsedSec={elapsedSec}
        />
      </span>
      {showFilled && (
        <span className="yg-confirm-label yg-confirm-label-filled" aria-hidden="true">
          <BayerHoldContent
            phase={phase}
            armed={armed}
            showHolding={showHolding}
            label={label}
            holdingLabel={holdingLabel}
            pendingLabel={pendingLabel}
            doneLabel={doneLabel}
            elapsedSec={elapsedSec}
          />
        </span>
      )}
    </>
  );
}

export function HoldButton({
  label,
  holdingLabel,
  pendingLabel = "Executing…",
  doneLabel,
  tone = "neutral",
  variant = "linear",
  fullWidth = false,
  durationMs = 1200,
  disabled = false,
  onConfirm,
  className,
}: HoldButtonProps) {
  const [phase, setPhase] = useState<HoldPhase>("idle");
  const [progress, setProgress] = useState(0);
  const [armed, setArmed] = useState(false);
  const [showHolding, setShowHolding] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const amount = useRef(0);
  const fill = useRef<HTMLSpanElement>(null);
  const bayerCanvas = useRef<HTMLCanvasElement>(null);
  const drain = useRef<Animation | undefined>(undefined);
  const drainFrame = useRef<number | null>(null);
  const active = useRef<number | null>(null);
  const frame = useRef<number | null>(null);
  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);
  const executing = useRef(false);
  const armedRef = useRef(false);
  const callback = useRef(onConfirm);
  callback.current = onConfirm;

  const setArmedState = useCallback((next: boolean) => {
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

  const startBayerDrain = useCallback((releasedAt: number) => {
    if (releasedAt <= 0 || prefersReducedMotion() || typeof requestAnimationFrame === "undefined") {
      setProgress(0);
      return;
    }
    const started = performance.now();
    const total = Math.max(90, releasedAt * 220);
    const step = (now: number) => {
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
        setHint(`Hold ${(holdDuration / 1000).toFixed(1)}s to confirm`);
      }
    },
    [holdDuration, isBayer, startBayerDrain, stopFrame],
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

  const start = (event: PointerEvent<HTMLButtonElement>) => {
    if (executing.current || !canStartHold(disabled, phase, event, active.current)) return;
    stopFrame();
    drain.current?.cancel();
    setArmedState(false);
    setHint(null);
    setPhase("holding");
    active.current = event.pointerId ?? 1;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const started = performance.now();
    const tick = (now: number) => {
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
  const elapsedSec = `${((done ? 1 : progress) * (holdDuration / 1000)).toFixed(1)}s`;

  const handleKeyboardClick = (detail: number) => {
    if (disabled || pending || done || executing.current || detail !== 0) return;
    if (armedRef.current) {
      setArmedState(false);
      void execute();
    } else {
      setArmedState(true);
    }
  };

  return (
    <span className={cx("yg-hold-wrap", className)} data-full={fullWidth || undefined}>
      <PressTarget
        type="button"
        disabled={disabled || pending}
        aria-label={armed ? `Confirm ${label}` : label}
        aria-busy={pending || undefined}
        className="yg-hold-confirm"
        data-tone={tone !== "neutral" ? tone : undefined}
        data-variant={isBayer ? "bayer" : undefined}
        data-full={fullWidth || undefined}
        data-phase={phase}
        data-holding={holding || undefined}
        data-pending={pending || undefined}
        data-done={done || undefined}
        style={cssVars({ "--yg-confirm-progress": progress })}
        onPointerDown={start}
        onPointerMove={(event) => {
          if (active.current === event.pointerId && isPointerOutsideElement(event)) {
            cancel(false);
          }
        }}
        onPointerUp={() => cancel(true)}
        onPointerCancel={() => cancel(false)}
        onLostPointerCapture={() => cancel(false)}
        onBlur={() => {
          cancel(false);
          setArmedState(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            cancel(false);
            setArmedState(false);
          }
        }}
        onClick={(event) => handleKeyboardClick(event.detail)}
      >
        <HoldButtonBody
          isBayer={isBayer}
          bayerCanvas={bayerCanvas}
          fillRef={fill}
          phase={phase}
          armed={armed}
          showHolding={showHolding}
          progress={progress}
          label={label}
          holdingLabel={holdingLabel}
          pendingLabel={pendingLabel}
          doneLabel={doneLabel}
          elapsedSec={elapsedSec}
        />
      </PressTarget>
      {hint && (
        <span className={phase === "error" ? "yg-error" : "yg-help"} role="status">
          {hint}
        </span>
      )}
    </span>
  );
}
