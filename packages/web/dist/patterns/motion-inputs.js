"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { MentionOptions, useMention } from "./mention-controller.js";
export function MentionPicker({ label, people, value, onChange, }) {
    const mention = useMention({ people, value, onChange });
    return (_jsxs("div", { className: "yg-mention", children: [_jsx("label", { className: "yg-label", htmlFor: mention.id, children: label }), _jsxs("div", { className: "yg-mention-surface", children: [_jsx("textarea", { id: mention.id, ref: mention.input, value: value, rows: 2, placeholder: "Write a comment", "aria-describedby": `${mention.id}-hint`, ...mention.editorProps }), _jsx("span", { className: "yg-mention-hint", id: `${mention.id}-hint`, children: "Type @ to mention" }), _jsx(MentionOptions, { mention: mention })] })] }));
}
