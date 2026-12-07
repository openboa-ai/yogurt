"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { cx, Icon } from "../foundation/foundation.js";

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

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      if (doneTimer.current !== null) clearTimeout(doneTimer.current);
      drain.current?.cancel();
    };
  }, []);

  const cancel = useCallback(
    (showEarlyHint = false) => {
      if (active.current === null) return;
      const releasedAt = amount.current;
      if (releasedAt > 0 && typeof fill.current?.animate === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        drain.current = fill.current.animate(
          [{ transform: `scaleX(${releasedAt})` }, { transform: "scaleX(0)" }],
          { duration: releasedAt * 260, easing: "cubic-bezier(.23, 1, .32, 1)" },
        );
      }
      active.current = null;
      amount.current = 0;
      if (frame.current !== null) {
        cancelAnimationFrame(frame.current);
        frame.current = null;
      }
      setShowHolding(false);
      setProgress(0);
      setPhase("idle");
      if (showEarlyHint && releasedAt > 0.08 && releasedAt < 1) {
        setHint(`Hold ${(holdDuration / 1000).toFixed(1)}s to confirm`);
      }
    },
    [holdDuration],
  );

  useEffect(() => {
    const onWindowBlur = () => cancel(false);
    window.addEventListener("blur", onWindowBlur);
    return () => window.removeEventListener("blur", onWindowBlur);
  }, [cancel]);

  const execute = useCallback(async () => {
    active.current = null;
    amount.current = 0;
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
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
  }, []);

  const start = (event: PointerEvent<HTMLButtonElement>) => {
    if (
      disabled ||
      phase === "pending" ||
      phase === "done" ||
      event.isPrimary === false ||
      event.button !== 0 ||
      active.current !== null
    ) {
      return;
    }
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
      if (next >= 1) {
        void execute();
      } else {
        frame.current = requestAnimationFrame(tick);
      }
    };
    frame.current = requestAnimationFrame(tick);
  };

  const holding = phase === "holding";
  const pending = phase === "pending";
  const done = phase === "done";
  const displayLabel = pending
    ? pendingLabel
    : armed
      ? `Confirm ${label}`
      : showHolding
        ? (holdingLabel ?? "Keep holding")
        : label;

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
        style={{ "--yg-confirm-progress": progress } as CSSProperties}
        onPointerDown={start}
        onPointerMove={(event) => {
          if (active.current !== event.pointerId) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          ) {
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
        <span
          key={done ? "complete" : pending ? "pending" : showHolding ? "holding" : armed ? "armed" : "ready"}
          className="yg-confirm-label"
        >
          {done ? (
            <Icon name="check" size={16} className="yg-hold-check" />
          ) : pending ? (
            <>
              <span className="yg-spinner" aria-hidden="true" />
              {pendingLabel}
            </>
          ) : (
            displayLabel
          )}
        </span>
      </button>
      {hint && (
        <span
          className={phase === "error" ? "yg-error" : "yg-help"}
          role="status"
        >
          {hint}
        </span>
      )}
    </span>
  );
}
