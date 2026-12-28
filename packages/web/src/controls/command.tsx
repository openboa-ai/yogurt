"use client";
import { Button as SDKButton } from "@ui-sdk/react/button";
import {
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  Command as SDKCommand,
} from "@ui-sdk/react/command";
import { Menu, MenuContent, MenuContextTrigger, MenuItem } from "@ui-sdk/react/menu";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cssVars, Icon, type IconName, type Option } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import { Button } from "./actions.js";
import { Dialog } from "./layers.js";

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
