"use client";
import {
  words
} from "./chunk-5GJUJT3P.js";
import {
  Checkbox
} from "./chunk-NNS7UE56.js";
import {
  SearchField
} from "./chunk-535HX55S.js";
import {
  Button
} from "./chunk-SSX5QLDC.js";
import {
  Heading,
  Icon,
  Stack,
  Text,
  cssVars,
  cx
} from "./chunk-4SVEAWXY.js";

// packages/web/src/patterns/project-workspace.tsx
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var resourceLabels = {
  file: "File",
  page: "Page",
  image: "Image",
  media: "Media",
  link: "Link",
  app: "Connected app",
  output: "Saved output"
};
var resourceIcons = {
  file: "file",
  page: "ledger",
  image: "eye",
  media: "play",
  link: "link",
  app: "layers",
  output: "check-circle"
};
function RowBody({
  label,
  describedBy,
  selected,
  onOpen,
  children
}) {
  if (!onOpen) return /* @__PURE__ */ jsx("div", { className: "yg-workspace-row-body", children });
  return /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      className: "yg-workspace-row-body",
      "aria-label": label,
      "aria-describedby": describedBy,
      "aria-current": selected || void 0,
      onClick: onOpen,
      children
    }
  );
}
function ResourceRow({
  resource,
  selected = false,
  onOpen,
  onPinChange
}) {
  const kind = resourceLabels[resource.kind];
  const detailId = useId();
  return /* @__PURE__ */ jsxs("li", { className: "yg-workspace-row yg-resource-row", "data-selected": selected, children: [
    /* @__PURE__ */ jsxs(
      RowBody,
      {
        label: `Open ${resource.title}, ${kind}`,
        describedBy: resource.detail ? detailId : void 0,
        selected,
        onOpen: onOpen && (() => onOpen(resource.id)),
        children: [
          /* @__PURE__ */ jsx("span", { className: "yg-resource-kind", children: /* @__PURE__ */ jsx(Icon, { name: resourceIcons[resource.kind] }) }),
          /* @__PURE__ */ jsxs("span", { className: "yg-workspace-row-copy", children: [
            /* @__PURE__ */ jsx("span", { className: "yg-workspace-row-title", children: resource.title }),
            /* @__PURE__ */ jsxs(Text, { variant: "help", children: [
              kind,
              resource.detail && /* @__PURE__ */ jsxs("span", { id: detailId, children: [
                " \xB7 ",
                resource.detail
              ] })
            ] })
          ] })
        ]
      }
    ),
    onPinChange && /* @__PURE__ */ jsxs(
      Button,
      {
        size: "compact",
        emphasis: "quiet",
        "aria-label": `Pin ${resource.title}`,
        "aria-pressed": Boolean(resource.pinned),
        onClick: () => onPinChange(resource.id, !resource.pinned),
        children: [
          resource.pinned && /* @__PURE__ */ jsx(Icon, { name: "check" }),
          "Pin"
        ]
      }
    )
  ] });
}
function ThreadRow({
  thread,
  selected = false,
  onOpen
}) {
  const detailId = useId();
  const timeId = useId();
  const describedBy = [thread.preview && detailId, thread.updatedAt && timeId].filter(Boolean).join(" ");
  return /* @__PURE__ */ jsx("li", { className: "yg-workspace-row yg-thread-row", "data-selected": selected, children: /* @__PURE__ */ jsxs(
    RowBody,
    {
      label: `Open ${thread.title}${thread.unread ? ", unread" : ""}`,
      describedBy: describedBy || void 0,
      selected,
      onOpen: onOpen && (() => onOpen(thread.id)),
      children: [
        /* @__PURE__ */ jsxs("span", { className: "yg-workspace-row-copy", children: [
          /* @__PURE__ */ jsxs("span", { className: "yg-row-title-line", children: [
            /* @__PURE__ */ jsx("span", { className: "yg-workspace-row-title", children: thread.title }),
            thread.unread && /* @__PURE__ */ jsx("span", { className: "yg-signal-dot", role: "img", "aria-label": "Unread" })
          ] }),
          thread.preview && /* @__PURE__ */ jsx(Text, { id: detailId, variant: "help", children: thread.preview })
        ] }),
        thread.updatedAt && /* @__PURE__ */ jsx("span", { className: "yg-thread-meta", children: /* @__PURE__ */ jsx("time", { id: timeId, dateTime: thread.updatedAt.dateTime, children: thread.updatedAt.label }) })
      ]
    }
  ) });
}

// packages/web/src/patterns/collections.tsx
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function FilterBar({
  label = "Search records",
  placeholder,
  query,
  onQueryChange,
  size = "regular",
  hiddenLabel = false,
  children
}) {
  return /* @__PURE__ */ jsxs2("search", { className: "yg-filter", "aria-label": label, children: [
    /* @__PURE__ */ jsx2(
      SearchField,
      {
        label,
        placeholder: placeholder ?? (hiddenLabel ? label : void 0),
        hiddenLabel,
        size,
        value: query,
        onValueChange: onQueryChange
      }
    ),
    children
  ] });
}
function List({
  label,
  divided = false,
  layout = "stack",
  minWidth = 128,
  className,
  children
}) {
  if (layout === "grid") {
    return /* @__PURE__ */ jsx2(
      "ul",
      {
        "aria-label": label,
        className: cx("yg-grid-list", className),
        style: cssVars({ "--yg-cell": `${Math.max(1, minWidth)}px` }),
        children
      }
    );
  }
  return /* @__PURE__ */ jsx2("ul", { "aria-label": label, className: cx("yg-list", className), "data-divided": divided || void 0, children });
}
function GridList({
  label,
  items,
  minWidth = 128
}) {
  return /* @__PURE__ */ jsx2(List, { label, layout: "grid", minWidth, children: items.map((item) => /* @__PURE__ */ jsx2("li", { children: item.content }, item.id)) });
}
function ListHeader({
  title,
  detail,
  action
}) {
  return /* @__PURE__ */ jsxs2("header", { className: "yg-section-line", children: [
    /* @__PURE__ */ jsxs2("div", { children: [
      /* @__PURE__ */ jsx2(Heading, { level: 3, children: title }),
      detail && /* @__PURE__ */ jsx2("span", { className: "yg-help", children: detail })
    ] }),
    action
  ] });
}
function ListRowTrigger({
  href,
  onActivate,
  current,
  className,
  children
}) {
  if (href) {
    return /* @__PURE__ */ jsx2("a", { className, href, "aria-current": current || void 0, children });
  }
  return /* @__PURE__ */ jsx2(
    "button",
    {
      type: "button",
      className,
      onClick: onActivate,
      "aria-current": current || void 0,
      children
    }
  );
}
function ListRowMain({
  title,
  inlineMeta,
  unread,
  description,
  leading,
  trailing,
  hasSiblingEnd
}) {
  return /* @__PURE__ */ jsxs2(Fragment, { children: [
    leading && /* @__PURE__ */ jsx2("span", { className: "yg-leading", children: leading }),
    /* @__PURE__ */ jsxs2("span", { className: "yg-row-label", children: [
      /* @__PURE__ */ jsxs2("span", { className: "yg-row-title-line", children: [
        /* @__PURE__ */ jsx2("span", { className: "yg-row-title", children: title }),
        unread && /* @__PURE__ */ jsx2("span", { className: "yg-signal-dot", role: "img", "aria-label": "Unread" }),
        inlineMeta && /* @__PURE__ */ jsx2("span", { className: "yg-row-inline-meta", children: inlineMeta })
      ] }),
      description && /* @__PURE__ */ jsx2("span", { className: "yg-help", children: description })
    ] }),
    !hasSiblingEnd && trailing && /* @__PURE__ */ jsx2("span", { className: "yg-trailing", children: trailing })
  ] });
}
function ListRowEnd({
  value,
  trailing,
  actions
}) {
  return /* @__PURE__ */ jsxs2("span", { className: "yg-row-end", children: [
    value != null && /* @__PURE__ */ jsx2("span", { className: "yg-row-value", children: value }),
    trailing && /* @__PURE__ */ jsx2("span", { className: "yg-trailing", children: trailing }),
    actions && /* @__PURE__ */ jsx2("span", { className: "yg-row-actions", children: actions })
  ] });
}
function ListRow({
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
  className
}) {
  const isCurrent = current ?? selected;
  const hasSiblingEnd = value != null || Boolean(actions);
  const mainContents = /* @__PURE__ */ jsx2(
    ListRowMain,
    {
      title,
      inlineMeta,
      unread,
      description,
      leading,
      trailing,
      hasSiblingEnd
    }
  );
  const endSlots = hasSiblingEnd ? /* @__PURE__ */ jsx2(ListRowEnd, { value, trailing, actions }) : null;
  const interactive = Boolean(href || onActivate);
  let rowContent;
  if (interactive && hasSiblingEnd) {
    rowContent = /* @__PURE__ */ jsxs2("div", { className: "yg-row yg-row-split", "data-current": isCurrent || void 0, children: [
      /* @__PURE__ */ jsx2(
        ListRowTrigger,
        {
          href,
          onActivate,
          current: isCurrent,
          className: "yg-row-trigger",
          children: mainContents
        }
      ),
      endSlots
    ] });
  } else if (interactive) {
    rowContent = /* @__PURE__ */ jsx2(ListRowTrigger, { href, onActivate, current: isCurrent, className: "yg-row", children: mainContents });
  } else {
    rowContent = /* @__PURE__ */ jsxs2("div", { className: "yg-row", "data-current": isCurrent || void 0, children: [
      mainContents,
      endSlots
    ] });
  }
  return /* @__PURE__ */ jsx2("li", { className: cx("yg-list-item", className), "data-separator": separator || void 0, children: rowContent });
}
function SelectionList({
  label,
  options,
  selected,
  onValueChange,
  selectAllLabel
}) {
  const enabled = options.filter((o) => !o.disabled);
  const chosen = enabled.filter((o) => selected.includes(o.id));
  const all = enabled.length > 0 && chosen.length === enabled.length;
  const masterState = all ? true : chosen.length > 0 ? "indeterminate" : false;
  return /* @__PURE__ */ jsxs2("fieldset", { className: "yg-fieldset yg-selection-list", children: [
    /* @__PURE__ */ jsx2("legend", { className: "yg-label", children: label }),
    selectAllLabel && /* @__PURE__ */ jsx2("div", { className: "yg-selection-list-all", children: /* @__PURE__ */ jsx2(
      Checkbox,
      {
        label: selectAllLabel,
        disabled: !enabled.length,
        checked: masterState,
        onCheckedChange: () => {
          const keys = new Set(selected);
          for (const option of enabled) {
            if (all) keys.delete(option.id);
            else keys.add(option.id);
          }
          onValueChange([...keys]);
        }
      }
    ) }),
    options.map((o) => /* @__PURE__ */ jsx2(
      Checkbox,
      {
        label: o.label,
        disabled: o.disabled,
        checked: selected.includes(o.id),
        onCheckedChange: (v) => onValueChange(
          v === true ? [.../* @__PURE__ */ new Set([...selected, o.id])] : selected.filter((id) => id !== o.id)
        )
      },
      o.id
    ))
  ] });
}
function EmptyResult({
  query,
  onClear,
  title,
  empty = words["state.empty"],
  description,
  children,
  action,
  className
}) {
  const resolvedAction = action ?? (query && onClear ? /* @__PURE__ */ jsx2(Button, { emphasis: "soft", onClick: onClear, children: words["action.clear-search"] }) : void 0);
  const heading = query ? words["state.no-matches"] : title ?? empty;
  const body = children ?? description ?? (query ? `No records match \u201C${query}\u201D.` : title ? void 0 : "New records will appear here.");
  return /* @__PURE__ */ jsxs2(Stack, { className: cx("yg-result", className), gap: 8, children: [
    /* @__PURE__ */ jsx2(Heading, { level: 3, children: heading }),
    body !== void 0 && /* @__PURE__ */ jsx2("div", { className: "yg-help", children: body }),
    resolvedAction && /* @__PURE__ */ jsx2("div", { children: resolvedAction })
  ] });
}

export {
  resourceLabels,
  ResourceRow,
  ThreadRow,
  FilterBar,
  List,
  GridList,
  ListHeader,
  ListRow,
  SelectionList,
  EmptyResult
};
