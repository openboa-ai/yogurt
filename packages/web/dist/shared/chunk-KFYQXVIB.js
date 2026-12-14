"use client";
import {
  Link
} from "./chunk-4YB5FMRD.js";
import {
  Dialog,
  Disclosure
} from "./chunk-6JQ5M5HS.js";
import {
  Button,
  IconButton
} from "./chunk-IFF3R22Y.js";
import {
  KineticGlyph
} from "./chunk-IEY3O4MX.js";
import {
  InkArrival
} from "./chunk-GUHIJVVC.js";
import {
  Icon,
  cssVars,
  cx
} from "./chunk-6POVAPVT.js";

// packages/web/src/controls/advanced.tsx
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Accordion as SDKAccordion
} from "@ui-sdk/react/accordion";
import { Button as SDKButton } from "@ui-sdk/react/button";
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  Calendar as SDKCalendar
} from "@ui-sdk/react/calendar";
import {
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  Command as SDKCommand
} from "@ui-sdk/react/command";
import { Menu, MenuContent, MenuContextTrigger, MenuItem } from "@ui-sdk/react/menu";
import {
  Tree as SDKTree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel
} from "@ui-sdk/react/tree";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function nextVerticalIndex(key, index, length) {
  switch (key) {
    case "ArrowDown":
      return (index + 1) % length;
    case "ArrowUp":
      return (index + length - 1) % length;
    case "Home":
      return 0;
    case "End":
      return length - 1;
    default:
      return void 0;
  }
}
function Accordion(props) {
  const [openItems, setOpenItems] = useState([]);
  if (!props.items) {
    return /* @__PURE__ */ jsx(
      Disclosure,
      {
        label: props.label,
        initiallyOpen: props.initiallyOpen,
        open: props.open,
        onOpenChange: props.onOpenChange,
        className: props.className,
        children: props.children
      }
    );
  }
  const { label, items, multiple = false } = props;
  return /* @__PURE__ */ jsx(
    SDKAccordion,
    {
      multiple,
      collapsible: true,
      className: "yg-accordion",
      "aria-label": label,
      value: openItems,
      onValueChange: (next, details) => {
        if (next.some(
          (id) => !openItems.includes(id) && !items.some((item) => item.id === id && !item.disabled)
        )) {
          details.cancel();
          return;
        }
        setOpenItems(next);
      },
      onKeyDownCapture: (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (!(event.target instanceof HTMLElement)) return;
        const current = event.target.closest("button[data-yg-accordion-id]");
        if (current?.closest(".yg-accordion") !== event.currentTarget) return;
        const enabled = items.filter((item) => !item.disabled);
        const index = enabled.findIndex((item) => item.id === current.dataset.ygAccordionId);
        if (index < 0) return;
        const next = nextVerticalIndex(event.key, index, enabled.length);
        const target = next === void 0 ? void 0 : enabled[next];
        if (!target) return;
        event.preventDefault();
        [...event.currentTarget.querySelectorAll("button[data-yg-accordion-id]")].find((button) => button.dataset.ygAccordionId === target.id)?.focus();
      },
      children: items.map((item) => /* @__PURE__ */ jsxs(AccordionItem, { value: item.id, disabled: item.disabled, children: [
        /* @__PURE__ */ jsx(AccordionHeader, { children: /* @__PURE__ */ jsxs(
          AccordionTrigger,
          {
            "data-yg-accordion-id": item.id,
            render: (props2, state) => /* @__PURE__ */ jsx(
              "button",
              {
                ...props2,
                disabled: state.disabled,
                "data-state": state.open ? "open" : "closed"
              }
            ),
            children: [
              item.title,
              /* @__PURE__ */ jsx(KineticGlyph, { variant: "plus" })
            ]
          }
        ) }),
        /* @__PURE__ */ jsx(
          AccordionPanel,
          {
            className: "yg-accordion-content",
            render: (props2, state) => /* @__PURE__ */ jsx(
              "div",
              {
                ...props2,
                "data-state": state.open ? "open" : "closed",
                "aria-hidden": !state.open || void 0,
                inert: !state.open || void 0
              }
            ),
            children: ({ open }) => /* @__PURE__ */ jsx(InkArrival, { active: open, className: "yg-accordion-inner", children: item.content })
          }
        )
      ] }, item.id))
    }
  );
}
function ContextMenu({
  label,
  items,
  onSelect,
  children
}) {
  return /* @__PURE__ */ jsxs(Menu, { loop: true, children: [
    /* @__PURE__ */ jsx(MenuContextTrigger, { className: "yg-context-target", tabIndex: 0, "aria-label": label, children }),
    /* @__PURE__ */ jsx(
      MenuContent,
      {
        className: "yg-popup-menu",
        "aria-label": label,
        collisionPadding: 8,
        render: (props, state) => /* @__PURE__ */ jsx("div", { ...props, "aria-hidden": !state.open || void 0, inert: !state.open }),
        children: ({ open }) => /* @__PURE__ */ jsx(InkArrival, { active: open, children: items.map((item) => /* @__PURE__ */ jsx(
          MenuItem,
          {
            value: item.id,
            label: item.label,
            disabled: item.disabled,
            render: /* @__PURE__ */ jsx(SDKButton, { type: "button" }),
            onSelect: () => onSelect(item.id),
            children: item.label
          },
          item.id
        )) })
      }
    )
  ] });
}
function Command({
  label,
  title = label,
  items,
  onSelect,
  presentation = "dialog",
  triggerText = label
}) {
  const inline = presentation === "inline";
  const container = useRef(null);
  const trigger = useRef(null);
  const input = useRef(null);
  const previousOpen = useRef(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(null);
  const panelId = useId();
  const shown = inline ? items.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase())) : [];
  const marker = shown.findIndex((item) => item.id === highlighted);
  useLayoutEffect(() => {
    if (!inline) return;
    if (open) input.current?.focus();
    else if (previousOpen.current) trigger.current?.focus();
    previousOpen.current = open;
  }, [inline, open]);
  useEffect(() => {
    const node = container.current;
    if (!inline || !node) return;
    const handleKeyDown = (event) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        if (open) {
          setOpen(false);
        } else {
          setQuery("");
          setHighlighted(null);
          setOpen(true);
        }
      }
    };
    node.addEventListener("keydown", handleKeyDown);
    return () => node.removeEventListener("keydown", handleKeyDown);
  }, [inline, open]);
  function start() {
    setQuery("");
    setHighlighted(null);
    setOpen(true);
  }
  const panel = (inline || open) && /* @__PURE__ */ jsxs(
    SDKCommand,
    {
      query,
      onQueryChange: setQuery,
      onValueChange: inline ? setHighlighted : void 0,
      filter: "contains",
      loop: true,
      onAction: (id) => {
        if (!open) return;
        setOpen(false);
        onSelect(id);
      },
      style: inline ? cssVars({
        "--yg-command-index": marker < 0 ? shown.findIndex((item) => !item.disabled) : marker
      }) : void 0,
      children: [
        /* @__PURE__ */ jsxs("div", { className: "yg-command-search", children: [
          /* @__PURE__ */ jsx(Icon, { name: "search", size: 14 }),
          /* @__PURE__ */ jsx(
            CommandInput,
            {
              ref: input,
              autoFocus: !inline,
              "aria-label": "Find a command",
              placeholder: inline ? "Type a command" : "Find a command",
              onKeyDown: (event) => {
                if (!event.nativeEvent.isComposing && inline && event.key === "Escape") {
                  event.stopPropagation();
                  setOpen(false);
                }
              }
            }
          )
        ] }),
        /* @__PURE__ */ jsxs(CommandList, { className: "yg-command-list", "aria-label": "Commands", children: [
          inline && shown.some((item) => !item.disabled) && /* @__PURE__ */ jsx("span", { className: "yg-inline-command-marker", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx(InkArrival, { active: open, children: items.map((item) => /* @__PURE__ */ jsx(
            CommandItem,
            {
              value: item.id,
              label: item.label,
              disabled: item.disabled,
              shortcut: inline && open && item.shortcut ? `alt+${item.shortcut}` : void 0,
              "aria-describedby": !inline && item.hint ? `${panelId}-${item.id}` : void 0,
              children: ({ highlighted: highlighted2 }) => /* @__PURE__ */ jsxs(Fragment, { children: [
                !inline && item.icon && /* @__PURE__ */ jsx(Icon, { name: item.icon, size: 14 }),
                /* @__PURE__ */ jsxs("span", { className: "yg-command-copy", children: [
                  /* @__PURE__ */ jsx("span", { children: item.label }),
                  !inline && item.hint && /* @__PURE__ */ jsx("span", { className: "yg-help", id: `${panelId}-${item.id}`, children: item.hint })
                ] }),
                inline && item.shortcut ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: /* @__PURE__ */ jsx("kbd", { title: `Alt + ${item.shortcut}`, children: item.shortcut }) }) : highlighted2 && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: /* @__PURE__ */ jsx("kbd", { children: "\u21B5" }) })
              ] })
            },
            item.id
          )) })
        ] }),
        /* @__PURE__ */ jsx(CommandEmpty, { className: "yg-help", children: "No matching commands" })
      ]
    }
  );
  if (inline) {
    return /* @__PURE__ */ jsxs("div", { ref: container, className: "yg-inline-command", "data-open": open, children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          ref: trigger,
          className: "yg-inline-command-trigger",
          type: "button",
          onClick: start,
          inert: open,
          "aria-label": label,
          "aria-expanded": open,
          "aria-controls": panelId,
          "aria-keyshortcuts": "Meta+K Control+K",
          children: [
            /* @__PURE__ */ jsx(Icon, { name: "search", size: 14 }),
            /* @__PURE__ */ jsx("span", { children: triggerText }),
            /* @__PURE__ */ jsx("kbd", { children: "\u2318K" })
          ]
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          className: "yg-inline-command-panel",
          id: panelId,
          inert: !open,
          "aria-hidden": !open || void 0,
          "data-agent-hidden": !open || void 0,
          children: panel
        }
      )
    ] });
  }
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Button, { emphasis: "soft", onClick: start, children: label }),
    /* @__PURE__ */ jsx(Dialog, { open, onOpenChange: setOpen, title, children: panel })
  ] });
}
function Navbar(props) {
  const navigationId = useId();
  const header = useRef(null);
  const toggle = useRef(null);
  const sectionsOpen = props.variant === "sections" && props.expanded;
  const onExpandedChange = props.variant === "sections" ? props.onExpandedChange : void 0;
  useLayoutEffect(() => {
    if (sectionsOpen && document.activeElement === toggle.current) {
      document.getElementById(navigationId)?.querySelector("a")?.focus();
    }
  }, [navigationId, sectionsOpen]);
  useEffect(() => {
    const node = header.current;
    if (!sectionsOpen || !node || !onExpandedChange) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onExpandedChange(false);
        toggle.current?.focus();
      }
    };
    node.addEventListener("keydown", handleKeyDown);
    return () => node.removeEventListener("keydown", handleKeyDown);
  }, [sectionsOpen, onExpandedChange]);
  const className = cx("yg-navbar", props.className);
  if (props.variant === "sections") {
    return /* @__PURE__ */ jsxs("header", { ref: header, className, "data-variant": "sections", children: [
      /* @__PURE__ */ jsx("div", { className: "yg-navbar-identity", children: props.identity }),
      /* @__PURE__ */ jsx(
        "nav",
        {
          id: navigationId,
          "aria-label": props.label,
          className: "yg-nav-list",
          "data-orientation": "horizontal",
          "data-expanded": props.expanded,
          children: /* @__PURE__ */ jsx(InkArrival, { active: sectionsOpen, skipInitial: true, className: "yg-navbar-links", children: props.destinations.map((item) => /* @__PURE__ */ jsx(
            Link,
            {
              href: item.href,
              "aria-current": item.id === props.current ? props.currentKind ?? "page" : void 0,
              children: item.label
            },
            item.id
          )) })
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "yg-navbar-actions", children: [
        /* @__PURE__ */ jsx(
          IconButton,
          {
            ref: toggle,
            className: "yg-navbar-toggle",
            icon: props.expanded ? "close" : "menu",
            label: props.expanded ? "Close menu" : "Open menu",
            "aria-controls": navigationId,
            "aria-expanded": props.expanded,
            onClick: () => props.onExpandedChange(!props.expanded)
          }
        ),
        props.action
      ] })
    ] });
  }
  return /* @__PURE__ */ jsxs("header", { className, children: [
    /* @__PURE__ */ jsx(IconButton, { icon: "back", label: "Go back", onClick: props.onBack }),
    /* @__PURE__ */ jsx("strong", { children: props.label }),
    props.action
  ] });
}
function validIsoDate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return void 0;
  const [y, m, d] = value.split("-").map(Number);
  if (y === void 0 || m === void 0 || d === void 0) return void 0;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return void 0;
  }
  return value;
}
function Calendar({ label, value, min, max, onValueChange, className }) {
  const selected = validIsoDate(value) ?? null;
  const minDate = validIsoDate(min);
  const maxDate = validIsoDate(max);
  return /* @__PURE__ */ jsxs(
    SDKCalendar,
    {
      "aria-label": label,
      className: cx("yg-calendar", className),
      onFocusCapture: ({ currentTarget, target }) => {
        if (currentTarget.scrollWidth > currentTarget.clientWidth) {
          target.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      },
      value: selected,
      defaultMonth: (selected ?? minDate)?.slice(0, 7),
      min: minDate,
      max: maxDate,
      showOutsideDays: false,
      onValueChange: (next) => {
        if (typeof next === "string" && next) onValueChange(next);
      },
      children: [
        /* @__PURE__ */ jsxs("div", { className: "yg-calendar-header", children: [
          /* @__PURE__ */ jsx(
            CalendarPrevious,
            {
              className: "yg-button yg-icon-button yg-calendar-nav",
              "data-emphasis": "quiet",
              "data-control-size": "compact",
              "aria-label": "Previous month",
              children: /* @__PURE__ */ jsx(Icon, { name: "back", size: 14 })
            }
          ),
          /* @__PURE__ */ jsx(CalendarHeading, { className: "yg-calendar-heading" }),
          /* @__PURE__ */ jsx(
            CalendarNext,
            {
              className: "yg-button yg-icon-button yg-calendar-nav",
              "data-emphasis": "quiet",
              "data-control-size": "compact",
              "aria-label": "Next month",
              children: /* @__PURE__ */ jsx(Icon, { name: "next", size: 14 })
            }
          )
        ] }),
        /* @__PURE__ */ jsxs(CalendarGrid, { className: "yg-calendar-grid", children: [
          /* @__PURE__ */ jsx(CalendarWeekdays, { className: "yg-calendar-weekdays", children: (index) => /* @__PURE__ */ jsx(CalendarWeekday, { index, className: "yg-calendar-weekday" }) }),
          /* @__PURE__ */ jsx(CalendarWeeks, { className: "yg-calendar-weeks", children: (cell) => /* @__PURE__ */ jsx(CalendarDay, { value: cell.date, className: "yg-calendar-day" }) })
        ] })
      ]
    }
  );
}
var MAX_TREE_DEPTH = 32;
function renderTreeNodes(nodes, depth = 0, ancestors = /* @__PURE__ */ new Set()) {
  if (depth >= MAX_TREE_DEPTH) return null;
  return nodes.map((node) => {
    if (ancestors.has(node.id)) return null;
    const childNodes = depth + 1 < MAX_TREE_DEPTH && node.children && node.children.length > 0 ? node.children.filter((child) => child.id !== node.id && !ancestors.has(child.id)) : [];
    const hasChildren = childNodes.length > 0;
    const nextAncestors = hasChildren ? /* @__PURE__ */ new Set([...ancestors, node.id]) : ancestors;
    return /* @__PURE__ */ jsxs(TreeItem, { value: node.id, disabled: node.disabled, className: "yg-tree-item", children: [
      /* @__PURE__ */ jsxs(TreeItemLabel, { className: "yg-tree-row", children: [
        hasChildren ? /* @__PURE__ */ jsx(TreeItemIndicator, { className: "yg-tree-chevron", children: /* @__PURE__ */ jsx(Icon, { name: "next", size: 14 }) }) : /* @__PURE__ */ jsx("span", { className: "yg-tree-spacer", "aria-hidden": "true" }),
        /* @__PURE__ */ jsx(
          Icon,
          {
            name: node.icon ?? (hasChildren ? "folder" : "file"),
            size: 14,
            className: "yg-tree-icon"
          }
        ),
        /* @__PURE__ */ jsx("span", { className: "yg-tree-label", children: node.label }),
        node.badge && /* @__PURE__ */ jsx("span", { className: "yg-tree-badge", children: node.badge })
      ] }),
      hasChildren && /* @__PURE__ */ jsx(TreeGroup, { className: "yg-tree-group", children: renderTreeNodes(childNodes, depth + 1, nextAncestors) })
    ] }, node.id);
  });
}
function Tree({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  expanded,
  defaultExpanded,
  onExpandedChange,
  className
}) {
  return /* @__PURE__ */ jsx(
    SDKTree,
    {
      "aria-label": label,
      className: cx("yg-tree", className),
      value,
      defaultValue,
      onValueChange: (next) => {
        if (onValueChange) {
          onValueChange(Array.isArray(next) ? next[0] ?? null : next ?? null);
        }
      },
      expanded,
      defaultExpanded,
      onExpandedChange: (next) => onExpandedChange?.(next),
      children: renderTreeNodes(items)
    }
  );
}

export {
  Accordion,
  ContextMenu,
  Command,
  Navbar,
  Calendar,
  Tree
};
