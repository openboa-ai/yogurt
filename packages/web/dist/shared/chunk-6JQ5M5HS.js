"use client";
import {
  words
} from "./chunk-5GJUJT3P.js";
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
  cx
} from "./chunk-6POVAPVT.js";

// packages/web/src/controls/layers.tsx
import { Button as SDKButton } from "@ui-sdk/react/button";
import {
  CollapsiblePanel,
  CollapsibleTrigger,
  Collapsible as SDKCollapsible
} from "@ui-sdk/react/collapsible";
import { DialogContent, Dialog as SDKDialog } from "@ui-sdk/react/dialog";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger
} from "@ui-sdk/react/menu";
import {
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  Popover as SDKPopover
} from "@ui-sdk/react/popover";
import {
  Tooltip as SDKTooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger
} from "@ui-sdk/react/tooltip";
import {
  cloneElement,
  Fragment,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState
} from "react";
import { Fragment as Fragment2, jsx, jsxs } from "react/jsx-runtime";
function Disclosure({
  label,
  children,
  initiallyOpen = false,
  open: controlledOpen,
  onOpenChange,
  className
}) {
  return /* @__PURE__ */ jsxs(
    SDKCollapsible,
    {
      className: cx("yg-disclosure", className),
      defaultOpen: initiallyOpen,
      open: controlledOpen,
      onOpenChange: (next) => onOpenChange?.(next),
      children: [
        /* @__PURE__ */ jsxs(CollapsibleTrigger, { className: "yg-disclosure-trigger", children: [
          /* @__PURE__ */ jsx("span", { children: label }),
          /* @__PURE__ */ jsx(KineticGlyph, { variant: "plus" })
        ] }),
        /* @__PURE__ */ jsx(CollapsiblePanel, { className: "yg-disclosure-panel yg-disclosure-content", children: ({ open }) => /* @__PURE__ */ jsx(InkArrival, { active: open, expansionOnly: true, className: "yg-disclosure-body", children }) })
      ]
    }
  );
}
function useOutside(ref, close, open) {
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open) return;
    const outside = (e) => {
      if (e.target instanceof Node && !ref.current?.contains(e.target)) closeRef.current();
    };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [ref, open]);
}
function ActionMenu({ presentation = "anchored", ...props }) {
  if (presentation === "expanding") return /* @__PURE__ */ jsx(ExpandingActionMenu, { ...props });
  const {
    label,
    items,
    onSelect,
    triggerText = label,
    triggerVariant = "button",
    triggerEmphasis,
    triggerSize = "regular",
    selectionIndicator,
    align
  } = props;
  const hasLeadingRail = selectionIndicator === "leading" || selectionIndicator !== "none" && items.some((item) => item.checked !== void 0);
  const resolvedAlign = align ?? (triggerVariant === "more" ? "end" : "start");
  const rows = items.map((item, index) => {
    const itemContent = /* @__PURE__ */ jsxs(Fragment2, { children: [
      hasLeadingRail && /* @__PURE__ */ jsx("span", { className: "yg-menu-check-rail", "aria-hidden": "true", children: item.checked && /* @__PURE__ */ jsx(Icon, { name: "check", size: 14 }) }),
      /* @__PURE__ */ jsx("span", { className: "yg-menu-item-label", children: item.label })
    ] });
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      item.separatorBefore && index > 0 && /* @__PURE__ */ jsx(MenuSeparator, { className: "yg-menu-separator" }),
      item.checked !== void 0 ? /* @__PURE__ */ jsx(
        MenuCheckboxItem,
        {
          value: item.id,
          label: item.label,
          disabled: item.disabled,
          checked: item.checked,
          closeOnSelect: true,
          "data-tone": item.tone === "danger" ? "danger" : void 0,
          "data-checked": item.checked ? "" : void 0,
          render: /* @__PURE__ */ jsx(SDKButton, { type: "button" }),
          onCheckedChange: () => onSelect(item.id),
          children: itemContent
        }
      ) : /* @__PURE__ */ jsx(
        MenuItem,
        {
          value: item.id,
          label: item.label,
          disabled: item.disabled,
          "data-tone": item.tone === "danger" ? "danger" : void 0,
          render: /* @__PURE__ */ jsx(SDKButton, { type: "button" }),
          onSelect: () => onSelect(item.id),
          children: itemContent
        }
      )
    ] }, item.id);
  });
  return /* @__PURE__ */ jsxs(Menu, { loop: true, children: [
    triggerVariant === "more" ? /* @__PURE__ */ jsx(
      MenuTrigger,
      {
        "aria-label": label,
        render: /* @__PURE__ */ jsx(
          IconButton,
          {
            icon: "more",
            label,
            emphasis: triggerEmphasis ?? "quiet",
            size: triggerSize,
            className: "yg-menu-more-trigger"
          }
        )
      }
    ) : /* @__PURE__ */ jsxs(
      MenuTrigger,
      {
        "aria-label": label,
        render: /* @__PURE__ */ jsx(Button, { emphasis: triggerEmphasis ?? "soft", size: triggerSize }),
        children: [
          triggerText,
          /* @__PURE__ */ jsx(Icon, { name: "down", size: 14 })
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      MenuContent,
      {
        className: "yg-popup-menu",
        "data-selection-rail": hasLeadingRail ? "leading" : void 0,
        "aria-label": label,
        align: resolvedAlign,
        sideOffset: 6,
        collisionPadding: 8,
        render: (contentProps, state) => /* @__PURE__ */ jsx("div", { ...contentProps, "aria-hidden": !state.open || void 0, inert: !state.open }),
        children: ({ open }) => /* @__PURE__ */ jsx(InkArrival, { active: open, children: rows })
      }
    )
  ] });
}
function nextMenuIndex(key, index, length) {
  switch (key) {
    case "ArrowDown":
      return (index + 1) % length;
    case "ArrowUp":
      return (index - 1 + length) % length;
    case "Home":
      return 0;
    case "End":
      return length - 1;
    default:
      return void 0;
  }
}
function useMenuRovingKeyDown({
  enabled,
  currentId,
  setActive,
  close,
  trigger
}) {
  return (e) => {
    const index = enabled.findIndex((o) => o.id === currentId);
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close(true);
      return;
    }
    if (e.key === "Tab") {
      trigger.current?.focus();
      close();
      return;
    }
    if (!enabled.length) return;
    const move = nextMenuIndex(e.key, index, enabled.length);
    const target = move === void 0 ? void 0 : enabled[move];
    if (target) {
      e.preventDefault();
      setActive(target.id);
    } else if (e.key.length === 1) {
      const ordered = [...enabled.slice(index + 1), ...enabled.slice(0, index + 1)];
      const match = ordered.find((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
      if (match) setActive(match.id);
    }
  };
}
function ExpandingActionMenu({
  label,
  items,
  onSelect,
  triggerText = label,
  triggerEmphasis,
  triggerSize,
  selectionIndicator,
  align
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState();
  const area = useRef(null);
  const trigger = useRef(null);
  const menu = useId();
  const enabled = items.filter((i) => !i.disabled);
  const current = enabled.find((i) => i.id === active) ?? enabled[0];
  const activeId = current?.id;
  const hasLeadingRail = selectionIndicator === "leading" || selectionIndicator !== "none" && items.some((item) => item.checked !== void 0);
  function show(last = false) {
    setActive((last ? enabled.at(-1) : enabled[0])?.id);
    setOpen(true);
  }
  function close(restore = false) {
    setOpen(false);
    if (restore) trigger.current?.focus();
  }
  useOutside(area, () => close(), open);
  const handleMenuKeyDown = useMenuRovingKeyDown({
    enabled,
    currentId: activeId,
    setActive,
    close,
    trigger
  });
  useEffect(() => {
    if (!open) return;
    const selector = activeId !== void 0 ? ':is([role="menuitem"], [role="menuitemcheckbox"])[tabindex="0"]' : '[role="menu"]';
    const node = area.current?.querySelector(selector) ?? area.current?.querySelector('[role="menu"]');
    node?.focus();
  }, [open, activeId]);
  useEffect(() => {
    const container = area.current;
    if (!open || !container) return;
    const handleFocusOut = (event) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node) || !container.contains(next)) setOpen(false);
    };
    container.addEventListener("focusout", handleFocusOut);
    return () => container.removeEventListener("focusout", handleFocusOut);
  }, [open]);
  const options = items.map((item, index) => /* @__PURE__ */ jsxs(Fragment, { children: [
    item.separatorBefore && index > 0 && /* @__PURE__ */ jsx("hr", { className: "yg-menu-separator" }),
    /* @__PURE__ */ jsx(
      SDKButton,
      {
        type: "button",
        role: item.checked !== void 0 ? "menuitemcheckbox" : "menuitem",
        "aria-checked": item.checked !== void 0 ? item.checked : void 0,
        "aria-disabled": !!item.disabled,
        "data-tone": item.tone === "danger" ? "danger" : void 0,
        "data-checked": item.checked ? "" : void 0,
        tabIndex: activeId === item.id ? 0 : -1,
        onClick: () => {
          if (item.disabled) return;
          close(true);
          onSelect(item.id);
        },
        children: hasLeadingRail ? /* @__PURE__ */ jsxs(Fragment2, { children: [
          /* @__PURE__ */ jsx("span", { className: "yg-menu-check-rail", "aria-hidden": "true", children: item.checked && /* @__PURE__ */ jsx(Icon, { name: "check", size: 14 }) }),
          /* @__PURE__ */ jsx("span", { className: "yg-menu-item-label", children: item.label })
        ] }) : item.label
      }
    )
  ] }, item.id));
  return /* @__PURE__ */ jsx(SDKPopover, { open, onOpenChange: setOpen, dismissible: false, children: /* @__PURE__ */ jsxs(
    "div",
    {
      ref: area,
      className: "yg-action-menu-expanding",
      "data-open": open,
      "data-align": align,
      "data-selection-rail": hasLeadingRail ? "leading" : void 0,
      children: [
        /* @__PURE__ */ jsxs(
          Button,
          {
            ref: trigger,
            emphasis: triggerEmphasis ?? "soft",
            size: triggerSize,
            "aria-label": label,
            "aria-haspopup": "menu",
            "aria-expanded": open,
            "aria-controls": open ? menu : void 0,
            onClick: () => open ? close() : show(),
            onKeyDown: (e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                show(e.key === "ArrowUp");
              }
            },
            children: [
              triggerText,
              /* @__PURE__ */ jsxs("span", { className: "yg-action-menu-glyph", "aria-hidden": "true", children: [
                /* @__PURE__ */ jsx("i", {}),
                /* @__PURE__ */ jsx("i", {})
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          PopoverContent,
          {
            inline: true,
            keepMounted: true,
            id: menu,
            role: "menu",
            "aria-label": label,
            tabIndex: -1,
            inert: !open,
            className: "yg-action-menu-fold",
            render: (props) => /* @__PURE__ */ jsx(
              "div",
              {
                ...props,
                id: menu,
                role: "menu",
                "aria-label": label,
                tabIndex: -1,
                hidden: false,
                "aria-hidden": !open || void 0,
                inert: !open
              }
            ),
            onKeyDownCapture: handleMenuKeyDown,
            children: /* @__PURE__ */ jsx("div", { className: "yg-action-menu-options", children: /* @__PURE__ */ jsx(InkArrival, { active: open, className: "yg-action-menu-rows", children: options }) })
          }
        )
      ]
    }
  ) });
}
function Popover({
  label,
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  className,
  children
}) {
  return /* @__PURE__ */ jsxs(SDKPopover, { open, defaultOpen, onOpenChange: (next) => onOpenChange?.(next), children: [
    trigger !== void 0 ? isValidElement(trigger) ? /* @__PURE__ */ jsx(PopoverTrigger, { render: trigger }) : /* @__PURE__ */ jsx(PopoverTrigger, { render: /* @__PURE__ */ jsx(Button, { emphasis: "soft" }), children: trigger }) : /* @__PURE__ */ jsx(PopoverTrigger, { render: /* @__PURE__ */ jsx(Button, { emphasis: "soft" }), children: label }),
    /* @__PURE__ */ jsx(
      PopoverContent,
      {
        side,
        align,
        sideOffset,
        collisionPadding: 8,
        className: cx("yg-popover", className),
        "aria-label": label,
        render: (props) => /* @__PURE__ */ jsx("div", { ...props, role: "dialog", "aria-label": label }),
        children: ({ open: open2 }) => /* @__PURE__ */ jsx(InkArrival, { active: open2, children })
      }
    )
  ] });
}
function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  sheet,
  side
}) {
  const ref = useRef(null);
  const drag = useRef(null);
  const id = useId();
  const bottomSheet = Boolean(sheet && side === "bottom");
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      drag.current = null;
      dialog.removeAttribute("data-dragging");
      dialog.style.removeProperty("--yg-drag-distance");
      if (dialog.open) dialog.close();
    };
  }, [open]);
  return /* @__PURE__ */ jsx(SDKDialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(
    DialogContent,
    {
      keepMounted: true,
      inline: true,
      render: /* @__PURE__ */ jsx(
        "dialog",
        {
          ref,
          "aria-labelledby": id,
          "aria-describedby": description ? `${id}-desc` : void 0,
          "aria-hidden": !open || void 0,
          inert: !open,
          "data-side": sheet ? side ?? "right" : void 0,
          className: cx("yg-dialog", sheet && (bottomSheet ? "yg-drawer" : "yg-sheet")),
          onCancel: (e) => {
            e.preventDefault();
            onOpenChange(false);
          }
        }
      ),
      children: [
        bottomSheet && /* @__PURE__ */ jsx(
          "div",
          {
            className: "yg-drawer-grip",
            "aria-hidden": "true",
            onPointerDown: (event) => {
              if (!event.isPrimary || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { id: event.pointerId, origin: event.clientY };
              ref.current?.setAttribute("data-dragging", "");
            },
            onPointerMove: (event) => {
              const start = drag.current;
              if (start?.id !== event.pointerId) return;
              ref.current?.style.setProperty(
                "--yg-drag-distance",
                `${Math.max(0, event.clientY - start.origin)}px`
              );
            },
            onPointerUp: (event) => {
              const start = drag.current;
              if (start?.id !== event.pointerId) return;
              const drawer = ref.current;
              if (!drawer) return;
              const rawThreshold = Number.parseFloat(
                getComputedStyle(drawer).getPropertyValue("--yg-drawer-dismiss-distance")
              );
              const threshold = Number.isFinite(rawThreshold) && rawThreshold > 0 ? rawThreshold : 64;
              if (event.clientY - start.origin >= threshold) onOpenChange(false);
              event.currentTarget.releasePointerCapture(event.pointerId);
            },
            onLostPointerCapture: () => {
              drag.current = null;
              ref.current?.removeAttribute("data-dragging");
              ref.current?.style.removeProperty("--yg-drag-distance");
            }
          }
        ),
        /* @__PURE__ */ jsxs(InkArrival, { active: open, className: "yg-modal-header", children: [
          /* @__PURE__ */ jsx("h2", { id, className: "yg-heading", children: title }),
          /* @__PURE__ */ jsx(
            IconButton,
            {
              icon: "close",
              label: words["action.close"],
              onClick: () => onOpenChange(false)
            }
          )
        ] }),
        description && /* @__PURE__ */ jsx("p", { id: `${id}-desc`, className: "yg-help", children: description }),
        children
      ]
    }
  ) });
}
function Dialog({
  presentation = "modal",
  side,
  ...props
}) {
  return /* @__PURE__ */ jsx(Modal, { ...props, sheet: presentation === "sheet", side });
}
function Sheet({
  side = "right",
  ...props
}) {
  return /* @__PURE__ */ jsx(Modal, { ...props, sheet: true, side });
}
function isDescribedElement(node) {
  if (!isValidElement(node) || typeof node.props !== "object" || node.props === null) return false;
  if (!("aria-describedby" in node.props)) return true;
  const value = node.props["aria-describedby"];
  return value === void 0 || typeof value === "string";
}
function Tooltip({
  label,
  delay = 0,
  children
}) {
  const placeholderId = useId();
  const rawTrigger = children({ "aria-describedby": placeholderId });
  const triggerNode = isDescribedElement(rawTrigger) && rawTrigger.props["aria-describedby"] === placeholderId ? cloneElement(rawTrigger, { "aria-describedby": void 0 }) : rawTrigger;
  return /* @__PURE__ */ jsxs(SDKTooltip, { delay, closeDelay: 0, type: "description", children: [
    isValidElement(triggerNode) ? /* @__PURE__ */ jsx(TooltipTrigger, { render: triggerNode }) : /* @__PURE__ */ jsx(TooltipTrigger, { render: /* @__PURE__ */ jsx("span", {}), children: triggerNode }),
    /* @__PURE__ */ jsx(
      TooltipContent,
      {
        side: "top",
        sideOffset: 6,
        collisionPadding: 8,
        className: "yg-tip",
        "aria-label": label,
        children: label
      }
    )
  ] });
}

export {
  PopoverClose,
  PopoverDescription,
  PopoverTitle,
  TooltipArrow,
  Disclosure,
  ActionMenu,
  Popover,
  Dialog,
  Sheet,
  Tooltip
};
