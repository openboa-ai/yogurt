"use client";
import {
  KineticGlyph
} from "./chunk-IH2CR4DZ.js";
import {
  InkArrival
} from "./chunk-JQIFSRTY.js";
import {
  Icon,
  Inline,
  cssVars,
  cx
} from "./chunk-FVLOSTPX.js";

// packages/web/src/controls/actions.tsx
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Toolbar as SDKToolbar } from "@ui-sdk/react/toolbar";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function isButtonMouseEvent(event) {
  return event.currentTarget instanceof HTMLButtonElement || event.currentTarget.tagName === "BUTTON";
}
function resolveButtonMeta({
  status,
  pending,
  statusLabel,
  pendingLabel,
  ariaDisabled
}) {
  const effectiveStatus = status ?? (pending ? "pending" : "idle");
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
    hasPendingLabel: Boolean(resolvedPendingLabel)
  };
}
function ActionCopy({ active, children }) {
  return typeof children === "string" ? /* @__PURE__ */ jsx(InkArrival, { inline: true, active, triggerKey: children, skipInitial: true, children }) : children;
}
function ButtonLabel({
  effectiveStatus,
  isPending,
  isOutcome,
  hasPendingLabel,
  resolvedPendingLabel,
  statusLabel,
  children
}) {
  const labeledOutcome = isOutcome && Boolean(statusLabel);
  const showLabel = labeledOutcome || isPending && hasPendingLabel;
  const outcomeGlyph = effectiveStatus === "success" ? "equals" : "cross";
  const glyph = labeledOutcome ? outcomeGlyph : "asterisk";
  const label = labeledOutcome ? statusLabel : resolvedPendingLabel;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: "yg-button-label",
      "data-outcome": labeledOutcome || void 0,
      "data-reserve": resolvedPendingLabel,
      children: [
        /* @__PURE__ */ jsxs("span", { className: "yg-button-content", "aria-hidden": showLabel || void 0, children: [
          isOutcome && !labeledOutcome && /* @__PURE__ */ jsx(Icon, { name: effectiveStatus === "success" ? "check" : "close", size: 14 }),
          /* @__PURE__ */ jsx(ActionCopy, { active: !showLabel, children })
        ] }),
        (hasPendingLabel || isPending || labeledOutcome) && /* @__PURE__ */ jsxs(
          "span",
          {
            className: "yg-button-pending",
            "data-has-label": hasPendingLabel || labeledOutcome || void 0,
            "aria-hidden": !showLabel || void 0,
            children: [
              /* @__PURE__ */ jsx(KineticGlyph, { variant: glyph }),
              label && /* @__PURE__ */ jsx(InkArrival, { inline: true, active: showLabel, children: label }, label)
            ]
          }
        )
      ]
    }
  );
}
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
  const meta = resolveButtonMeta({
    status,
    pending,
    statusLabel,
    pendingLabel,
    ariaDisabled: props["aria-disabled"]
  });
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
      "data-status": meta.effectiveStatus !== "idle" ? meta.effectiveStatus : void 0,
      "aria-disabled": meta.blocked || props.disabled || void 0,
      "aria-busy": meta.isPending || void 0,
      onClick: (event) => {
        if (meta.blocked) {
          event.preventDefault();
          return;
        }
        if (onClick && isButtonMouseEvent(event)) onClick(event);
      },
      children: /* @__PURE__ */ jsx(
        ButtonLabel,
        {
          effectiveStatus: meta.effectiveStatus,
          isPending: meta.isPending,
          isOutcome: meta.isOutcome,
          hasPendingLabel: meta.hasPendingLabel,
          resolvedPendingLabel: meta.resolvedPendingLabel,
          statusLabel,
          children
        }
      )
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
  return /* @__PURE__ */ jsx("section", { className: "yg-bottom-action", "data-fixed": fixed || void 0, "aria-label": label, children });
}
function writeCopyValue(value, onCopy) {
  return onCopy ? onCopy(value) : navigator.clipboard.writeText(value);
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
  const activeValue = useRef(value);
  const measuredLabel = useRef("");
  const roll = useRef(null);
  const ready = useRef(null);
  const done = useRef(null);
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
    const resize = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(sync);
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
  function finishCopy(current) {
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
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-copy-action", className), "data-presentation": presentation, children: [
    /* @__PURE__ */ jsxs(
      Button,
      {
        emphasis: presentation === "quiet" ? "quiet" : "soft",
        size,
        className: "yg-copy-button",
        style: cssVars({
          "--yg-copy-roll": Number(state === "success"),
          "--yg-copy-icon": Number(state === "success")
        }),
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
