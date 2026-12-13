"use client";
import {
  Button,
  IconButton
} from "./chunk-SSX5QLDC.js";
import {
  InkArrival
} from "./chunk-BNSQ6DY6.js";
import {
  Icon,
  cssVars,
  cx
} from "./chunk-4SVEAWXY.js";

// packages/web/src/patterns/sidebar.tsx
import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var SidebarContext = createContext(null);
function SidebarLayout({
  label,
  navigation,
  children,
  edge = "start",
  variant = "inset",
  collapse = "rail",
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  width = "16rem",
  compactAt = 620,
  className,
  style
}) {
  const root = useRef(null);
  const panel = useRef(null);
  const dialog = useRef(null);
  const focusReturn = useRef(null);
  const controls = useId();
  const [compact, setCompact] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isCollapsed = collapse !== "none" && (collapsed ?? internalCollapsed);
  const rail = !compact && isCollapsed && collapse === "rail";
  const showOverlay = compact && drawer;
  const panelHidden = !compact && isCollapsed && collapse === "hide";
  useLayoutEffect(() => {
    const frame = root.current;
    if (!panelHidden || !frame || !panel.current?.contains(frame.ownerDocument.activeElement))
      return;
    const trigger = [...frame.querySelectorAll("button[aria-controls]")].find(
      (button) => button.getAttribute("aria-controls") === controls && !panel.current?.contains(button)
    );
    trigger?.focus();
  }, [controls, panelHidden]);
  useLayoutEffect(() => {
    const frame = root.current;
    if (!frame) return;
    function update(size) {
      const narrow = size < compactAt;
      setCompact(narrow);
      if (!narrow) setDrawer(false);
    }
    update(frame.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => {
      if (entry) update(entry.contentRect.width);
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [compactAt]);
  useLayoutEffect(() => {
    const layer = dialog.current;
    if (!layer || !showOverlay) return;
    if (!layer.open) layer.showModal();
    return () => {
      if (layer.open) layer.close();
      const target = focusReturn.current;
      if (target?.isConnected && target.getClientRects().length) target.focus();
      focusReturn.current = null;
    };
  }, [showOverlay]);
  function updateCollapse(value) {
    if (collapse === "none") return;
    if (collapsed === void 0) setInternalCollapsed(value);
    if (value !== isCollapsed) onCollapsedChange?.(value);
  }
  const state = {
    controls,
    expanded: compact ? showOverlay : !isCollapsed,
    canToggle: compact || collapse !== "none",
    rail,
    toggle: (opener) => {
      if (compact) {
        if (!showOverlay) focusReturn.current = opener;
        setDrawer(!showOverlay);
      } else updateCollapse(!isCollapsed);
    },
    openPanel: () => updateCollapse(false),
    dismiss: () => setDrawer(false)
  };
  return /* @__PURE__ */ jsx(SidebarContext.Provider, { value: state, children: /* @__PURE__ */ jsxs(
    "div",
    {
      ref: root,
      className: cx("yg-sidebar-layout", className),
      "data-edge": edge,
      "data-variant": variant,
      "data-compact": compact,
      "data-panel": compact || isCollapsed && collapse === "hide" ? "hidden" : rail ? "rail" : "full",
      style: cssVars({ "--yg-sidebar-width": width }, style),
      children: [
        compact ? /* @__PURE__ */ jsxs(
          "dialog",
          {
            ref: dialog,
            id: controls,
            "aria-label": label,
            className: "yg-sidebar-drawer",
            onCancel: (event) => {
              event.preventDefault();
              state.dismiss();
            },
            onKeyDown: (event) => {
              if (!event.defaultPrevented && event.key === "Escape") {
                event.preventDefault();
                state.dismiss();
              }
            },
            onClick: (event) => {
              if (event.target instanceof Element && event.target.closest(".yg-agent-row, [data-sidebar-dismiss]")) {
                state.dismiss();
                return;
              }
              if (event.target !== event.currentTarget) return;
              const bounds = event.currentTarget.getBoundingClientRect();
              if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)
                state.dismiss();
            },
            children: [
              /* @__PURE__ */ jsx("div", { className: "yg-sidebar-close", children: /* @__PURE__ */ jsx(
                IconButton,
                {
                  icon: "close",
                  label: `Close ${label.toLowerCase()}`,
                  onClick: state.dismiss
                }
              ) }),
              navigation
            ]
          }
        ) : /* @__PURE__ */ jsx(
          "aside",
          {
            ref: panel,
            id: controls,
            className: "yg-sidebar-panel",
            "aria-label": label,
            "aria-hidden": panelHidden || void 0,
            inert: panelHidden || void 0,
            children: navigation
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "yg-sidebar-main", children })
      ]
    }
  ) });
}
function SidebarTrigger({
  label,
  showLabel = false,
  size = "regular"
}) {
  const state = useContext(SidebarContext);
  if (!state) throw Error("Use SidebarTrigger inside SidebarLayout.");
  if (!state.canToggle) return null;
  const title = label ?? (state.expanded ? "Collapse navigation" : "Expand navigation");
  if (showLabel)
    return /* @__PURE__ */ jsxs(
      Button,
      {
        emphasis: "quiet",
        size,
        "aria-controls": state.controls,
        "aria-expanded": state.expanded,
        onClick: (event) => state.toggle(event.currentTarget),
        children: [
          /* @__PURE__ */ jsx(Icon, { name: "menu" }),
          title
        ]
      }
    );
  return /* @__PURE__ */ jsx(
    IconButton,
    {
      icon: "menu",
      label: title,
      size,
      "aria-controls": state.controls,
      "aria-expanded": state.expanded,
      onClick: (event) => state.toggle(event.currentTarget)
    }
  );
}
function SidebarHeader({ children, compact }) {
  const state = useContext(SidebarContext);
  return /* @__PURE__ */ jsx("header", { className: "yg-sidebar-header", children: state?.rail ? compact : children });
}
function SidebarContent({
  children,
  label = "Navigation"
}) {
  return /* @__PURE__ */ jsx("nav", { className: "yg-sidebar-content", "aria-label": label, children });
}
function SidebarFooter({ children, compact }) {
  const state = useContext(SidebarContext);
  return /* @__PURE__ */ jsx("footer", { className: "yg-sidebar-footer", children: state?.rail ? compact : children });
}
function Label({ children, icon, rail }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    icon != null && /* @__PURE__ */ jsx("span", { className: "yg-sidebar-icon", "aria-hidden": "true", children: icon }),
    rail && icon == null && /* @__PURE__ */ jsx("span", { className: "yg-sidebar-icon", "aria-hidden": "true", children: [...children.trim()][0]?.toUpperCase() ?? "\xB7" }),
    !rail && /* @__PURE__ */ jsx("span", { className: "yg-sidebar-label", children })
  ] });
}
function SidebarItem({
  label,
  href,
  icon,
  active = false,
  disabled = false,
  badge,
  description,
  action,
  onSelect
}) {
  const state = useContext(SidebarContext);
  const rail = state?.rail ?? false;
  const descriptionId = useId();
  const attrs = {
    className: "yg-sidebar-item",
    "aria-current": active ? "page" : void 0,
    "aria-label": rail || description ? label : void 0,
    title: rail ? label : void 0,
    "aria-describedby": !rail && description ? descriptionId : void 0
  };
  const body = description && !rail ? /* @__PURE__ */ jsxs(Fragment, { children: [
    icon && /* @__PURE__ */ jsx("span", { className: "yg-sidebar-icon", "aria-hidden": "true", children: icon }),
    /* @__PURE__ */ jsxs("span", { className: "yg-sidebar-item-copy", children: [
      /* @__PURE__ */ jsx("span", { className: "yg-sidebar-label", children: label }),
      /* @__PURE__ */ jsx("span", { className: "yg-sidebar-item-description", id: descriptionId, children: description })
    ] }),
    badge
  ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Label, { icon, rail, children: label }),
    !rail && badge,
    rail && badge != null && /* @__PURE__ */ jsx("span", { className: "yg-sidebar-rail-dot", "aria-hidden": "true" })
  ] });
  return /* @__PURE__ */ jsxs("div", { className: "yg-sidebar-item-row", children: [
    href && !disabled ? /* @__PURE__ */ jsx(
      "a",
      {
        ...attrs,
        href,
        onClick: (event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          onSelect?.();
          state?.dismiss();
        },
        children: body
      }
    ) : /* @__PURE__ */ jsx(
      "button",
      {
        ...attrs,
        type: "button",
        disabled,
        onClick: () => {
          onSelect?.();
          state?.dismiss();
        },
        children: body
      }
    ),
    !rail && action && /* @__PURE__ */ jsx("span", { className: "yg-sidebar-item-action", children: action })
  ] });
}
function SidebarGroup({
  label,
  children,
  action
}) {
  const id = useId();
  const rail = useContext(SidebarContext)?.rail;
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: "yg-sidebar-group",
      "aria-labelledby": label && !rail ? id : void 0,
      "aria-label": rail ? label : void 0,
      children: [
        !rail && (label || action) && /* @__PURE__ */ jsxs("div", { className: "yg-sidebar-group-header", children: [
          label && /* @__PURE__ */ jsx("h3", { id, children: label }),
          action
        ] }),
        children
      ]
    }
  );
}
function SidebarSubmenu({
  label,
  icon,
  children,
  defaultOpen = false,
  containsCurrent = false,
  open: controlledOpen,
  onOpenChange
}) {
  const id = useId();
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const open = controlledOpen ?? localOpen;
  function setOpen(next) {
    if (controlledOpen === void 0) setLocalOpen(next);
    onOpenChange?.(next);
  }
  const state = useContext(SidebarContext);
  const rail = state?.rail ?? false;
  const expanded = !rail && open;
  return /* @__PURE__ */ jsxs("div", { className: "yg-sidebar-submenu", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        className: "yg-sidebar-item",
        "aria-controls": id,
        "data-contains-current": containsCurrent || void 0,
        "aria-expanded": expanded,
        "aria-label": rail ? label : void 0,
        title: rail ? label : void 0,
        onClick: () => {
          if (rail) {
            setOpen(true);
            state?.openPanel();
          } else setOpen(!open);
        },
        children: [
          /* @__PURE__ */ jsx(Label, { icon, rail, children: label }),
          !rail && /* @__PURE__ */ jsx("span", { className: "yg-sidebar-chevron", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Icon, { name: "down" }) })
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        id,
        className: "yg-sidebar-submenu-content",
        "data-expanded": expanded,
        "aria-hidden": !expanded,
        inert: !expanded,
        children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(InkArrival, { active: expanded, skipInitial: true, children }) })
      }
    )
  ] });
}

export {
  SidebarLayout,
  SidebarTrigger,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarItem,
  SidebarGroup,
  SidebarSubmenu
};
