"use client";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Button as SDKButton } from "@ui-sdk/react/button";
import {
  Accordion as SDKAccordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion";
import {
  Calendar as SDKCalendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  type ISOMonth,
} from "@ui-sdk/react/calendar";
import {
  Command as SDKCommand,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@ui-sdk/react/command";
import { Menu, MenuContent, MenuContextTrigger, MenuItem } from "@ui-sdk/react/menu";
import {
  Tree as SDKTree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
} from "@ui-sdk/react/tree";
import { cx, Icon, type IconName, type Option } from "../foundation/foundation.js";
import { Button, IconButton } from "./actions.js";
import { Dialog } from "./layers.js";
import { Link, type Destination } from "./navigation.js";

export function Accordion({
  label,
  items,
  multiple = false,
}: {
  label: string;
  items: {
    id: string;
    title: string;
    content: ReactNode;
    disabled?: boolean;
  }[];
  multiple?: boolean;
}) {
  const [openItems, setOpenItems] = useState<string[]>([]);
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
            (id) => !openItems.includes(id) && !items.some((item) => item.id === id && !item.disabled),
          )
        ) {
          details.cancel();
          return;
        }
        setOpenItems(next);
      }}
      onKeyDownCapture={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const current = (event.target as HTMLElement).closest<HTMLButtonElement>(
          "button[data-yg-accordion-id]",
        );
        if (current?.closest(".yg-accordion") !== event.currentTarget) return;
        const enabled = items.filter((item) => !item.disabled);
        const index = enabled.findIndex((item) => item.id === current?.dataset.ygAccordionId);
        if (index < 0) return;
        const next = ({
          ArrowDown: (index + 1) % enabled.length,
          ArrowUp: (index + enabled.length - 1) % enabled.length,
          Home: 0,
          End: enabled.length - 1,
        } as Record<string, number | undefined>)[event.key];
        if (next === undefined) return;
        event.preventDefault();
        [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-yg-accordion-id]")]
          .find((button) => button.dataset.ygAccordionId === enabled[next].id)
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
              <Icon name="down" size={14} />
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
            <div className="yg-accordion-inner">{item.content}</div>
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
      <MenuContextTrigger className="yg-context-target" tabIndex={0} aria-label={label}>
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
          ? ({
              "--yg-command-index": marker < 0 ? shown.findIndex((item) => !item.disabled) : marker,
            } as CSSProperties)
          : undefined
      }
    >
      <div className="yg-command-search">
        <Icon name="search" size={14} />
        <CommandInput
          ref={input}
          autoFocus={!inline}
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
        {items.map((item) => (
          <CommandItem
            key={item.id}
            value={item.id}
            label={item.label}
            disabled={item.disabled}
            shortcut={inline && open && item.shortcut ? `alt+${item.shortcut}` : undefined}
            aria-describedby={!inline && item.hint ? panelId + "-" + item.id : undefined}
          >
            {({ highlighted }) => (
              <>
                {!inline && item.icon && <Icon name={item.icon} size={14} />}
                <span className="yg-command-copy">
                  <span>{item.label}</span>
                  {!inline && item.hint && (
                    <span className="yg-help" id={panelId + "-" + item.id}>
                      {item.hint}
                    </span>
                  )}
                </span>
                {inline && item.shortcut ? (
                  <kbd aria-hidden="true" title={`Alt + ${item.shortcut}`}>
                    {item.shortcut}
                  </kbd>
                ) : (
                  highlighted && <kbd aria-hidden="true">↵</kbd>
                )}
              </>
            )}
          </CommandItem>
        ))}
      </CommandList>
      <CommandEmpty className="yg-help">No matching commands</CommandEmpty>
    </SDKCommand>
  );

  if (inline) {
    return (
      <div
        className="yg-inline-command"
        data-open={open}
        onKeyDown={(event) => {
          if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            if (open) setOpen(false);
            else start();
          }
        }}
      >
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
      <Button emphasis="soft" onClick={start}>
        {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title={title}>
        {panel}
      </Dialog>
    </>
  );
}

type NavbarProps = { className?: string; action?: ReactNode } & (
  | { variant?: "back"; label: string; onBack: () => void }
  | {
      variant: "sections";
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
  const toggle = useRef<HTMLButtonElement>(null);
  const sectionsOpen = props.variant === "sections" && props.expanded;
  useLayoutEffect(() => {
    if (sectionsOpen && document.activeElement === toggle.current) {
      document.getElementById(navigationId)?.querySelector<HTMLElement>("a")?.focus();
    }
  }, [navigationId, sectionsOpen]);
  const className = cx("yg-navbar", props.className);
  if (props.variant === "sections") {
    return (
      <header
        className={className}
        data-variant="sections"
        onKeyDown={(event) => {
          if (event.key === "Escape" && props.expanded) {
            props.onExpandedChange(false);
            toggle.current?.focus();
          }
        }}
      >
        <div className="yg-navbar-identity">{props.identity}</div>
        <nav
          id={navigationId}
          aria-label={props.label}
          className="yg-nav-list"
          data-orientation="horizontal"
          data-expanded={props.expanded}
        >
          {props.destinations.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              aria-current={item.id === props.current ? (props.currentKind ?? "page") : undefined}
            >
              {item.label}
            </Link>
          ))}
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
      value={selected}
      defaultMonth={((selected ?? minDate)?.slice(0, 7) as ISOMonth | undefined)}
      min={minDate}
      max={maxDate}
      showOutsideDays={false}
      onValueChange={(next) => {
        if (typeof next === "string" && next) onValueChange(next);
      }}
    >
      <div className="yg-calendar-header">
        <CalendarPrevious className="yg-button yg-icon-button yg-calendar-nav" data-emphasis="quiet" data-control-size="compact" aria-label="Previous month">
          <Icon name="back" size={14} />
        </CalendarPrevious>
        <CalendarHeading className="yg-calendar-heading" />
        <CalendarNext className="yg-button yg-icon-button yg-calendar-nav" data-emphasis="quiet" data-control-size="compact" aria-label="Next month">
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

function renderTreeNodes(nodes: readonly TreeNode[]): ReactNode {
  return nodes.map((node) => {
    const hasChildren = Boolean(node.children && node.children.length > 0);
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
        {hasChildren && node.children && (
          <TreeGroup className="yg-tree-group">{renderTreeNodes(node.children)}</TreeGroup>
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
