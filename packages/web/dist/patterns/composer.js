"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { Button, IconButton } from "../controls/actions.js";
import { ActionMenu } from "../controls/layers.js";
import { Icon } from "../foundation/foundation.js";
import { MentionOptions, useMention } from "./mention-controller.js";
import { PromptAction, PromptEditor } from "./prompt-shared.js";
function ComposerAttachment({ name, detail, onRemove, progress, }) {
    return (_jsxs("div", { className: "yg-attachment", children: [_jsxs("span", { className: "yg-file-name", children: [_jsx("strong", { children: name }), detail && _jsx("small", { children: detail })] }), progress !== undefined && (_jsx("progress", { "aria-label": `Upload ${name}`, value: progress, max: 100 })), " ", onRemove && _jsx(IconButton, { icon: "close", label: `Remove ${name}`, onClick: onRemove })] }));
}
export function Composer({ value, onValueChange, onSend, attachments = [], onRemoveAttachment, onAddAttachment, tools = [], onTool, pending = false, onStop, label = "Message", placeholder, toolLabel = "Tools", sendTone = "neutral", error, companion, header, contextChips, shortcutHint, mentionPeople, }) {
    const id = useId();
    const mention = useMention({
        people: mentionPeople,
        value,
        onChange: onValueChange,
        collapsedOnly: true,
    });
    const composingRef = useRef(false);
    const [composing, setComposing] = useState(false);
    const text = value.trim();
    const ready = !pending &&
        !composing &&
        (text.length > 0 || attachments.length > 0) &&
        attachments.every((item) => item.progress == null || item.progress >= 100);
    const hasHeader = Boolean(header);
    return (_jsxs("form", { className: "yg-composer yg-prompt-shared", "aria-label": `${label} composer`, "aria-busy": pending || undefined, onSubmit: (event) => {
            event.preventDefault();
            if (ready && !composingRef.current)
                onSend({ text, attachmentIds: attachments.map((item) => item.id) });
        }, children: [hasHeader && _jsx("div", { className: "yg-composer-header", children: header }), attachments.length > 0 && (_jsx("ul", { className: "yg-composer-sources", "aria-label": "Attachments", children: attachments.map((item) => (_jsx("li", { children: _jsx(ComposerAttachment, { name: item.name, detail: item.detail, progress: item.progress, onRemove: onRemoveAttachment && (() => onRemoveAttachment(item.id)) }) }, item.id))) })), _jsx(PromptEditor, { presentation: "composer", id: id, "aria-label": label, "aria-describedby": error ? `${id}-error` : undefined, placeholder: placeholder ?? label, rows: 1, value: value, ...(mentionPeople === undefined
                    ? {
                        onChange: (event) => onValueChange(event.currentTarget.value),
                    }
                    : mention.editorProps), onCompositionStart: (event) => {
                    composingRef.current = true;
                    setComposing(true);
                    mention.editorProps.onCompositionStart?.(event);
                }, onCompositionEnd: (event) => {
                    composingRef.current = false;
                    setComposing(false);
                    mention.editorProps.onCompositionEnd?.(event);
                }, onKeyDown: (event) => {
                    if (mentionPeople !== undefined)
                        mention.editorProps.onKeyDown?.(event);
                    if (!event.defaultPrevented &&
                        event.key === "Enter" &&
                        (event.metaKey || event.ctrlKey) &&
                        !event.nativeEvent.isComposing &&
                        !composingRef.current &&
                        ready) {
                        event.preventDefault();
                        onSend({ text, attachmentIds: attachments.map((item) => item.id) });
                    }
                }, inputRef: mentionPeople === undefined ? undefined : mention.input, after: mentionPeople === undefined ? undefined : _jsx(MentionOptions, { mention: mention }) }), error && (_jsx("span", { className: "yg-error", id: `${id}-error`, role: "alert", children: error })), _jsxs("div", { className: "yg-composer-footer", children: [_jsxs("div", { className: "yg-composer-tools", children: [onAddAttachment && (_jsx(IconButton, { icon: "plus", label: "Attach", emphasis: "soft", size: "compact", onClick: onAddAttachment, disabled: pending })), !pending && onTool && tools.length > 0 && (_jsx(ActionMenu, { label: toolLabel, triggerSize: "compact", items: [...tools], onSelect: onTool })), contextChips?.map((chip) => (_jsx("span", { className: "yg-composer-chip", "data-tone": chip.tone ?? "neutral", children: chip.label }, chip.id)))] }), _jsxs("div", { className: "yg-composer-tools", children: [companion, shortcutHint && (_jsx("span", { className: "yg-composer-hint", "aria-hidden": "true", children: shortcutHint })), _jsx(PromptAction, { presentation: "composer", busy: pending, ready: ready, onStop: onStop, renderComposer: (button, stopping) => stopping ? (_jsx(Button, { ref: button, className: "yg-shared-action", emphasis: "soft", size: "compact", onClick: onStop, children: "Stop" }, "stop")) : (_jsx(Button, { ref: button, className: "yg-shared-action yg-composer-send", "data-icon-only": "", "aria-label": "Send", tone: sendTone, size: "compact", type: "submit", disabled: !ready, pending: pending, children: _jsx(Icon, { name: "send" }) }, "send")) })] })] })] }));
}
export function VoiceControl({ state, duration, preview, onStart, onStop, onSend, onDiscard, }) {
    const labels = {
        idle: "Ready to record",
        recording: "Recording",
        review: "Review voice note",
        unavailable: "Voice unavailable",
    };
    return (_jsxs("section", { className: "yg-voice", "aria-label": "Voice note", "data-state": state, children: [_jsx("span", { className: "yg-voice-state", role: "status", children: labels[state] }), duration && (_jsxs("span", { className: "yg-meta", children: [_jsx("span", { className: "yg-sr-only", children: "Duration " }), duration] })), state === "review" && preview, state === "idle" && onStart && (_jsx(Button, { emphasis: "soft", onClick: onStart, children: "Record" })), state === "recording" && onStop && (_jsx(Button, { emphasis: "soft", onClick: onStop, children: "Stop recording" })), state === "review" && onSend && _jsx(Button, { onClick: onSend, children: "Send voice note" }), state !== "idle" && state !== "unavailable" && onDiscard && (_jsx(Button, { emphasis: "quiet", onClick: onDiscard, children: "Discard voice note" }))] }));
}
