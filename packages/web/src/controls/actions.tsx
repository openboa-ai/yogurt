"use client";
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Toolbar as SDKToolbar } from "@ui-sdk/react/toolbar";
import {
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  type ControlSize,
  cssVars,
  cx,
  Icon,
  type IconName,
  Inline,
} from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import { KineticGlyph } from "./kinetic-glyph.js";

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

function isButtonMouseEvent(
  event: MouseEvent<HTMLElement>,
): event is MouseEvent<HTMLButtonElement> {
  return (
    event.currentTarget instanceof HTMLButtonElement || event.currentTarget.tagName === "BUTTON"
  );
}

function resolveButtonMeta({
  status,
  pending,
  statusLabel,
  pendingLabel,
  ariaDisabled,
}: {
  status?: ButtonStatus;
  pending: boolean;
  statusLabel?: string;
  pendingLabel?: string;
  ariaDisabled: ButtonProps["aria-disabled"];
}) {
  const effectiveStatus: ButtonStatus = status ?? (pending ? "pending" : "idle");
  const isPending = effectiveStatus === "pending";
  const isOutcome = effectiveStatus === "success" || effectiveStatus === "error";
  const blocked = isPending || ariaDisabled === true || ariaDisabled === "true";
  const resolvedPendingLabel = statusLabel && isPending ? statusLabel : pendingLabel;
  return {
    effectiveStatus,
    isPending,
    isOutcome,
    blocked,
    resolvedPendingLabel,
    hasPendingLabel: Boolean(resolvedPendingLabel),
  };
}

function ActionCopy({ active, children }: { active: boolean; children: ReactNode }) {
  return typeof children === "string" ? (
    <InkArrival inline active={active} triggerKey={children} skipInitial>
      {children}
    </InkArrival>
  ) : (
    children
  );
}

function ButtonLabel({
  effectiveStatus,
  isPending,
  isOutcome,
  hasPendingLabel,
  resolvedPendingLabel,
  statusLabel,
  children,
}: {
  effectiveStatus: ButtonStatus;
  isPending: boolean;
  isOutcome: boolean;
  hasPendingLabel: boolean;
  resolvedPendingLabel?: string;
  statusLabel?: string;
  children?: ReactNode;
}) {
  const labeledOutcome = isOutcome && Boolean(statusLabel);
  const showLabel = labeledOutcome || (isPending && hasPendingLabel);
  const outcomeGlyph = effectiveStatus === "success" ? "equals" : "cross";
  const glyph = labeledOutcome ? outcomeGlyph : "asterisk";
  const label = labeledOutcome ? statusLabel : resolvedPendingLabel;
  return (
    <span
      className="yg-button-label"
      data-outcome={labeledOutcome || undefined}
      data-reserve={resolvedPendingLabel}
    >
      <span className="yg-button-content" aria-hidden={showLabel || undefined}>
        {isOutcome && !labeledOutcome && (
          <Icon name={effectiveStatus === "success" ? "check" : "close"} size={14} />
        )}
        <ActionCopy active={!showLabel}>{children}</ActionCopy>
      </span>
      {(hasPendingLabel || isPending || labeledOutcome) && (
        <span
          className="yg-button-pending"
          data-has-label={hasPendingLabel || labeledOutcome || undefined}
          aria-hidden={!showLabel || undefined}
        >
          <KineticGlyph variant={glyph} />
          {label && (
            <InkArrival inline active={showLabel} key={label}>
              {label}
            </InkArrival>
          )}
        </span>
      )}
    </span>
  );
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
  const meta = resolveButtonMeta({
    status,
    pending,
    statusLabel,
    pendingLabel,
    ariaDisabled: props["aria-disabled"],
  });

  return (
    <SDKButton
      {...props}
      type={type}
      className={cx("yg-button", className)}
      data-emphasis={emphasis}
      data-tone={tone}
      data-control-size={size}
      data-shape={shape}
      data-status={meta.effectiveStatus !== "idle" ? meta.effectiveStatus : undefined}
      aria-disabled={meta.blocked || props.disabled || undefined}
      aria-busy={meta.isPending || undefined}
      onClick={(event) => {
        if (meta.blocked) {
          event.preventDefault();
          return;
        }
        if (onClick && isButtonMouseEvent(event)) onClick(event);
      }}
    >
      <ButtonLabel
        effectiveStatus={meta.effectiveStatus}
        isPending={meta.isPending}
        isOutcome={meta.isOutcome}
        hasPendingLabel={meta.hasPendingLabel}
        resolvedPendingLabel={meta.resolvedPendingLabel}
        statusLabel={statusLabel}
      >
        {children}
      </ButtonLabel>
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
    <section className="yg-bottom-action" data-fixed={fixed || undefined} aria-label={label}>
      {children}
    </section>
  );
}

function writeCopyValue(value: string, onCopy?: (text: string) => Promise<void>) {
  return onCopy ? onCopy(value) : navigator.clipboard.writeText(value);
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
  const activeValue = useRef(value);
  const measuredLabel = useRef("");
  const roll = useRef<HTMLSpanElement>(null);
  const ready = useRef<HTMLSpanElement>(null);
  const done = useRef<HTMLSpanElement>(null);
  const actionLabel = state === "success" ? copiedLabel : state === "error" ? errorLabel : label;

  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useLayoutEffect(() => {
    activeValue.current = value;
    request.current++;
    setState(pending.current === null ? "idle" : "pending");
    return () => {
      request.current++;
    };
  }, [value]);

  useLayoutEffect(() => {
    measuredLabel.current = actionLabel;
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
  }, [state, actionLabel]);

  useEffect(() => {
    if (state !== "success" || copiedCount === 0) return;
    const reset = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(reset);
  }, [copiedCount, state]);

  function finishCopy(current: number) {
    if (pending.current !== current) return;
    pending.current = null;
    if (request.current !== current && mounted.current) setState("idle");
  }

  async function copy() {
    if (pending.current !== null) return;
    const current = ++request.current;
    pending.current = current;
    setState("pending");
    try {
      await writeCopyValue(value, onCopy);
      if (request.current !== current) return;
      setState("success");
      setCopiedCount((count) => count + 1);
    } catch {
      if (request.current === current) setState("error");
    } finally {
      finishCopy(current);
    }
  }

  return (
    <div className={cx("yg-copy-action", className)} data-presentation={presentation}>
      <Button
        emphasis={presentation === "quiet" ? "quiet" : "soft"}
        size={size}
        className="yg-copy-button"
        style={cssVars({
          "--yg-copy-roll": Number(state === "success"),
          "--yg-copy-icon": Number(state === "success"),
        })}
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
