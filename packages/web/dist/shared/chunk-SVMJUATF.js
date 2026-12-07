"use client";
import {
  Icon,
  Inline,
  cx
} from "./chunk-JVQ4C7XV.js";

// packages/web/src/controls/actions.tsx
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Toolbar as SDKToolbar } from "@ui-sdk/react/toolbar";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function Button({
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
}) {
  const effectiveStatus = status ?? (pending ? "pending" : "idle");
  const isPending = effectiveStatus === "pending";
  const isOutcome = effectiveStatus === "success" || effectiveStatus === "error";
  const blocked = isPending || props["aria-disabled"] === true || props["aria-disabled"] === "true";
  const resolvedPendingLabel = statusLabel && isPending ? statusLabel : pendingLabel;
  const hasPendingLabel = Boolean(resolvedPendingLabel);
  return /* @__PURE__ */ jsx(
    SDKButton,
    {
      ...props,
      type,
      className: cx("yg-button", className),
      "data-emphasis": emphasis,
      "data-tone": tone,
      "data-control-size": size,
      "data-shape": shape,
      "data-status": effectiveStatus !== "idle" ? effectiveStatus : void 0,
      "aria-disabled": blocked || props.disabled || void 0,
      "aria-busy": isPending || void 0,
      onClick: (event) => {
        if (blocked) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      },
      children: /* @__PURE__ */ jsxs("span", { className: "yg-button-label", children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            className: "yg-button-content",
            "aria-hidden": isPending && hasPendingLabel ? true : void 0,
            children: isOutcome ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(Icon, { name: effectiveStatus === "success" ? "check" : "close", size: 14 }),
              statusLabel ?? children
            ] }) : children
          }
        ),
        (hasPendingLabel || isPending) && /* @__PURE__ */ jsxs(
          "span",
          {
            className: "yg-button-pending",
            "data-has-label": hasPendingLabel || void 0,
            "aria-hidden": !isPending || !hasPendingLabel ? true : void 0,
            children: [
              /* @__PURE__ */ jsx("span", { className: "yg-spinner", "aria-hidden": "true" }),
              resolvedPendingLabel
            ]
          }
        )
      ] })
    }
  );
}
function IconButton({
  label,
  icon,
  ...props
}) {
  const iconSize = props.size === "compact" ? 14 : props.size === "comfortable" || props.size === "spacious" || props.size === "touch" ? 20 : 16;
  return /* @__PURE__ */ jsx(
    Button,
    {
      emphasis: "quiet",
      ...props,
      "aria-label": label,
      "data-icon-only": "",
      className: cx("yg-icon-button", props.className),
      children: /* @__PURE__ */ jsx(Icon, { name: icon, size: iconSize })
    }
  );
}
function ButtonGroup({
  label,
  justify,
  toolbar = false,
  className,
  children
}) {
  if (toolbar) {
    return /* @__PURE__ */ jsx(
      SDKToolbar,
      {
        "aria-label": label,
        className: cx("yg-inline yg-toolbar", className),
        "data-justify": justify,
        children
      }
    );
  }
  return /* @__PURE__ */ jsx(Inline, { role: "group", "aria-label": label, justify, gap: 6, className, children });
}
function BottomAction({
  children,
  label = "Actions",
  fixed = false
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: "yg-bottom-action",
      "data-fixed": fixed || void 0,
      role: "group",
      "aria-label": label,
      children
    }
  );
}
function CopyButton({
  value,
  onCopy,
  presentation = "standard",
  size = "compact",
  label = "Copy",
  copiedLabel = "Copied",
  errorLabel = "Try again",
  className
}) {
  const [state, setState] = useState("idle");
  const [copiedCount, setCopiedCount] = useState(0);
  const request = useRef(0);
  const pending = useRef(null);
  const mounted = useRef(false);
  const roll = useRef(null);
  const ready = useRef(null);
  const done = useRef(null);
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
    const resize = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(sync);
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
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-copy-action", className), "data-presentation": presentation, children: [
    /* @__PURE__ */ jsxs(
      Button,
      {
        emphasis: presentation === "quiet" ? "quiet" : "soft",
        size,
        className: "yg-copy-button",
        style: {
          "--yg-copy-roll": Number(state === "success"),
          "--yg-copy-icon": Number(state === "success")
        },
        "aria-label": actionLabel,
        "aria-disabled": state === "pending" || void 0,
        "data-outcome": state,
        onClick: copy,
        children: [
          /* @__PURE__ */ jsxs("span", { className: "yg-copy-icons", "aria-hidden": "true", children: [
            /* @__PURE__ */ jsx(Icon, { name: "copy", size: 14 }),
            /* @__PURE__ */ jsx(Icon, { name: "check", size: 14 })
          ] }),
          /* @__PURE__ */ jsx("span", { ref: roll, className: "yg-copy-roll", "aria-hidden": "true", children: /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsx("span", { ref: ready, children: state === "error" ? errorLabel : label }),
            /* @__PURE__ */ jsx("span", { ref: done, children: copiedLabel })
          ] }) })
        ]
      }
    ),
    /* @__PURE__ */ jsx("span", { role: "status", className: "yg-help", children: state === "error" ? "Copy failed. Select and copy the text." : state === "success" ? "Copied to clipboard." : "" })
  ] });
}

export {
  Button,
  IconButton,
  ButtonGroup,
  BottomAction,
  CopyButton
};
