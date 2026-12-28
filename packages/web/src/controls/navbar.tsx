"use client";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef } from "react";
import { cx } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import { IconButton } from "./actions.js";
import { type Destination, Link } from "./navigation.js";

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
