"use client";
import type { ReactNode } from "react";
import { Button } from "../controls/actions.js";
import { Checkbox } from "../controls/choice-controls.js";
import { SearchField } from "../controls/forms.js";
import { PressTarget } from "../controls/press-target.js";
import { cssVars, cx, Heading, type Option, Stack } from "../foundation/foundation.js";
import { ChangedInk } from "../foundation/ink-arrival.js";
import { words } from "../foundation/words.js";

export { type RoutineRecord, RoutineRow } from "./operations.js";
export {
  type ResourceKind,
  ResourceRow,
  resourceLabels,
  ThreadRow,
  type WorkspaceResource,
  type WorkspaceThread,
} from "./project-workspace.js";

export function FilterBar({
  label = "Search records",
  placeholder,
  query,
  onQueryChange,
  hiddenLabel = false,
  children,
}: {
  label?: string;
  placeholder?: string;
  query: string;
  onQueryChange: (s: string) => void;
  hiddenLabel?: boolean;
  children?: ReactNode;
}) {
  return (
    <search className="yg-filter" aria-label={label}>
      <SearchField
        label={label}
        placeholder={placeholder ?? (hiddenLabel ? label : undefined)}
        hiddenLabel={hiddenLabel}
        value={query}
        onValueChange={onQueryChange}
      />
      {children}
    </search>
  );
}

export function List({
  label,
  divided = false,
  layout = "stack",
  minWidth = 128,
  className,
  children,
}: {
  label: string;
  divided?: boolean;
  layout?: "stack" | "grid";
  minWidth?: number;
  className?: string;
  children: ReactNode;
}) {
  if (layout === "grid") {
    return (
      <ul
        aria-label={label}
        className={cx("yg-grid-list", className)}
        style={cssVars({ "--yg-cell": `${Math.max(1, minWidth)}px` })}
      >
        {children}
      </ul>
    );
  }
  return (
    <ul aria-label={label} className={cx("yg-list", className)} data-divided={divided || undefined}>
      {children}
    </ul>
  );
}

export function GridList({
  label,
  items,
  minWidth = 128,
}: {
  label: string;
  items: { id: string; content: ReactNode }[];
  minWidth?: number;
}) {
  return (
    <List label={label} layout="grid" minWidth={minWidth}>
      {items.map((item) => (
        <li key={item.id}>{item.content}</li>
      ))}
    </List>
  );
}

export function ListHeader({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <header className="yg-section-line">
      <div>
        <Heading level={3}>
          <ChangedInk>{title}</ChangedInk>
        </Heading>
        {detail && <span className="yg-help">{detail}</span>}
      </div>
      {action}
    </header>
  );
}

function ListRowTrigger({
  href,
  onActivate,
  current,
  className,
  children,
}: {
  href?: string;
  onActivate?: () => void;
  current?: boolean;
  className: string;
  children: ReactNode;
}) {
  if (href) {
    return (
      <a className={className} href={href} aria-current={current || undefined}>
        {children}
      </a>
    );
  }
  return (
    <PressTarget
      type="button"
      className={className}
      onClick={onActivate}
      aria-current={current || undefined}
    >
      {children}
    </PressTarget>
  );
}

function ListRowMain({
  title,
  inlineMeta,
  unread,
  description,
  leading,
  trailing,
  hasSiblingEnd,
}: {
  title: string;
  inlineMeta?: ReactNode;
  unread?: boolean;
  description?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  hasSiblingEnd: boolean;
}) {
  return (
    <>
      {leading && <span className="yg-leading">{leading}</span>}
      <span className="yg-row-label">
        <span className="yg-row-title-line">
          <span className="yg-row-title">
            <ChangedInk>{title}</ChangedInk>
          </span>
          {unread && <span className="yg-signal-dot" role="img" aria-label="Unread" />}
          {inlineMeta && <span className="yg-row-inline-meta">{inlineMeta}</span>}
        </span>
        {description && <span className="yg-help">{description}</span>}
      </span>
      {!hasSiblingEnd && trailing && <span className="yg-trailing">{trailing}</span>}
    </>
  );
}

function ListRowEnd({
  value,
  trailing,
  actions,
}: {
  value?: ReactNode;
  trailing?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <span className="yg-row-end">
      {value != null && (
        <span className="yg-row-value">
          <ChangedInk>{value}</ChangedInk>
        </span>
      )}
      {trailing && <span className="yg-trailing">{trailing}</span>}
      {actions && <span className="yg-row-actions">{actions}</span>}
    </span>
  );
}

export function ListRow({
  title,
  inlineMeta,
  unread = false,
  description,
  leading,
  value,
  actions,
  trailing,
  separator = false,
  href,
  onActivate,
  current,
  selected,
  className,
}: {
  title: string;
  inlineMeta?: ReactNode;
  unread?: boolean;
  description?: string;
  leading?: ReactNode;
  value?: ReactNode;
  actions?: ReactNode;
  trailing?: ReactNode;
  separator?: boolean;
  href?: string;
  onActivate?: () => void;
  current?: boolean;
  selected?: boolean;
  className?: string;
}) {
  const isCurrent = current ?? selected;
  const hasSiblingEnd = value != null || Boolean(actions);
  const mainContents = (
    <ListRowMain
      title={title}
      inlineMeta={inlineMeta}
      unread={unread}
      description={description}
      leading={leading}
      trailing={trailing}
      hasSiblingEnd={hasSiblingEnd}
    />
  );
  const endSlots = hasSiblingEnd ? (
    <ListRowEnd value={value} trailing={trailing} actions={actions} />
  ) : null;
  const interactive = Boolean(href || onActivate);

  let rowContent: ReactNode;
  if (interactive && hasSiblingEnd) {
    rowContent = (
      <div className="yg-row yg-row-split" data-current={isCurrent || undefined}>
        <ListRowTrigger
          href={href}
          onActivate={onActivate}
          current={isCurrent}
          className="yg-row-trigger"
        >
          {mainContents}
        </ListRowTrigger>
        {endSlots}
      </div>
    );
  } else if (interactive) {
    rowContent = (
      <ListRowTrigger href={href} onActivate={onActivate} current={isCurrent} className="yg-row">
        {mainContents}
      </ListRowTrigger>
    );
  } else {
    rowContent = (
      <div className="yg-row" data-current={isCurrent || undefined}>
        {mainContents}
        {endSlots}
      </div>
    );
  }

  return (
    <li className={cx("yg-list-item", className)} data-separator={separator || undefined}>
      {rowContent}
    </li>
  );
}

export function SelectionList({
  label,
  options,
  selected,
  onValueChange,
  selectAllLabel,
}: {
  label: string;
  options: Option[];
  selected: string[];
  onValueChange: (ids: string[]) => void;
  selectAllLabel?: string;
}) {
  const enabled = options.filter((o) => !o.disabled);
  const chosen = enabled.filter((o) => selected.includes(o.id));
  const all = enabled.length > 0 && chosen.length === enabled.length;
  const masterState: boolean | "indeterminate" = all
    ? true
    : chosen.length > 0
      ? "indeterminate"
      : false;
  return (
    <fieldset className="yg-fieldset yg-selection-list">
      <legend className="yg-label">{label}</legend>
      {selectAllLabel && (
        <div className="yg-selection-list-all">
          <Checkbox
            label={selectAllLabel}
            disabled={!enabled.length}
            checked={masterState}
            onCheckedChange={() => {
              const keys = new Set(selected);
              for (const option of enabled) {
                if (all) keys.delete(option.id);
                else keys.add(option.id);
              }
              onValueChange([...keys]);
            }}
          />
        </div>
      )}
      {options.map((o) => (
        <Checkbox
          key={o.id}
          label={o.label}
          disabled={o.disabled}
          checked={selected.includes(o.id)}
          onCheckedChange={(v) =>
            onValueChange(
              v === true ? [...new Set([...selected, o.id])] : selected.filter((id) => id !== o.id),
            )
          }
        />
      ))}
    </fieldset>
  );
}

export function EmptyResult({
  query,
  onClear,
  title,
  empty = words["state.empty"],
  description,
  children,
  action,
  className,
}: {
  query?: string;
  onClear?: () => void;
  title?: string;
  empty?: string;
  description?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const resolvedAction =
    action ??
    (query && onClear ? (
      <Button emphasis="soft" onClick={onClear}>
        {words["action.clear-search"]}
      </Button>
    ) : undefined);
  const heading = query ? words["state.no-matches"] : (title ?? empty);
  const body =
    children ??
    description ??
    (query ? `No records match “${query}”.` : title ? undefined : "New records will appear here.");

  return (
    <Stack className={cx("yg-result", className)}>
      <Heading level={3}>{heading}</Heading>
      {body !== undefined && <div className="yg-help">{body}</div>}
      {resolvedAction && <div>{resolvedAction}</div>}
    </Stack>
  );
}
