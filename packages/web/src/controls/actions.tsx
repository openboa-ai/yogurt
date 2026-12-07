"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode, type Ref } from "react";
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Toolbar as SDKToolbar } from "@ui-sdk/react/toolbar";
import { cx, Icon, Inline, type ControlSize, type IconName } from "../foundation/foundation.js";

export type ButtonSize = ControlSize;
export type ButtonStatus = "idle" | "pending" | "success" | "error";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  emphasis?: "filled" | "soft" | "quiet";
  tone?: "neutral" | "brand" | "danger";
  size?: ButtonSize;
  shape?: "rounded" | "pill";
  pending?: boolean;
  pendingLabel?: string;
  status?: ButtonStatus;
  statusLabel?: string;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  emphasis = "filled",
  tone = "neutral",
  size = "regular",
  shape = "rounded",
  pending = false,
  pendingLabel,
  status,
  statusLabel,
  children,
  type = "button",
  className,
  onClick,
  ...props
}: ButtonProps) {
  const effectiveStatus: ButtonStatus = status ?? (pending ? "pending" : "idle");
  const isPending = effectiveStatus === "pending";
  const isOutcome = effectiveStatus === "success" || effectiveStatus === "error";
  const blocked =
    isPending ||
    props["aria-disabled"] === true ||
    props["aria-disabled"] === "true";
  const resolvedPendingLabel = statusLabel && isPending ? statusLabel : pendingLabel;
  const hasPendingLabel = Boolean(resolvedPendingLabel);

  return (
    <SDKButton
      {...props}
      type={type}
      className={cx("yg-button", className)}
      data-emphasis={emphasis}
      data-tone={tone}
      data-control-size={size}
      data-shape={shape}
      data-status={effectiveStatus !== "idle" ? effectiveStatus : undefined}
      aria-disabled={blocked || props.disabled || undefined}
      aria-busy={isPending || undefined}
      onClick={(event) => {
        if (blocked) {
          event.preventDefault();
          return;
        }
        onClick?.(event as React.MouseEvent<HTMLButtonElement>);
      }}
    >
      <span className="yg-button-label">
        <span
          className="yg-button-content"
          aria-hidden={isPending && hasPendingLabel ? true : undefined}
        >
          {isOutcome ? (
            <>
              <Icon name={effectiveStatus === "success" ? "check" : "close"} size={14} />
              {statusLabel ?? children}
            </>
          ) : (
            children
          )}
        </span>
        {(hasPendingLabel || isPending) && (
          <span
            className="yg-button-pending"
            data-has-label={hasPendingLabel || undefined}
            aria-hidden={!isPending || !hasPendingLabel ? true : undefined}
          >
            <span className="yg-spinner" aria-hidden="true" />
            {resolvedPendingLabel}
          </span>
        )}
      </span>
    </SDKButton>
  );
}

export function IconButton({
  label,
  icon,
  ...props
}: Omit<ButtonProps, "children"> & { label: string; icon: IconName }) {
  const iconSize =
    props.size === "compact"
      ? 14
      : props.size === "comfortable" || props.size === "spacious" || props.size === "touch"
        ? 20
        : 16;
  return (
    <Button
      emphasis="quiet"
      {...props}
      aria-label={label}
      data-icon-only=""
      className={cx("yg-icon-button", props.className)}
    >
      <Icon name={icon} size={iconSize} />
    </Button>
  );
}

export function ButtonGroup({
  label,
  justify,
  toolbar = false,
  className,
  children,
}: {
  label: string;
  justify?: "start" | "center" | "end" | "between";
  toolbar?: boolean;
  className?: string;
  children: ReactNode;
}) {
  if (toolbar) {
    return (
      <SDKToolbar
        aria-label={label}
        className={cx("yg-inline yg-toolbar", className)}
        data-justify={justify}
      >
        {children}
      </SDKToolbar>
    );
  }
  return (
    <Inline role="group" aria-label={label} justify={justify} gap={6} className={className}>
      {children}
    </Inline>
  );
}

export function BottomAction({
  children,
  label = "Actions",
  fixed = false,
}: {
  children: ReactNode;
  label?: string;
  fixed?: boolean;
}) {
  return (
    <div
      className="yg-bottom-action"
      data-fixed={fixed || undefined}
      role="group"
      aria-label={label}
    >
      {children}
    </div>
  );
}

export function CopyButton({
  value,
  onCopy,
  presentation = "standard",
  size = "compact",
  label = "Copy",
  copiedLabel = "Copied",
  errorLabel = "Try again",
  className,
}: {
  value: string;
  onCopy?: (text: string) => Promise<void>;
  presentation?: "standard" | "quiet";
  size?: ButtonSize;
  label?: string;
  copiedLabel?: string;
  errorLabel?: string;
  className?: string;
}) {
  const [state, setState] = useState<ButtonStatus>("idle");
  const [copiedCount, setCopiedCount] = useState(0);
  const request = useRef(0);
  const pending = useRef<number | null>(null);
  const mounted = useRef(false);
  const roll = useRef<HTMLSpanElement>(null);
  const ready = useRef<HTMLSpanElement>(null);
  const done = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useLayoutEffect(() => {
    request.current++;
    setState(pending.current === null ? "idle" : "pending");
    return () => {
      request.current++;
    };
  }, [value]);

  useLayoutEffect(() => {
    const activeNode = state === "success" ? done.current : ready.current;
    const node = roll.current;
    if (!activeNode || !node) return;
    const sync = () => {
      node.style.inlineSize = `${activeNode.offsetWidth}px`;
    };
    const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(sync);
    resize?.observe(activeNode);
    if (!resize) window.addEventListener("resize", sync);
    sync();
    return () => {
      resize?.disconnect();
      if (!resize) window.removeEventListener("resize", sync);
    };
  }, [state, errorLabel, label, copiedLabel]);

  useEffect(() => {
    if (state !== "success") return;
    const reset = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(reset);
  }, [copiedCount, state]);

  async function copy() {
    if (pending.current !== null) return;
    const current = ++request.current;
    pending.current = current;
    setState("pending");
    try {
      await (onCopy ? onCopy(value) : navigator.clipboard.writeText(value));
      if (request.current === current) {
        setState("success");
        setCopiedCount((count) => count + 1);
      }
    } catch {
      if (request.current === current) setState("error");
    } finally {
      if (pending.current === current) {
        pending.current = null;
        if (request.current !== current && mounted.current) setState("idle");
      }
    }
  }

  const actionLabel = state === "success" ? copiedLabel : state === "error" ? errorLabel : label;
  return (
    <div className={cx("yg-copy-action", className)} data-presentation={presentation}>
      <Button
        emphasis={presentation === "quiet" ? "quiet" : "soft"}
        size={size}
        className="yg-copy-button"
        style={
          {
            "--yg-copy-roll": Number(state === "success"),
            "--yg-copy-icon": Number(state === "success"),
          } as CSSProperties
        }
        aria-label={actionLabel}
        aria-disabled={state === "pending" || undefined}
        data-outcome={state}
        onClick={copy}
      >
        <span className="yg-copy-icons" aria-hidden="true">
          <Icon name="copy" size={14} />
          <Icon name="check" size={14} />
        </span>
        <span ref={roll} className="yg-copy-roll" aria-hidden="true">
          <span>
            <span ref={ready}>{state === "error" ? errorLabel : label}</span>
            <span ref={done}>{copiedLabel}</span>
          </span>
        </span>
      </Button>
      <span role="status" className="yg-help">
        {state === "error"
          ? "Copy failed. Select and copy the text."
          : state === "success"
            ? "Copied to clipboard."
            : ""}
      </span>
    </div>
  );
}
