"use client";
import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { cssVars, cx, Icon } from "../foundation/foundation.js";

export interface HoldButtonProps {
  label: string;
  holdingLabel?: string;
  pendingLabel?: string;
  tone?: "neutral" | "brand" | "danger";
  durationMs?: number;
  disabled?: boolean;
  onConfirm: () => Promise<void> | void;
  className?: string;
}

type HoldPhase = "idle" | "holding" | "pending" | "done" | "error";

function animateFillDrain(fill: HTMLSpanElement | null, releasedAt: number): Animation | undefined {
  if (
    releasedAt <= 0 ||
    typeof fill?.animate !== "function" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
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
          <span className="yg-spinner" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : (
        displayLabel
      )}
    </span>
  );
}

export function HoldButton({
  label,
  holdingLabel,
  pendingLabel = "Executing…",
  tone = "neutral",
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
  const drain = useRef<Animation | undefined>(undefined);
  const active = useRef<number | null>(null);
  const frame = useRef<number | null>(null);
  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);
  const callback = useRef(onConfirm);
  callback.current = onConfirm;

  const holdDuration = Math.max(200, Number.isFinite(durationMs) ? durationMs : 1200);

  const stopFrame = useCallback(() => {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stopFrame();
      if (doneTimer.current !== null) clearTimeout(doneTimer.current);
      drain.current?.cancel();
    };
  }, [stopFrame]);

  const cancel = useCallback(
    (showEarlyHint = false) => {
      if (active.current === null) return;
      const releasedAt = amount.current;
      const anim = animateFillDrain(fill.current, releasedAt);
      if (anim) drain.current = anim;
      active.current = null;
      amount.current = 0;
      stopFrame();
      setShowHolding(false);
      setProgress(0);
      setPhase("idle");
      if (showEarlyHint && releasedAt > 0.08 && releasedAt < 1) {
        setHint(`Hold ${(holdDuration / 1000).toFixed(1)}s to confirm`);
      }
    },
    [holdDuration, stopFrame],
  );

  useEffect(() => {
    const onWindowBlur = () => cancel(false);
    window.addEventListener("blur", onWindowBlur);
    return () => window.removeEventListener("blur", onWindowBlur);
  }, [cancel]);

  const execute = useCallback(async () => {
    active.current = null;
    amount.current = 0;
    stopFrame();
    setShowHolding(false);
    setProgress(1);
    setHint(null);
    setPhase("pending");
    try {
      await callback.current();
      if (!mounted.current) return;
      setProgress(0);
      setPhase("done");
      doneTimer.current = setTimeout(() => {
        if (mounted.current) setPhase("idle");
      }, 1800);
    } catch (err) {
      if (!mounted.current) return;
      setProgress(0);
      setPhase("error");
      setHint(err instanceof Error ? err.message : "Action failed. Try again.");
    }
  }, [stopFrame]);

  const start = (event: PointerEvent<HTMLButtonElement>) => {
    if (!canStartHold(disabled, phase, event, active.current)) return;
    drain.current?.cancel();
    setArmed(false);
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

  return (
    <span className={cx("yg-hold-wrap", className)}>
      <button
        type="button"
        disabled={disabled || pending}
        aria-label={armed ? `Confirm ${label}` : label}
        aria-busy={pending || undefined}
        className="yg-hold-confirm"
        data-tone={tone !== "neutral" ? tone : undefined}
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
          setArmed(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            cancel(false);
            setArmed(false);
          }
        }}
        onClick={(event) => {
          if (disabled || pending || done || event.detail !== 0) return;
          if (armed) {
            setArmed(false);
            void execute();
          } else {
            setArmed(true);
          }
        }}
      >
        <span ref={fill} className="yg-confirm-fill" aria-hidden="true" />
        <HoldButtonLabel
          phase={phase}
          armed={armed}
          showHolding={showHolding}
          label={label}
          holdingLabel={holdingLabel}
          pendingLabel={pendingLabel}
        />
      </button>
      {hint && (
        <span className={phase === "error" ? "yg-error" : "yg-help"} role="status">
          {hint}
        </span>
      )}
    </span>
  );
}
