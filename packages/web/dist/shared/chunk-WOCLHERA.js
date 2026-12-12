"use client";
import {
  cssVars
} from "./chunk-XS6O3APU.js";

// packages/web/src/patterns/mention-controller.tsx
import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function shouldIgnoreMentionKey(open, collapsedOnly, event) {
  if (!open || event.defaultPrevented || event.nativeEvent.isComposing) return true;
  return collapsedOnly && (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey);
}
function handleMentionKey(event, options, index, onDismiss, onMove, onSelect) {
  if (event.key === "Escape") {
    event.preventDefault();
    onDismiss();
    return;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : options.length - 1;
    const nextOption = options[(index + step) % options.length];
    if (nextOption) onMove(nextOption.id);
    return;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    const selectedOption = options[index];
    if (selectedOption) onSelect(selectedOption);
  }
}
function useMention({
  people,
  value,
  onChange,
  collapsedOnly = false
}) {
  const id = useId();
  const input = useRef(null);
  const followingSelection = useRef(null);
  const marker = useRef(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [focused, setFocused] = useState(false);
  const [composing, setComposing] = useState(false);
  const [dismissed, setDismissed] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const enabled = people !== void 0;
  const previouslyEnabled = useRef(enabled);
  useLayoutEffect(() => {
    if (enabled && !previouslyEnabled.current) {
      const node = input.current;
      setFocused(Boolean(node && node.ownerDocument.activeElement === node));
      if (node) setSelection({ start: node.selectionStart, end: node.selectionEnd });
    } else if (!enabled && previouslyEnabled.current) {
      followingSelection.current = null;
      setFocused(false);
      setDismissed(null);
      setActiveId(null);
    }
    previouslyEnabled.current = enabled;
  }, [enabled]);
  const caret = Math.min(selection.start, value.length);
  const before = value.slice(0, caret);
  const match = /(?:^|\s)@([^\s@]*)$/.exec(before);
  const query = match?.[1];
  const start = query !== void 0 ? caret - query.length - 1 : -1;
  const end = start < 0 ? caret : caret + (value.slice(caret).match(/^[^\s@]*/)?.[0].length ?? 0);
  const tokenKey = `${start}:${caret}:${value}`;
  const options = query !== void 0 ? (people ?? []).filter(
    (person) => person.label.toLocaleLowerCase().includes(query.toLocaleLowerCase())
  ) : [];
  const open = !!people && focused && !composing && (!collapsedOnly || selection.start === selection.end) && query !== void 0 && dismissed !== tokenKey && options.length > 0;
  const found = options.findIndex((option) => option.id === activeId);
  const index = Math.max(found, 0);
  useLayoutEffect(() => {
    const pill = marker.current;
    const list = pill?.parentElement;
    if (!pill || !list || !open || options.length === 0) return;
    const rows = list.querySelectorAll('[role="option"]');
    const row = rows[index] ?? list.querySelector('[aria-selected="true"]');
    if (!row) return;
    const y = row.offsetTop, last = y + row.offsetHeight;
    if (y < list.scrollTop) list.scrollTop = y;
    else if (last > list.scrollTop + list.clientHeight && list.clientHeight > 0)
      list.scrollTop = last - list.clientHeight;
    pill.style.setProperty("--yg-mention-top", `${y}px`);
    pill.style.setProperty("--yg-mention-height", `${row.offsetHeight}px`);
  }, [index, open, options.length]);
  const moveCaret = useCallback((next) => {
    input.current?.focus({ preventScroll: true });
    input.current?.setSelectionRange(next, next);
    setSelection({ start: next, end: next });
  }, []);
  useLayoutEffect(() => {
    const pending = followingSelection.current;
    if (!pending) return;
    if (pending.value !== value) {
      if (pending.origin !== value) followingSelection.current = null;
      return;
    }
    followingSelection.current = null;
    if (input.current?.ownerDocument.activeElement === input.current) moveCaret(pending.caret);
  }, [value, moveCaret]);
  function select(person) {
    if (!open || start < 0 || !options.some((option) => option.id === person.id)) return;
    const replacement = `@${person.label}`;
    const suffix = value.slice(end);
    const space = suffix && /^\s/.test(suffix) ? "" : " ";
    const nextCaret = start + replacement.length + space.length;
    const next = value.slice(0, start) + replacement + space + suffix;
    setDismissed(tokenKey);
    setActiveId(null);
    if (next === value) moveCaret(nextCaret);
    else {
      followingSelection.current = {
        value: next,
        origin: value,
        caret: nextCaret,
        selectionStart: input.current?.selectionStart ?? caret,
        selectionEnd: input.current?.selectionEnd ?? caret
      };
      onChange(next);
    }
  }
  const editorProps = {
    "aria-autocomplete": "list",
    "aria-controls": open ? `${id}-list` : void 0,
    "aria-activedescendant": open ? `${id}-option-${index}` : void 0,
    onFocus: (event) => {
      setFocused(true);
      setSelection({
        start: event.currentTarget.selectionStart,
        end: event.currentTarget.selectionEnd
      });
    },
    onBlur: () => {
      followingSelection.current = null;
      setFocused(false);
    },
    onSelect: (event) => {
      const pending = followingSelection.current;
      if (pending && (event.currentTarget.selectionStart !== pending.selectionStart || event.currentTarget.selectionEnd !== pending.selectionEnd))
        followingSelection.current = null;
      setSelection({
        start: event.currentTarget.selectionStart,
        end: event.currentTarget.selectionEnd
      });
      setActiveId(null);
    },
    onCompositionStart: () => {
      followingSelection.current = null;
      setComposing(true);
    },
    onCompositionEnd: (event) => {
      setComposing(false);
      setSelection({
        start: event.currentTarget.selectionStart,
        end: event.currentTarget.selectionEnd
      });
    },
    onChange: (event) => {
      followingSelection.current = null;
      setSelection({
        start: event.currentTarget.selectionStart,
        end: event.currentTarget.selectionEnd
      });
      setActiveId(null);
      setDismissed(null);
      onChange(event.currentTarget.value);
    },
    onKeyDown: (event) => {
      if (shouldIgnoreMentionKey(open, collapsedOnly, event)) return;
      handleMentionKey(event, options, index, () => setDismissed(tokenKey), setActiveId, select);
    }
  };
  return { id, input, editorProps, open, options, index, marker, setActiveId, select };
}
function MentionOptions({ mention }) {
  const { id, open, options, index, marker, setActiveId, select } = mention;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { role: "status", "aria-live": "polite", className: "yg-sr-only", children: open ? `${options.length} ${options.length === 1 ? "suggestion" : "suggestions"} available` : "" }),
    /* @__PURE__ */ jsx(
      "div",
      {
        className: "yg-mention-layer",
        "data-open": open,
        style: cssVars({ "--yg-mention-count": options.length }),
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            id: `${id}-list`,
            className: "yg-mention-list",
            role: "listbox",
            "aria-label": "People",
            "aria-hidden": !open || void 0,
            inert: !open,
            children: [
              /* @__PURE__ */ jsx("span", { ref: marker, className: "yg-mention-marker", "aria-hidden": "true" }),
              options.map((person, i) => /* @__PURE__ */ jsxs(
                "button",
                {
                  id: `${id}-option-${i}`,
                  role: "option",
                  "aria-selected": i === index,
                  type: "button",
                  tabIndex: -1,
                  style: cssVars({ "--yg-mention-index": i }),
                  onPointerMove: (event) => {
                    if (event.pointerType === "mouse") setActiveId(person.id);
                  },
                  onMouseDown: (event) => event.preventDefault(),
                  onClick: () => select(person),
                  children: [
                    /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: Array.from(person.label)[0]?.toLocaleUpperCase() }),
                    /* @__PURE__ */ jsx("b", { children: person.label })
                  ]
                },
                person.id
              ))
            ]
          }
        )
      }
    )
  ] });
}

export {
  useMention,
  MentionOptions
};
