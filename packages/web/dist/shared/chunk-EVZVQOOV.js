"use client";
import {
  ActionMenu
} from "./chunk-PJDDYD27.js";
import {
  MentionOptions,
  useMention
} from "./chunk-BYV2KVZZ.js";
import {
  Button,
  IconButton
} from "./chunk-H6Z4L3OE.js";
import {
  Icon
} from "./chunk-A6E3XWHR.js";

// packages/web/src/patterns/composer.tsx
import { useId, useRef as useRef2, useState } from "react";

// packages/web/src/patterns/prompt-shared.tsx
import {
  useCallback,
  useLayoutEffect,
  useRef
} from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function PromptEditor({
  value,
  presentation,
  rows = 1,
  inputRef,
  after,
  ...props
}) {
  const editor = useRef(null);
  const measure = useRef(null);
  const textarea = useRef(null);
  const setTextarea = useCallback(
    (node) => {
      textarea.current = node;
      if (typeof inputRef === "function") inputRef(node);
      else if (inputRef) inputRef.current = node;
    },
    [inputRef]
  );
  const resize = useCallback(() => {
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
  useLayoutEffect(() => {
    void value;
    resize();
  }, [resize, value]);
  useLayoutEffect(() => {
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
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: editor,
      className: `yg-prompt-editor${presentation === "composer" ? " yg-composer-editor" : ""}`,
      children: [
        /* @__PURE__ */ jsxs("span", { ref: measure, className: "yg-prompt-measure", "aria-hidden": "true", children: [
          value,
          "\u200B"
        ] }),
        /* @__PURE__ */ jsx("textarea", { ...props, ref: setTextarea, rows, value }),
        after
      ]
    }
  );
}
function PromptAction({ presentation, busy, ready, onStop, renderComposer }) {
  const button = useRef(null);
  const restoreFocus = useRef(false);
  const stopping = busy && Boolean(onStop);
  const attachButton = useCallback((node) => {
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
  return /* @__PURE__ */ jsxs(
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
        /* @__PURE__ */ jsx("span", { className: "yg-prompt-arrow", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
          "svg",
          {
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2.4",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            "aria-hidden": "true",
            children: /* @__PURE__ */ jsx("path", { d: "M12 19V5M6 11l6-6 6 6" })
          }
        ) }),
        /* @__PURE__ */ jsx("span", { className: "yg-prompt-stop", "aria-hidden": "true" })
      ]
    }
  );
}

// packages/web/src/patterns/composer.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function ComposerAttachment({
  name,
  detail,
  onRemove,
  progress
}) {
  return /* @__PURE__ */ jsxs2("div", { className: "yg-attachment", children: [
    /* @__PURE__ */ jsxs2("span", { className: "yg-file-name", children: [
      /* @__PURE__ */ jsx2("strong", { children: name }),
      detail && /* @__PURE__ */ jsx2("small", { children: detail })
    ] }),
    progress !== void 0 && /* @__PURE__ */ jsx2("progress", { "aria-label": `Upload ${name}`, value: progress, max: 100 }),
    " ",
    onRemove && /* @__PURE__ */ jsx2(IconButton, { icon: "close", label: `Remove ${name}`, onClick: onRemove })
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
  const id = useId();
  const mention = useMention({
    people: mentionPeople,
    value,
    onChange: onValueChange,
    collapsedOnly: true
  });
  const composingRef = useRef2(false);
  const [composing, setComposing] = useState(false);
  const text = value.trim();
  const ready = !pending && !composing && (text.length > 0 || attachments.length > 0) && attachments.every((item) => item.progress == null || item.progress >= 100);
  const hasHeader = Boolean(header);
  return /* @__PURE__ */ jsxs2(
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
        hasHeader && /* @__PURE__ */ jsx2("div", { className: "yg-composer-header", children: header }),
        attachments.length > 0 && /* @__PURE__ */ jsx2("ul", { className: "yg-composer-sources", "aria-label": "Attachments", children: attachments.map((item) => /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(
          ComposerAttachment,
          {
            name: item.name,
            detail: item.detail,
            progress: item.progress,
            onRemove: onRemoveAttachment && (() => onRemoveAttachment(item.id))
          }
        ) }, item.id)) }),
        /* @__PURE__ */ jsx2(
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
            after: mentionPeople === void 0 ? void 0 : /* @__PURE__ */ jsx2(MentionOptions, { mention })
          }
        ),
        error && /* @__PURE__ */ jsx2("span", { className: "yg-error", id: `${id}-error`, role: "alert", children: error }),
        /* @__PURE__ */ jsxs2("div", { className: "yg-composer-footer", children: [
          /* @__PURE__ */ jsxs2("div", { className: "yg-composer-tools", children: [
            onAddAttachment && /* @__PURE__ */ jsx2(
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
            !pending && onTool && tools.length > 0 && /* @__PURE__ */ jsx2(
              ActionMenu,
              {
                label: toolLabel,
                triggerSize: "compact",
                items: [...tools],
                onSelect: onTool
              }
            ),
            contextChips?.map((chip) => /* @__PURE__ */ jsx2("span", { className: "yg-composer-chip", "data-tone": chip.tone ?? "neutral", children: chip.label }, chip.id))
          ] }),
          /* @__PURE__ */ jsxs2("div", { className: "yg-composer-tools", children: [
            companion,
            shortcutHint && /* @__PURE__ */ jsx2("span", { className: "yg-composer-hint", "aria-hidden": "true", children: shortcutHint }),
            /* @__PURE__ */ jsx2(
              PromptAction,
              {
                presentation: "composer",
                busy: pending,
                ready,
                onStop,
                renderComposer: (button, stopping) => stopping ? /* @__PURE__ */ jsx2(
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
                ) : /* @__PURE__ */ jsx2(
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
                    children: /* @__PURE__ */ jsx2(Icon, { name: "send" })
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
  return /* @__PURE__ */ jsxs2("section", { className: "yg-voice", "aria-label": "Voice note", "data-state": state, children: [
    /* @__PURE__ */ jsx2("span", { className: "yg-voice-state", role: "status", children: labels[state] }),
    duration && /* @__PURE__ */ jsxs2("span", { className: "yg-meta", children: [
      /* @__PURE__ */ jsx2("span", { className: "yg-sr-only", children: "Duration " }),
      duration
    ] }),
    state === "review" && preview,
    state === "idle" && onStart && /* @__PURE__ */ jsx2(Button, { emphasis: "soft", onClick: onStart, children: "Record" }),
    state === "recording" && onStop && /* @__PURE__ */ jsx2(Button, { emphasis: "soft", onClick: onStop, children: "Stop recording" }),
    state === "review" && onSend && /* @__PURE__ */ jsx2(Button, { onClick: onSend, children: "Send voice note" }),
    state !== "idle" && state !== "unavailable" && onDiscard && /* @__PURE__ */ jsx2(Button, { emphasis: "quiet", onClick: onDiscard, children: "Discard voice note" })
  ] });
}

export {
  Composer,
  VoiceControl
};
