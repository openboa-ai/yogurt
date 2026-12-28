"use client";
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Accordion as SDKAccordion,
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
  Calendar as SDKCalendar,
} from "@ui-sdk/react/calendar";
import {
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  Command as SDKCommand,
} from "@ui-sdk/react/command";
import { Menu, MenuContent, MenuContextTrigger, MenuItem } from "@ui-sdk/react/menu";
import {
  Tree as SDKTree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
} from "@ui-sdk/react/tree";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cssVars, cx, Icon, type IconName, type Option } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import { resolveRovingIndex } from "../foundation/roving.js";
import { Button, IconButton } from "./actions.js";
import { KineticGlyph } from "./kinetic-glyph.js";
import { Dialog, Disclosure, DisclosureRow } from "./layers.js";

export { Disclosure, DisclosureRow };

import { type Destination, Link } from "./navigation.js";

function nextVerticalIndex(key: string, index: number, length: number): number | undefined {
  return resolveRovingIndex(key, index, length, { orientation: "vertical" });
}

export type AccordionItemDef = {
  id: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
};

export type AccordionProps =
  | {
      label: string;
      items: AccordionItemDef[];
      multiple?: boolean;
      children?: undefined;
    }
  | {
      label: string;
      children: ReactNode;
      initiallyOpen?: boolean;
      open?: boolean;
      onOpenChange?: (open: boolean) => void;
      className?: string;
      items?: undefined;
      multiple?: undefined;
    };

export function Accordion(props: AccordionProps) {
  const [openItems, setOpenItems] = useState<string[]>([]);
  if (!props.items) {
    return (
      <Disclosure
        label={props.label}
        initiallyOpen={props.initiallyOpen}
        open={props.open}
        onOpenChange={props.onOpenChange}
        className={props.className}
      >
        {props.children}
      </Disclosure>
    );
  }
  const { label, items, multiple = false } = props;
  return (
    <SDKAccordion
      multiple={multiple}
      collapsible
      className="yg-accordion"
      aria-label={label}
      value={openItems}
      onValueChange={(next, details) => {
        if (
          next.some(
            (id) =>
              !openItems.includes(id) && !items.some((item) => item.id === id && !item.disabled),
          )
        ) {
          details.cancel();
          return;
        }
        setOpenItems(next);
      }}
      onKeyDownCapture={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (!(event.target instanceof HTMLElement)) return;
        const current = event.target.closest<HTMLButtonElement>("button[data-yg-accordion-id]");
        if (current?.closest(".yg-accordion") !== event.currentTarget) return;
        const enabled = items.filter((item) => !item.disabled);
        const index = enabled.findIndex((item) => item.id === current.dataset.ygAccordionId);
        if (index < 0) return;
        const next = nextVerticalIndex(event.key, index, enabled.length);
        const target = next === undefined ? undefined : enabled[next];
        if (!target) return;
        event.preventDefault();
        [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-yg-accordion-id]")]
          .find((button) => button.dataset.ygAccordionId === target.id)
          ?.focus();
      }}
    >
      {items.map((item) => (
        <AccordionItem key={item.id} value={item.id} disabled={item.disabled}>
          <AccordionHeader>
            <AccordionTrigger
              data-yg-accordion-id={item.id}
              render={(props, state) => (
                <button
                  {...props}
                  disabled={state.disabled}
                  data-state={state.open ? "open" : "closed"}
                />
              )}
            >
              {item.title}
              <KineticGlyph variant="plus" />
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel
            className="yg-accordion-content"
            render={(props, state) => (
              <div
                {...props}
                data-state={state.open ? "open" : "closed"}
                aria-hidden={!state.open || undefined}
                inert={!state.open || undefined}
              />
            )}
          >
            {({ open }) => (
              <InkArrival active={open} className="yg-accordion-inner">
                {item.content}
              </InkArrival>
            )}
          </AccordionPanel>
        </AccordionItem>
      ))}
    </SDKAccordion>
  );
}

type CommandProps = {
  label: string;
  title?: string;
  items: (Option & { hint?: string; icon?: IconName; shortcut?: string })[];
  onSelect: (id: string) => void;
};

export function ContextMenu({
  label,
  items,
  onSelect,
  children,
}: CommandProps & { children: ReactNode }) {
  return (
    <Menu loop>
      <MenuContextTrigger
        className="yg-context-target"
        tabIndex={0}
        aria-label={label}
        aria-haspopup="menu"
        aria-keyshortcuts="Shift+F10"
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || event.defaultPrevented || event.repeat)
            return;
          if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
          // Route keyboard invocation through the SDK's existing anchored context menu.
          event.preventDefault();
          event.currentTarget.dispatchEvent(
            new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
          );
        }}
      >
        {children}
      </MenuContextTrigger>
      <MenuContent
        className="yg-popup-menu"
        aria-label={label}
        collisionPadding={8}
        render={(props, state) => (
          <div {...props} aria-hidden={!state.open || undefined} inert={!state.open} />
        )}
      >
        {({ open }) => (
          <InkArrival active={open}>
            {items.map((item) => (
              <MenuItem
                key={item.id}
                value={item.id}
                label={item.label}
                disabled={item.disabled}
                render={<SDKButton type="button" />}
                onSelect={() => onSelect(item.id)}
              >
                {item.label}
              </MenuItem>
            ))}
          </InkArrival>
        )}
      </MenuContent>
    </Menu>
  );
}

export function Command({
  label,
  title = label,
  items,
  onSelect,
  presentation = "dialog",
  triggerText = label,
}: CommandProps & { presentation?: "dialog" | "inline"; triggerText?: string }) {
  const inline = presentation === "inline";
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const previousOpen = useRef(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const panelId = useId();
  const shown = inline
    ? items.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()))
    : [];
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
    const handleKeyDown = (event: KeyboardEvent) => {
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

  const panel = (inline || open) && (
    <SDKCommand
      query={query}
      onQueryChange={setQuery}
      onValueChange={inline ? setHighlighted : undefined}
      filter="contains"
      loop
      onAction={(id) => {
        if (!open) return;
        setOpen(false);
        onSelect(id);
      }}
      style={
        inline
          ? cssVars({
              "--yg-command-index": marker < 0 ? shown.findIndex((item) => !item.disabled) : marker,
            })
          : undefined
      }
    >
      <div className="yg-command-search">
        <Icon name="search" size={14} />
        <CommandInput
          ref={input}
          aria-label="Find a command"
          placeholder={inline ? "Type a command" : "Find a command"}
          onKeyDown={(event) => {
            if (!event.nativeEvent.isComposing && inline && event.key === "Escape") {
              event.stopPropagation();
              setOpen(false);
            }
          }}
        />
      </div>
      <CommandList className="yg-command-list" aria-label="Commands">
        {inline && shown.some((item) => !item.disabled) && (
          <span className="yg-inline-command-marker" aria-hidden="true" />
        )}
        <InkArrival active={open}>
          {items.map((item) => (
            <CommandItem
              key={item.id}
              value={item.id}
              label={item.label}
              disabled={item.disabled}
              shortcut={inline && open && item.shortcut ? `alt+${item.shortcut}` : undefined}
              aria-describedby={!inline && item.hint ? `${panelId}-${item.id}` : undefined}
            >
              {({ highlighted }) => (
                <>
                  {!inline && item.icon && <Icon name={item.icon} size={14} />}
                  <span className="yg-command-copy">
                    <span>{item.label}</span>
                    {!inline && item.hint && (
                      <span className="yg-help" id={`${panelId}-${item.id}`}>
                        {item.hint}
                      </span>
                    )}
                  </span>
                  {inline && item.shortcut ? (
                    <span aria-hidden="true">
                      <kbd title={`Alt + ${item.shortcut}`}>{item.shortcut}</kbd>
                    </span>
                  ) : (
                    highlighted && (
                      <span aria-hidden="true">
                        <kbd>↵</kbd>
                      </span>
                    )
                  )}
                </>
              )}
            </CommandItem>
          ))}
        </InkArrival>
      </CommandList>
      <CommandEmpty className="yg-help">No matching commands</CommandEmpty>
    </SDKCommand>
  );

  if (inline) {
    return (
      <div ref={container} className="yg-inline-command" data-open={open}>
        <button
          ref={trigger}
          className="yg-inline-command-trigger"
          type="button"
          onClick={start}
          inert={open}
          aria-label={label}
          aria-expanded={open}
          aria-controls={panelId}
          aria-keyshortcuts="Meta+K Control+K"
        >
          <Icon name="search" size={14} />
          <span>{triggerText}</span>
          <kbd>⌘K</kbd>
        </button>
        <div
          className="yg-inline-command-panel"
          id={panelId}
          inert={!open}
          aria-hidden={!open || undefined}
          data-agent-hidden={!open || undefined}
        >
          {panel}
        </div>
      </div>
    );
  }

  return (
    <>
      <Button ref={trigger} emphasis="soft" aria-haspopup="dialog" onClick={start}>
        {label}
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        initialFocus={() => input.current}
        finalFocus={() => trigger.current}
      >
        {panel}
      </Dialog>
    </>
  );
}

type NavbarProps = { className?: string; action?: ReactNode } & (
  | { variant?: "back"; label: string; onBack: () => void }
  | {
      variant: "sections";
      placement?: "page" | "panel";
      label: string;
      identity: ReactNode;
      destinations: Destination[];
      current: string;
      currentKind?: "page" | "location";
      expanded: boolean;
      onExpandedChange: (expanded: boolean) => void;
    }
);

export function Navbar(props: NavbarProps) {
  const navigationId = useId();
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const sectionsOpen = props.variant === "sections" && props.expanded;
  const onExpandedChange = props.variant === "sections" ? props.onExpandedChange : undefined;
  useLayoutEffect(() => {
    if (sectionsOpen && document.activeElement === toggle.current) {
      document.getElementById(navigationId)?.querySelector<HTMLElement>("a")?.focus();
    }
  }, [navigationId, sectionsOpen]);
  useEffect(() => {
    const node = header.current;
    if (!sectionsOpen || !node || !onExpandedChange) return;
    const handleKeyDown = (event: KeyboardEvent) => {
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
    return (
      <header
        ref={header}
        className={className}
        data-variant="sections"
        data-placement={props.placement}
      >
        <div className="yg-navbar-identity">{props.identity}</div>
        <nav
          id={navigationId}
          aria-label={props.label}
          className="yg-nav-list"
          data-orientation="horizontal"
          data-expanded={props.expanded}
        >
          <InkArrival active={sectionsOpen} skipInitial className="yg-navbar-links">
            {props.destinations.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                aria-current={item.id === props.current ? (props.currentKind ?? "page") : undefined}
              >
                {item.label}
              </Link>
            ))}
          </InkArrival>
        </nav>
        <div className="yg-navbar-actions">
          <IconButton
            ref={toggle}
            className="yg-navbar-toggle"
            icon={props.expanded ? "close" : "menu"}
            label={props.expanded ? "Close menu" : "Open menu"}
            aria-controls={navigationId}
            aria-expanded={props.expanded}
            onClick={() => props.onExpandedChange(!props.expanded)}
          />
          {props.action}
        </div>
      </header>
    );
  }
  return (
    <header className={className}>
      <IconButton icon="back" label="Go back" onClick={props.onBack} />
      <strong>{props.label}</strong>
      {props.action}
    </header>
  );
}

type DateValue = {
  label: string;
  value?: string;
  onValueChange: (date: string) => void;
  min?: string;
  max?: string;
  className?: string;
};

function validIsoDate(value?: string): string | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [y, m, d] = value.split("-").map(Number);
  if (y === undefined || m === undefined || d === undefined) return undefined;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return undefined;
  }
  return value;
}

export function Calendar({ label, value, min, max, onValueChange, className }: DateValue) {
  const selected = validIsoDate(value) ?? null;
  const minDate = validIsoDate(min);
  const maxDate = validIsoDate(max);

  return (
    <SDKCalendar
      aria-label={label}
      className={cx("yg-calendar", className)}
      onFocusCapture={({ currentTarget, target }) => {
        if (currentTarget.scrollWidth > currentTarget.clientWidth) {
          target.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }}
      value={selected}
      defaultMonth={(selected ?? minDate)?.slice(0, 7)}
      min={minDate}
      max={maxDate}
      showOutsideDays={false}
      onValueChange={(next) => {
        if (typeof next === "string" && next) onValueChange(next);
      }}
    >
      <div className="yg-calendar-header">
        <CalendarPrevious
          className="yg-button yg-icon-button yg-calendar-nav"
          data-emphasis="quiet"
          aria-label="Previous month"
        >
          <Icon name="back" size={14} />
        </CalendarPrevious>
        <CalendarHeading className="yg-calendar-heading" />
        <CalendarNext
          className="yg-button yg-icon-button yg-calendar-nav"
          data-emphasis="quiet"
          aria-label="Next month"
        >
          <Icon name="next" size={14} />
        </CalendarNext>
      </div>
      <CalendarGrid className="yg-calendar-grid">
        <CalendarWeekdays className="yg-calendar-weekdays">
          {(index) => <CalendarWeekday index={index} className="yg-calendar-weekday" />}
        </CalendarWeekdays>
        <CalendarWeeks className="yg-calendar-weeks">
          {(cell) => <CalendarDay value={cell.date} className="yg-calendar-day" />}
        </CalendarWeeks>
      </CalendarGrid>
    </SDKCalendar>
  );
}

export interface TreeNode {
  id: string;
  label: string;
  icon?: IconName;
  badge?: ReactNode;
  disabled?: boolean;
  children?: readonly TreeNode[];
}

const MAX_TREE_DEPTH = 32;

function renderTreeNodes(
  nodes: readonly TreeNode[],
  depth = 0,
  ancestors: ReadonlySet<string> = new Set(),
): ReactNode {
  if (depth >= MAX_TREE_DEPTH) return null;
  return nodes.map((node) => {
    if (ancestors.has(node.id)) return null;
    const childNodes =
      depth + 1 < MAX_TREE_DEPTH && node.children && node.children.length > 0
        ? node.children.filter((child) => child.id !== node.id && !ancestors.has(child.id))
        : [];
    const hasChildren = childNodes.length > 0;
    const nextAncestors = hasChildren ? new Set([...ancestors, node.id]) : ancestors;
    return (
      <TreeItem key={node.id} value={node.id} disabled={node.disabled} className="yg-tree-item">
        <TreeItemLabel className="yg-tree-row">
          {hasChildren ? (
            <TreeItemIndicator className="yg-tree-chevron">
              <Icon name="next" size={14} />
            </TreeItemIndicator>
          ) : (
            <span className="yg-tree-spacer" aria-hidden="true" />
          )}
          <Icon
            name={node.icon ?? (hasChildren ? "folder" : "file")}
            size={14}
            className="yg-tree-icon"
          />
          <span className="yg-tree-label">{node.label}</span>
          {node.badge && <span className="yg-tree-badge">{node.badge}</span>}
        </TreeItemLabel>
        {hasChildren && (
          <TreeGroup className="yg-tree-group">
            {renderTreeNodes(childNodes, depth + 1, nextAncestors)}
          </TreeGroup>
        )}
      </TreeItem>
    );
  });
}

export function Tree({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  expanded,
  defaultExpanded,
  onExpandedChange,
  className,
}: {
  label: string;
  items: readonly TreeNode[];
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (id: string | null) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  className?: string;
}) {
  return (
    <SDKTree
      aria-label={label}
      className={cx("yg-tree", className)}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (onValueChange) {
          onValueChange(Array.isArray(next) ? (next[0] ?? null) : (next ?? null));
        }
      }}
      expanded={expanded}
      defaultExpanded={defaultExpanded}
      onExpandedChange={(next) => onExpandedChange?.(next)}
    >
      {renderTreeNodes(items)}
    </SDKTree>
  );
}
