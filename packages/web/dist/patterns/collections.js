"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Button } from "../controls/actions.js";
import { Checkbox, SearchField } from "../controls/forms.js";
import { cx, Heading, Stack } from "../foundation/foundation.js";
import { words } from "../foundation/words.js";
export function FilterBar({ label = "Search records", placeholder, query, onQueryChange, size = "regular", hiddenLabel = false, children, }) {
    return (_jsxs("search", { className: "yg-filter", "aria-label": label, children: [_jsx(SearchField, { label: label, placeholder: placeholder ?? (hiddenLabel ? label : undefined), hiddenLabel: hiddenLabel, size: size, value: query, onValueChange: onQueryChange }), children] }));
}
export function List({ label, divided = false, className, children, }) {
    return (_jsx("ul", { "aria-label": label, className: cx("yg-list", className), "data-divided": divided || undefined, children: children }));
}
function ListRowTrigger({ href, onActivate, current, className, children, }) {
    if (href) {
        return (_jsx("a", { className: className, href: href, "aria-current": current || undefined, children: children }));
    }
    return (_jsx("button", { type: "button", className: className, onClick: onActivate, "aria-current": current || undefined, children: children }));
}
function ListRowMain({ title, inlineMeta, description, leading, trailing, hasSiblingEnd, }) {
    return (_jsxs(_Fragment, { children: [leading && _jsx("span", { className: "yg-leading", children: leading }), _jsxs("span", { className: "yg-row-label", children: [_jsxs("span", { className: "yg-row-title-line", children: [_jsx("span", { className: "yg-row-title", children: title }), inlineMeta && _jsx("span", { className: "yg-row-inline-meta", children: inlineMeta })] }), description && _jsx("span", { className: "yg-help", children: description })] }), !hasSiblingEnd && trailing && _jsx("span", { className: "yg-trailing", children: trailing })] }));
}
function ListRowEnd({ value, trailing, actions, }) {
    return (_jsxs("span", { className: "yg-row-end", children: [value && _jsx("span", { className: "yg-row-value", children: value }), trailing && _jsx("span", { className: "yg-trailing", children: trailing }), actions && _jsx("span", { className: "yg-row-actions", children: actions })] }));
}
export function ListRow({ title, inlineMeta, description, leading, value, actions, trailing, separator = false, href, onActivate, current, className, }) {
    const hasSiblingEnd = Boolean(value || actions);
    const mainContents = (_jsx(ListRowMain, { title: title, inlineMeta: inlineMeta, description: description, leading: leading, trailing: trailing, hasSiblingEnd: hasSiblingEnd }));
    const endSlots = hasSiblingEnd ? (_jsx(ListRowEnd, { value: value, trailing: trailing, actions: actions })) : null;
    const interactive = Boolean(href || onActivate);
    let rowContent;
    if (interactive && hasSiblingEnd) {
        rowContent = (_jsxs("div", { className: "yg-row yg-row-split", "data-current": current || undefined, children: [_jsx(ListRowTrigger, { href: href, onActivate: onActivate, current: current, className: "yg-row-trigger", children: mainContents }), endSlots] }));
    }
    else if (interactive) {
        rowContent = (_jsx(ListRowTrigger, { href: href, onActivate: onActivate, current: current, className: "yg-row", children: mainContents }));
    }
    else {
        rowContent = (_jsxs("div", { className: "yg-row", "data-current": current || undefined, children: [mainContents, endSlots] }));
    }
    return (_jsx("li", { className: cx("yg-list-item", className), "data-separator": separator || undefined, children: rowContent }));
}
export function SelectionList({ label, options, selected, onValueChange, selectAllLabel, }) {
    const enabled = options.filter((o) => !o.disabled);
    const chosen = enabled.filter((o) => selected.includes(o.id));
    const all = enabled.length > 0 && chosen.length === enabled.length;
    const masterState = all
        ? true
        : chosen.length > 0
            ? "indeterminate"
            : false;
    return (_jsxs("fieldset", { className: "yg-fieldset yg-selection-list", children: [_jsx("legend", { className: "yg-label", children: label }), selectAllLabel && (_jsx("div", { className: "yg-selection-list-all", children: _jsx(Checkbox, { label: selectAllLabel, disabled: !enabled.length, checked: masterState, onCheckedChange: () => {
                        const keys = new Set(selected);
                        for (const option of enabled) {
                            if (all)
                                keys.delete(option.id);
                            else
                                keys.add(option.id);
                        }
                        onValueChange([...keys]);
                    } }) })), options.map((o) => (_jsx(Checkbox, { label: o.label, disabled: o.disabled, checked: selected.includes(o.id), onCheckedChange: (v) => onValueChange(v === true ? [...new Set([...selected, o.id])] : selected.filter((id) => id !== o.id)) }, o.id)))] }));
}
export function EmptyResult({ query, onClear, title, empty = words["state.empty"], description, children, action, className, }) {
    const resolvedAction = action ??
        (query && onClear ? (_jsx(Button, { emphasis: "soft", onClick: onClear, children: words["action.clear-search"] })) : undefined);
    const heading = query ? words["state.no-matches"] : (title ?? empty);
    const body = children ??
        description ??
        (query ? `No records match “${query}”.` : title ? undefined : "New records will appear here.");
    return (_jsxs(Stack, { className: cx("yg-result", className), gap: 8, children: [_jsx(Heading, { level: 3, children: heading }), body !== undefined && _jsx("div", { className: "yg-help", children: body }), resolvedAction && _jsx("div", { children: resolvedAction })] }));
}
