"use client";
import { Button as SDKButton } from "@ui-sdk/react/button";
import {
  CollapsiblePanel,
  CollapsibleTrigger,
  Collapsible as SDKCollapsible,
} from "@ui-sdk/react/collapsible";
import { DialogContent, Dialog as SDKDialog } from "@ui-sdk/react/dialog";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import {
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  Popover as SDKPopover,
} from "@ui-sdk/react/popover";
import {
  Tooltip as SDKTooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip";
import {
  cloneElement,
  Fragment,
  isValidElement,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cx, Icon, type Option } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import { resolveRovingIndex } from "../foundation/roving.js";
import { words } from "../foundation/words.js";
import { Button, type ButtonProps, type ButtonSize, IconButton } from "./actions.js";

import { KineticGlyph } from "./kinetic-glyph.js";

export function Disclosure({
  label,
  children,
  initiallyOpen = false,
  open: controlledOpen,
  onOpenChange,
  className,
}: {
  label: string;
  children: ReactNode;
  initiallyOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}) {
  return (
    <SDKCollapsible
      className={cx("yg-disclosure", className)}
      defaultOpen={initiallyOpen}
      open={controlledOpen}
      onOpenChange={(next) => onOpenChange?.(next)}
    >
      <CollapsibleTrigger className="yg-disclosure-trigger">
        <span>{label}</span>
        <KineticGlyph variant="plus" />
      </CollapsibleTrigger>
      <CollapsiblePanel className="yg-disclosure-panel yg-disclosure-content">
        {({ open }) => (
          <InkArrival active={open} expansionOnly className="yg-disclosure-body">
            {children}
          </InkArrival>
        )}
      </CollapsiblePanel>
    </SDKCollapsible>
  );
}

export { Disclosure as DisclosureRow };

function useOutside(ref: React.RefObject<HTMLDivElement | null>, close: () => void, open: boolean) {
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (e.target instanceof Node && !ref.current?.contains(e.target)) closeRef.current();
    };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [ref, open]);
}

export interface ActionMenuItem extends Option {
  checked?: boolean;
  tone?: "neutral" | "danger";
  separatorBefore?: boolean;
}

type ActionMenuProps = {
  label: string;
  items: ActionMenuItem[];
  onSelect: (id: string) => void;
  triggerText?: string;
  triggerVariant?: "button" | "more";
  triggerEmphasis?: ButtonProps["emphasis"];
  triggerSize?: ButtonSize;
  selectionIndicator?: "leading" | "none";
  align?: "start" | "center" | "end";
  presentation?: "anchored" | "expanding";
};

export function ActionMenu({ presentation = "anchored", ...props }: ActionMenuProps) {
  if (presentation === "expanding") return <ExpandingActionMenu {...props} />;
  const {
    label,
    items,
    onSelect,
    triggerText = label,
    triggerVariant = "button",
    triggerEmphasis,
    triggerSize = "regular",
    selectionIndicator,
    align,
  } = props;
  const hasLeadingRail =
    selectionIndicator === "leading" ||
    (selectionIndicator !== "none" && items.some((item) => item.checked !== undefined));
  const resolvedAlign = align ?? (triggerVariant === "more" ? "end" : "start");
  const rows = items.map((item, index) => {
    const itemContent = (
      <>
        {hasLeadingRail && (
          <span className="yg-menu-check-rail" aria-hidden="true">
            {item.checked && <Icon name="check" size={14} />}
          </span>
        )}
        <span className="yg-menu-item-label">{item.label}</span>
      </>
    );
    return (
      <Fragment key={item.id}>
        {item.separatorBefore && index > 0 && <MenuSeparator className="yg-menu-separator" />}
        {item.checked !== undefined ? (
          <MenuCheckboxItem
            value={item.id}
            label={item.label}
            disabled={item.disabled}
            checked={item.checked}
            closeOnSelect
            data-tone={item.tone === "danger" ? "danger" : undefined}
            data-checked={item.checked ? "" : undefined}
            render={<SDKButton type="button" />}
            onCheckedChange={() => onSelect(item.id)}
          >
            {itemContent}
          </MenuCheckboxItem>
        ) : (
          <MenuItem
            value={item.id}
            label={item.label}
            disabled={item.disabled}
            data-tone={item.tone === "danger" ? "danger" : undefined}
            render={<SDKButton type="button" />}
            onSelect={() => onSelect(item.id)}
          >
            {itemContent}
          </MenuItem>
        )}
      </Fragment>
    );
  });
  return (
    <Menu loop>
      {triggerVariant === "more" ? (
        <MenuTrigger
          aria-label={label}
          render={
            <IconButton
              icon="more"
              label={label}
              emphasis={triggerEmphasis ?? "quiet"}
              size={triggerSize}
              className="yg-menu-more-trigger"
            />
          }
        />
      ) : (
        <MenuTrigger
          aria-label={label}
          render={<Button emphasis={triggerEmphasis ?? "soft"} size={triggerSize} />}
        >
          {triggerText}
          <Icon name="down" size={14} />
        </MenuTrigger>
      )}
      <MenuContent
        className="yg-popup-menu"
        data-selection-rail={hasLeadingRail ? "leading" : undefined}
        aria-label={label}
        align={resolvedAlign}
        sideOffset={6}
        collisionPadding={8}
        render={(contentProps, state) => (
          <div {...contentProps} aria-hidden={!state.open || undefined} inert={!state.open} />
        )}
      >
        {({ open }) => <InkArrival active={open}>{rows}</InkArrival>}
      </MenuContent>
    </Menu>
  );
}

function nextMenuIndex(key: string, index: number, length: number): number | undefined {
  return resolveRovingIndex(key, index, length, { orientation: "vertical" });
}

function useMenuRovingKeyDown({
  enabled,
  currentId,
  setActive,
  close,
  trigger,
}: {
  enabled: ActionMenuItem[];
  currentId: string | undefined;
  setActive: (id: string) => void;
  close: (restore?: boolean) => void;
  trigger: React.RefObject<HTMLButtonElement | null>;
}) {
  return (e: KeyboardEvent<HTMLElement>) => {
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
    const target = move === undefined ? undefined : enabled[move];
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
  align,
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | undefined>();
  const area = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useId();
  const enabled = items.filter((i) => !i.disabled);
  const current = enabled.find((i) => i.id === active) ?? enabled[0];
  const activeId = current?.id;
  const hasLeadingRail =
    selectionIndicator === "leading" ||
    (selectionIndicator !== "none" && items.some((item) => item.checked !== undefined));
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
    trigger,
  });
  useEffect(() => {
    if (!open) return;
    const selector =
      activeId !== undefined
        ? ':is([role="menuitem"], [role="menuitemcheckbox"])[tabindex="0"]'
        : '[role="menu"]';
    const node =
      area.current?.querySelector<HTMLElement>(selector) ??
      area.current?.querySelector<HTMLElement>('[role="menu"]');
    node?.focus();
  }, [open, activeId]);
  useEffect(() => {
    const container = area.current;
    if (!open || !container) return;
    const handleFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node) || !container.contains(next)) setOpen(false);
    };
    container.addEventListener("focusout", handleFocusOut);
    return () => container.removeEventListener("focusout", handleFocusOut);
  }, [open]);
  const options = items.map((item, index) => (
    <Fragment key={item.id}>
      {item.separatorBefore && index > 0 && <hr className="yg-menu-separator" />}
      <SDKButton
        type="button"
        role={item.checked !== undefined ? "menuitemcheckbox" : "menuitem"}
        aria-checked={item.checked !== undefined ? item.checked : undefined}
        aria-disabled={!!item.disabled}
        data-tone={item.tone === "danger" ? "danger" : undefined}
        data-checked={item.checked ? "" : undefined}
        tabIndex={activeId === item.id ? 0 : -1}
        onClick={() => {
          if (item.disabled) return;
          close(true);
          onSelect(item.id);
        }}
      >
        {hasLeadingRail ? (
          <>
            <span className="yg-menu-check-rail" aria-hidden="true">
              {item.checked && <Icon name="check" size={14} />}
            </span>
            <span className="yg-menu-item-label">{item.label}</span>
          </>
        ) : (
          item.label
        )}
      </SDKButton>
    </Fragment>
  ));
  return (
    <SDKPopover open={open} onOpenChange={setOpen} dismissible={false}>
      <div
        ref={area}
        className="yg-action-menu-expanding"
        data-open={open}
        data-align={align}
        data-selection-rail={hasLeadingRail ? "leading" : undefined}
      >
        <Button
          ref={trigger}
          emphasis={triggerEmphasis ?? "soft"}
          size={triggerSize}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menu : undefined}
          onClick={() => (open ? close() : show())}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              show(e.key === "ArrowUp");
            }
          }}
        >
          {triggerText}
          <span className="yg-action-menu-glyph" aria-hidden="true">
            <i />
            <i />
          </span>
        </Button>
        <PopoverContent
          inline
          keepMounted
          id={menu}
          role="menu"
          aria-label={label}
          tabIndex={-1}
          inert={!open}
          className="yg-action-menu-fold"
          render={(props) => (
            <div
              {...props}
              id={menu}
              role="menu"
              aria-label={label}
              tabIndex={-1}
              hidden={false}
              aria-hidden={!open || undefined}
              inert={!open}
            />
          )}
          onKeyDownCapture={handleMenuKeyDown}
        >
          <div className="yg-action-menu-options">
            <InkArrival active={open} className="yg-action-menu-rows">
              {options}
            </InkArrival>
          </div>
        </PopoverContent>
      </div>
    </SDKPopover>
  );
}

export { PopoverClose, PopoverDescription, PopoverTitle };

export interface PopoverProps {
  label: string;
  trigger?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  className?: string;
  children: ReactNode;
}

export function Popover({
  label,
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  className,
  children,
}: PopoverProps) {
  return (
    <SDKPopover open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)}>
      {trigger !== undefined ? (
        isValidElement(trigger) ? (
          <PopoverTrigger render={trigger} />
        ) : (
          <PopoverTrigger render={<Button emphasis="soft" />}>{trigger}</PopoverTrigger>
        )
      ) : (
        <PopoverTrigger render={<Button emphasis="soft" />}>{label}</PopoverTrigger>
      )}
      <PopoverContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cx("yg-popover", className)}
        aria-label={label}
        render={(props) => <div {...props} role="dialog" aria-label={label} />}
      >
        {({ open }) => <InkArrival active={open}>{children}</InkArrival>}
      </PopoverContent>
    </SDKPopover>
  );
}

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  description?: string;
  initialFocus?: () => HTMLElement | null;
  finalFocus?: () => HTMLElement | null;
}

function Modal({
  open,
  onOpenChange,
  title,
  description,
  initialFocus,
  finalFocus,
  children,
  sheet,
  side,
}: DialogProps & { sheet?: boolean; side?: "right" | "bottom" | "left" }) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ id: number; origin: number } | null>(null);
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

  return (
    <SDKDialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        initialFocus={initialFocus}
        finalFocus={finalFocus}
        keepMounted
        inline
        render={
          <dialog
            ref={ref}
            aria-labelledby={id}
            aria-describedby={description ? `${id}-desc` : undefined}
            aria-hidden={!open || undefined}
            inert={!open}
            data-side={sheet ? (side ?? "right") : undefined}
            className={cx("yg-dialog", sheet && (bottomSheet ? "yg-drawer" : "yg-sheet"))}
            onCancel={(e) => {
              e.preventDefault();
              onOpenChange(false);
            }}
          />
        }
      >
        {bottomSheet && (
          <div
            className="yg-drawer-grip"
            aria-hidden="true"
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { id: event.pointerId, origin: event.clientY };
              ref.current?.setAttribute("data-dragging", "");
            }}
            onPointerMove={(event) => {
              const start = drag.current;
              if (start?.id !== event.pointerId) return;
              ref.current?.style.setProperty(
                "--yg-drag-distance",
                `${Math.max(0, event.clientY - start.origin)}px`,
              );
            }}
            onPointerUp={(event) => {
              const start = drag.current;
              if (start?.id !== event.pointerId) return;
              const drawer = ref.current;
              if (!drawer) return;
              const rawThreshold = Number.parseFloat(
                getComputedStyle(drawer).getPropertyValue("--yg-drawer-dismiss-distance"),
              );
              const threshold =
                Number.isFinite(rawThreshold) && rawThreshold > 0 ? rawThreshold : 64;
              if (event.clientY - start.origin >= threshold) onOpenChange(false);
              event.currentTarget.releasePointerCapture(event.pointerId);
            }}
            onLostPointerCapture={() => {
              drag.current = null;
              ref.current?.removeAttribute("data-dragging");
              ref.current?.style.removeProperty("--yg-drag-distance");
            }}
          />
        )}
        <InkArrival active={open} className="yg-modal-header">
          <h2 id={id} className="yg-heading">
            {title}
          </h2>
          <IconButton
            icon="close"
            label={words["action.close"]}
            onClick={() => onOpenChange(false)}
          />
        </InkArrival>
        {description && (
          <p id={`${id}-desc`} className="yg-help">
            {description}
          </p>
        )}
        {children}
      </DialogContent>
    </SDKDialog>
  );
}

export function Dialog({
  presentation = "modal",
  side,
  ...props
}: DialogProps & {
  presentation?: "modal" | "sheet";
  side?: "right" | "bottom" | "left";
}) {
  return <Modal {...props} sheet={presentation === "sheet"} side={side} />;
}

export function Sheet({
  side = "right",
  ...props
}: DialogProps & { side?: "right" | "bottom" | "left" }) {
  return <Modal {...props} sheet side={side} />;
}

function isDescribedElement(
  node: ReactNode,
): node is ReactElement<{ "aria-describedby"?: string }> {
  if (!isValidElement(node) || typeof node.props !== "object" || node.props === null) return false;
  if (!("aria-describedby" in node.props)) return true;
  const value = node.props["aria-describedby"];
  return value === undefined || typeof value === "string";
}

export function Tooltip({
  label,
  delay = 0,
  children,
}: {
  label: string;
  delay?: number;
  children: (props: { "aria-describedby": string }) => ReactNode;
}) {
  const placeholderId = useId();
  const rawTrigger = children({ "aria-describedby": placeholderId });
  const triggerNode =
    isDescribedElement(rawTrigger) && rawTrigger.props["aria-describedby"] === placeholderId
      ? cloneElement(rawTrigger, { "aria-describedby": undefined })
      : rawTrigger;
  return (
    <SDKTooltip delay={delay} closeDelay={0} type="description">
      {isValidElement(triggerNode) ? (
        <TooltipTrigger render={triggerNode} />
      ) : (
        <TooltipTrigger render={<span />}>{triggerNode}</TooltipTrigger>
      )}
      <TooltipContent
        side="top"
        sideOffset={6}
        collisionPadding={8}
        className="yg-tip"
        aria-label={label}
      >
        {label}
      </TooltipContent>
    </SDKTooltip>
  );
}

export { TooltipArrow };
