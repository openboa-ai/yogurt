"use client";
import {
  ActionMenu
} from "./chunk-Y74Y2JRE.js";
import {
  KineticGlyph
} from "./chunk-MZ5OPZB5.js";
import {
  Button,
  IconButton
} from "./chunk-EKDQ5OA4.js";
import {
  Icon,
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

// packages/web/src/patterns/motion-inputs.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function MentionPicker({
  label,
  people,
  value,
  onChange
}) {
  const mention = useMention({ people, value, onChange });
  return /* @__PURE__ */ jsxs2("div", { className: "yg-mention", children: [
    /* @__PURE__ */ jsx2("label", { className: "yg-label", htmlFor: mention.id, children: label }),
    /* @__PURE__ */ jsxs2("div", { className: "yg-mention-surface", children: [
      /* @__PURE__ */ jsx2(
        "textarea",
        {
          id: mention.id,
          ref: mention.input,
          value,
          rows: 2,
          placeholder: "Write a comment",
          "aria-describedby": `${mention.id}-hint`,
          ...mention.editorProps
        }
      ),
      /* @__PURE__ */ jsx2("span", { className: "yg-mention-hint", id: `${mention.id}-hint`, children: "Type @ to mention" }),
      /* @__PURE__ */ jsx2(MentionOptions, { mention })
    ] })
  ] });
}

// packages/web/src/patterns/composer.tsx
import { useId as useId2, useRef as useRef3, useState as useState2 } from "react";

// packages/web/src/patterns/prompt-shared.tsx
import {
  useCallback as useCallback2,
  useLayoutEffect as useLayoutEffect2,
  useRef as useRef2
} from "react";
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
function PromptEditor({
  value,
  presentation,
  rows = 1,
  inputRef,
  after,
  ...props
}) {
  const editor = useRef2(null);
  const measure = useRef2(null);
  const textarea = useRef2(null);
  const setTextarea = useCallback2(
    (node) => {
      textarea.current = node;
      if (typeof inputRef === "function") inputRef(node);
      else if (inputRef) inputRef.current = node;
    },
    [inputRef]
  );
  const resize = useCallback2(() => {
    const target = editor.current, source = measure.current, input = textarea.current;
    if (!target || !source || !input) return;
    const computed = getComputedStyle(input);
    const line = Number.parseFloat(computed.lineHeight) || 22;
    const padding = (Number.parseFloat(computed.paddingTop) || 0) + (Number.parseFloat(computed.paddingBottom) || 0);
    const minimum = line * rows + padding;
    const maximum = Math.max(minimum, presentation === "prompt" ? 88 : 176);
    target.style.setProperty(
      "--yg-prompt-editor-height",
      `${Math.max(minimum, Math.min(source.offsetHeight, maximum))}px`
    );
  }, [presentation, rows]);
  useLayoutEffect2(() => {
    void value;
    resize();
  }, [resize, value]);
  useLayoutEffect2(() => {
    const source = measure.current;
    if (!source) return;
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(resize);
      observer.observe(source);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [resize]);
  return /* @__PURE__ */ jsxs3(
    "div",
    {
      ref: editor,
      className: `yg-prompt-editor${presentation === "composer" ? " yg-composer-editor" : ""}`,
      children: [
        /* @__PURE__ */ jsxs3("span", { ref: measure, className: "yg-prompt-measure", "aria-hidden": "true", children: [
          value,
          "\u200B"
        ] }),
        /* @__PURE__ */ jsx3("textarea", { ...props, ref: setTextarea, rows, value }),
        after
      ]
    }
  );
}
function PromptAction({ presentation, busy, ready, onStop, renderComposer }) {
  const button = useRef2(null);
  const restoreFocus = useRef2(false);
  const stopping = busy && Boolean(onStop);
  const attachButton = useCallback2((node) => {
    if (!node) {
      const previous = button.current;
      restoreFocus.current = Boolean(previous && previous.ownerDocument.activeElement === previous);
      button.current = null;
      return;
    }
    button.current = node;
    const active = node.ownerDocument.activeElement;
    if (restoreFocus.current && (!active || active === node.ownerDocument.body || !active.isConnected)) {
      node.focus({ preventScroll: true });
    }
    restoreFocus.current = false;
  }, []);
  if (presentation === "composer") {
    return renderComposer?.(attachButton, stopping) ?? null;
  }
  return /* @__PURE__ */ jsxs3(
    "button",
    {
      ref: attachButton,
      className: "yg-prompt-action yg-shared-action",
      type: stopping ? "button" : "submit",
      "aria-label": stopping ? "Stop" : "Send",
      "data-busy": stopping || void 0,
      disabled: busy ? !onStop : !ready,
      onClick: stopping ? (event) => {
        event.preventDefault();
        onStop?.();
      } : void 0,
      children: [
        /* @__PURE__ */ jsx3("span", { className: "yg-prompt-arrow", "aria-hidden": "true", children: /* @__PURE__ */ jsx3(
          "svg",
          {
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2.4",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            "aria-hidden": "true",
            children: /* @__PURE__ */ jsx3("path", { d: "M12 19V5M6 11l6-6 6 6" })
          }
        ) }),
        /* @__PURE__ */ jsx3("span", { className: "yg-prompt-stop", "aria-hidden": "true" })
      ]
    }
  );
}

// packages/web/src/patterns/composer.tsx
import { Fragment as Fragment2, jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
function ComposerAttachment({
  name,
  detail,
  onRemove,
  progress
}) {
  return /* @__PURE__ */ jsxs4("div", { className: "yg-attachment", children: [
    /* @__PURE__ */ jsxs4("span", { className: "yg-file-name", children: [
      /* @__PURE__ */ jsx4("strong", { children: name }),
      detail && /* @__PURE__ */ jsx4("small", { children: detail })
    ] }),
    progress !== void 0 && /* @__PURE__ */ jsx4("progress", { "aria-label": `Upload ${name}`, value: progress, max: 100 }),
    " ",
    onRemove && /* @__PURE__ */ jsx4(IconButton, { icon: "close", label: `Remove ${name}`, onClick: onRemove })
  ] });
}
var RUN_STATE_LABEL = {
  running: "Run active",
  paused: "Run paused",
  waiting: "Waiting for guidance"
};
function ComposerRunControlBar({
  runState,
  draft,
  onSteer,
  onPause,
  onResume,
  onFork,
  onTakeover,
  onStop
}) {
  const glyphVariant = runState === "paused" ? "minus" : "asterisk";
  const glyphTone = runState === "waiting" ? "warning" : runState === "running" ? "brand" : "neutral";
  return /* @__PURE__ */ jsxs4("section", { className: "yg-run-control-bar", "aria-label": "Active run controls", children: [
    /* @__PURE__ */ jsxs4("span", { className: "yg-run-control-state", children: [
      /* @__PURE__ */ jsx4(KineticGlyph, { variant: glyphVariant, size: 11, tone: glyphTone }),
      /* @__PURE__ */ jsx4("span", { children: RUN_STATE_LABEL[runState] })
    ] }),
    /* @__PURE__ */ jsxs4("div", { className: "yg-run-control-actions", children: [
      onSteer && /* @__PURE__ */ jsx4(
        Button,
        {
          emphasis: "soft",
          size: "compact",
          disabled: !draft.trim(),
          onClick: () => onSteer(draft.trim()),
          children: "Steer"
        }
      ),
      runState === "paused" && onResume && /* @__PURE__ */ jsx4(Button, { emphasis: "quiet", size: "compact", onClick: onResume, children: "Resume" }),
      runState === "running" && onPause && /* @__PURE__ */ jsx4(Button, { emphasis: "quiet", size: "compact", onClick: onPause, children: "Pause" }),
      onFork && /* @__PURE__ */ jsx4(Button, { emphasis: "quiet", size: "compact", onClick: onFork, children: "Fork" }),
      onTakeover && /* @__PURE__ */ jsx4(Button, { emphasis: "quiet", size: "compact", onClick: onTakeover, children: "Takeover" }),
      onStop && /* @__PURE__ */ jsx4(Button, { emphasis: "quiet", tone: "danger", size: "compact", onClick: onStop, children: "Abort" })
    ] })
  ] });
}
function Composer({
  value,
  onValueChange,
  onSend,
  attachments = [],
  onRemoveAttachment,
  onAddAttachment,
  tools = [],
  onTool,
  pending = false,
  onStop,
  runState = "idle",
  onSteer,
  onPause,
  onResume,
  onFork,
  onTakeover,
  label = "Message",
  placeholder,
  toolLabel = "Tools",
  sendTone = "neutral",
  error,
  companion,
  header,
  contextChips,
  shortcutHint,
  mentionPeople
}) {
  const id = useId2();
  const mention = useMention({
    people: mentionPeople,
    value,
    onChange: onValueChange,
    collapsedOnly: true
  });
  const composingRef = useRef3(false);
  const [composing, setComposing] = useState2(false);
  const text = value.trim();
  const ready = !pending && !composing && (text.length > 0 || attachments.length > 0) && attachments.every((item) => item.progress == null || item.progress >= 100);
  const hasHeader = Boolean(header);
  return /* @__PURE__ */ jsxs4(
    "form",
    {
      className: "yg-composer yg-prompt-shared",
      "aria-label": `${label} composer`,
      "aria-busy": pending || void 0,
      onSubmit: (event) => {
        event.preventDefault();
        if (ready && !composingRef.current)
          onSend({ text, attachmentIds: attachments.map((item) => item.id) });
      },
      children: [
        hasHeader && /* @__PURE__ */ jsx4("div", { className: "yg-composer-header", children: header }),
        runState !== "idle" && /* @__PURE__ */ jsx4(
          ComposerRunControlBar,
          {
            runState,
            draft: value,
            onSteer,
            onPause,
            onResume,
            onFork,
            onTakeover,
            onStop
          }
        ),
        attachments.length > 0 && /* @__PURE__ */ jsx4("ul", { className: "yg-composer-sources", "aria-label": "Attachments", children: attachments.map((item) => /* @__PURE__ */ jsx4("li", { children: /* @__PURE__ */ jsx4(
          ComposerAttachment,
          {
            name: item.name,
            detail: item.detail,
            progress: item.progress,
            onRemove: onRemoveAttachment && (() => onRemoveAttachment(item.id))
          }
        ) }, item.id)) }),
        /* @__PURE__ */ jsx4(
          PromptEditor,
          {
            presentation: "composer",
            id,
            "aria-label": label,
            "aria-describedby": error ? `${id}-error` : void 0,
            placeholder: placeholder ?? label,
            rows: 1,
            value,
            ...mentionPeople === void 0 ? {
              onChange: (event) => onValueChange(event.currentTarget.value)
            } : mention.editorProps,
            onCompositionStart: (event) => {
              composingRef.current = true;
              setComposing(true);
              mention.editorProps.onCompositionStart?.(event);
            },
            onCompositionEnd: (event) => {
              composingRef.current = false;
              setComposing(false);
              mention.editorProps.onCompositionEnd?.(event);
            },
            onKeyDown: (event) => {
              if (mentionPeople !== void 0) mention.editorProps.onKeyDown?.(event);
              if (!event.defaultPrevented && event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing && !composingRef.current && ready) {
                event.preventDefault();
                onSend({ text, attachmentIds: attachments.map((item) => item.id) });
              }
            },
            inputRef: mentionPeople === void 0 ? void 0 : mention.input,
            after: mentionPeople === void 0 ? void 0 : /* @__PURE__ */ jsx4(MentionOptions, { mention })
          }
        ),
        error && /* @__PURE__ */ jsx4("span", { className: "yg-error", id: `${id}-error`, role: "alert", children: error }),
        /* @__PURE__ */ jsxs4("div", { className: "yg-composer-footer", children: [
          /* @__PURE__ */ jsxs4("div", { className: "yg-composer-tools", children: [
            onAddAttachment && /* @__PURE__ */ jsx4(
              IconButton,
              {
                icon: "plus",
                label: "Attach",
                emphasis: "soft",
                size: "compact",
                onClick: onAddAttachment,
                disabled: pending
              }
            ),
            !pending && onTool && tools.length > 0 && /* @__PURE__ */ jsx4(
              ActionMenu,
              {
                label: toolLabel,
                triggerSize: "compact",
                items: [...tools],
                onSelect: onTool
              }
            ),
            contextChips?.map((chip) => /* @__PURE__ */ jsxs4(
              "span",
              {
                className: "yg-composer-chip",
                "data-tone": chip.stale ? "warning" : chip.tone ?? "neutral",
                children: [
                  chip.onInspect ? /* @__PURE__ */ jsxs4("button", { type: "button", className: "yg-composer-chip-trigger", onClick: chip.onInspect, children: [
                    /* @__PURE__ */ jsx4("span", { children: chip.label }),
                    chip.tokens !== void 0 && /* @__PURE__ */ jsx4("span", { className: "yg-meta", children: `${Math.round(chip.tokens / 100) / 10}k` })
                  ] }) : /* @__PURE__ */ jsxs4(Fragment2, { children: [
                    /* @__PURE__ */ jsx4("span", { children: chip.label }),
                    chip.tokens !== void 0 && /* @__PURE__ */ jsx4("span", { className: "yg-meta", children: `${Math.round(chip.tokens / 100) / 10}k` })
                  ] }),
                  chip.onRemove && /* @__PURE__ */ jsx4(
                    "button",
                    {
                      type: "button",
                      className: "yg-composer-chip-remove",
                      "aria-label": `Remove ${chip.label}`,
                      onClick: chip.onRemove,
                      children: /* @__PURE__ */ jsx4(Icon, { name: "close", size: 14 })
                    }
                  )
                ]
              },
              chip.id
            ))
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "yg-composer-tools", children: [
            companion,
            shortcutHint && /* @__PURE__ */ jsx4("span", { className: "yg-composer-hint", "aria-hidden": "true", children: shortcutHint }),
            /* @__PURE__ */ jsx4(
              PromptAction,
              {
                presentation: "composer",
                busy: pending,
                ready,
                onStop,
                renderComposer: (button, stopping) => stopping ? /* @__PURE__ */ jsx4(
                  Button,
                  {
                    ref: button,
                    className: "yg-shared-action",
                    emphasis: "soft",
                    size: "compact",
                    onClick: onStop,
                    children: "Stop"
                  },
                  "stop"
                ) : /* @__PURE__ */ jsx4(
                  Button,
                  {
                    ref: button,
                    className: "yg-shared-action yg-composer-send",
                    "data-icon-only": "",
                    "aria-label": "Send",
                    tone: sendTone,
                    size: "compact",
                    type: "submit",
                    disabled: !ready,
                    pending,
                    children: /* @__PURE__ */ jsx4(Icon, { name: "send" })
                  },
                  "send"
                )
              }
            )
          ] })
        ] })
      ]
    }
  );
}
function VoiceControl({
  state,
  duration,
  preview,
  onStart,
  onStop,
  onSend,
  onDiscard
}) {
  const labels = {
    idle: "Ready to record",
    recording: "Recording",
    review: "Review voice note",
    unavailable: "Voice unavailable"
  };
  return /* @__PURE__ */ jsxs4("section", { className: "yg-voice", "aria-label": "Voice note", "data-state": state, children: [
    /* @__PURE__ */ jsx4("span", { className: "yg-voice-state", role: "status", children: labels[state] }),
    duration && /* @__PURE__ */ jsxs4("span", { className: "yg-meta", children: [
      /* @__PURE__ */ jsx4("span", { className: "yg-sr-only", children: "Duration " }),
      duration
    ] }),
    state === "review" && preview,
    state === "idle" && onStart && /* @__PURE__ */ jsx4(Button, { emphasis: "soft", onClick: onStart, children: "Record" }),
    state === "recording" && onStop && /* @__PURE__ */ jsx4(Button, { emphasis: "soft", onClick: onStop, children: "Stop recording" }),
    state === "review" && onSend && /* @__PURE__ */ jsx4(Button, { onClick: onSend, children: "Send voice note" }),
    state !== "idle" && state !== "unavailable" && onDiscard && /* @__PURE__ */ jsx4(Button, { emphasis: "quiet", onClick: onDiscard, children: "Discard voice note" })
  ] });
}

export {
  MentionPicker,
  Composer,
  VoiceControl
};
