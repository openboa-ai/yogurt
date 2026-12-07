"use client";
import {
  MentionOptions,
  useMention
} from "./chunk-KNT4464U.js";

// packages/web/src/patterns/motion-inputs.tsx
import { jsx, jsxs } from "react/jsx-runtime";
function MentionPicker({
  label,
  people,
  value,
  onChange
}) {
  const mention = useMention({ people, value, onChange });
  return /* @__PURE__ */ jsxs("div", { className: "yg-mention", children: [
    /* @__PURE__ */ jsx("label", { className: "yg-label", htmlFor: mention.id, children: label }),
    /* @__PURE__ */ jsxs("div", { className: "yg-mention-surface", children: [
      /* @__PURE__ */ jsx(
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
      /* @__PURE__ */ jsx("span", { className: "yg-mention-hint", id: `${mention.id}-hint`, children: "Type @ to mention" }),
      /* @__PURE__ */ jsx(MentionOptions, { mention })
    ] })
  ] });
}

export {
  MentionPicker
};
