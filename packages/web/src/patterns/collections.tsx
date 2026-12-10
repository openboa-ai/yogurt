"use client";
import type { ReactNode } from "react";
import { Button } from "../controls/actions.js";
import { Checkbox, SearchField } from "../controls/forms.js";
import { type ControlSize, cx, Heading, type Option, Stack } from "../foundation/foundation.js";
import { words } from "../foundation/words.js";

export function FilterBar({
  label = "Search records",
  placeholder,
  query,
  onQueryChange,
  size = "regular",
  hiddenLabel = false,
  children,
}: {
  label?: string;
  placeholder?: string;
  query: string;
  onQueryChange: (s: string) => void;
  size?: ControlSize;
  hiddenLabel?: boolean;
  children?: ReactNode;
}) {
  return (
    <search className="yg-filter" aria-label={label}>
      <SearchField
        label={label}
        placeholder={placeholder ?? (hiddenLabel ? label : undefined)}
        hiddenLabel={hiddenLabel}
        size={size}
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
  className,
  children,
}: {
  label: string;
  divided?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <ul aria-label={label} className={cx("yg-list", className)} data-divided={divided || undefined}>
      {children}
    </ul>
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
    <button
      type="button"
      className={className}
      onClick={onActivate}
      aria-current={current || undefined}
    >
      {children}
    </button>
  );
}

function ListRowMain({
  title,
  inlineMeta,
  description,
  leading,
  trailing,
  hasSiblingEnd,
}: {
  title: string;
  inlineMeta?: ReactNode;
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
          <span className="yg-row-title">{title}</span>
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
      {value && <span className="yg-row-value">{value}</span>}
      {trailing && <span className="yg-trailing">{trailing}</span>}
      {actions && <span className="yg-row-actions">{actions}</span>}
    </span>
  );
}

export function ListRow({
  title,
  inlineMeta,
  description,
  leading,
  value,
  actions,
  trailing,
  separator = false,
  href,
  onActivate,
  current,
  className,
}: {
  title: string;
  inlineMeta?: ReactNode;
  description?: string;
  leading?: ReactNode;
  value?: ReactNode;
  actions?: ReactNode;
  trailing?: ReactNode;
  separator?: boolean;
  href?: string;
  onActivate?: () => void;
  current?: boolean;
  className?: string;
}) {
  const hasSiblingEnd = Boolean(value || actions);
  const mainContents = (
    <ListRowMain
      title={title}
      inlineMeta={inlineMeta}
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
      <div className="yg-row yg-row-split" data-current={current || undefined}>
        <ListRowTrigger
          href={href}
          onActivate={onActivate}
          current={current}
          className="yg-row-trigger"
        >
          {mainContents}
        </ListRowTrigger>
        {endSlots}
      </div>
    );
  } else if (interactive) {
    rowContent = (
      <ListRowTrigger href={href} onActivate={onActivate} current={current} className="yg-row">
        {mainContents}
      </ListRowTrigger>
    );
  } else {
    rowContent = (
      <div className="yg-row" data-current={current || undefined}>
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
    <Stack className={cx("yg-result", className)} gap={8}>
      <Heading level={3}>{heading}</Heading>
      {body !== undefined && <div className="yg-help">{body}</div>}
      {resolvedAction && <div>{resolvedAction}</div>}
    </Stack>
  );
}
