"use client";
import {
  words
} from "./chunk-5GJUJT3P.js";
import {
  Field
} from "./chunk-XO4N4SGI.js";
import {
  InkArrival
} from "./chunk-GUHIJVVC.js";
import {
  Icon,
  cssVars,
  cx
} from "./chunk-6POVAPVT.js";

// packages/web/src/controls/rich-inputs.tsx
import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  createComboboxController,
  Combobox as SDKCombobox
} from "@ui-sdk/react/combobox";
import {
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
  FileInput as SDKFileInput
} from "@ui-sdk/react/file-input";
import {
  TokenInput as SDKTokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove
} from "@ui-sdk/react/token-input";
import { useId, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function Combobox({
  id,
  label,
  options,
  value,
  onValueChange,
  disabled,
  invalid,
  name,
  help,
  error,
  layout,
  hiddenLabel,
  placeholder,
  size = "regular",
  className
}) {
  const [controller] = useState(() => createComboboxController());
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, children: (binding) => /* @__PURE__ */ jsxs(
    SDKCombobox,
    {
      controller,
      value: value || null,
      name,
      disabled,
      itemToLabel: (itemId) => options.find((option) => option.id === itemId)?.label ?? "",
      onValueChange: (next, details) => {
        if (next === null) {
          details.cancel();
          return;
        }
        onValueChange(next);
      },
      children: [
        /* @__PURE__ */ jsxs("span", { className: "yg-combobox-wrap", children: [
          /* @__PURE__ */ jsx(
            ComboboxInput,
            {
              ...binding,
              "aria-invalid": invalid || binding["aria-invalid"] || void 0,
              className: cx("yg-standalone yg-combobox-input", `yg-input-size-${size}`, className),
              placeholder,
              autoComplete: "off",
              onFocus: (event) => event.currentTarget.select(),
              onClick: (event) => {
                if (event.currentTarget.getAttribute("aria-expanded") === "true") return;
                controller.open();
                controller.setQuery("");
              }
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "yg-combobox-chevron", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Icon, { name: "down", size: 14 }) })
        ] }),
        /* @__PURE__ */ jsx(
          ComboboxContent,
          {
            className: "yg-popup-menu yg-combobox-popup",
            sideOffset: 6,
            align: "start",
            collisionPadding: 8,
            children: ({ open }) => /* @__PURE__ */ jsxs(InkArrival, { active: open, children: [
              /* @__PURE__ */ jsx(ComboboxList, { "aria-label": label, children: options.map((option) => /* @__PURE__ */ jsxs(
                ComboboxItem,
                {
                  value: option.id,
                  label: option.label,
                  disabled: option.disabled,
                  className: "yg-select-option",
                  children: [
                    /* @__PURE__ */ jsx("span", { className: "yg-select-option-label", children: option.label }),
                    /* @__PURE__ */ jsx(ComboboxItemIndicator, { className: "yg-select-option-check", children: /* @__PURE__ */ jsx(Icon, { name: "check", size: 14 }) })
                  ]
                },
                option.id
              )) }),
              /* @__PURE__ */ jsx(ComboboxEmpty, { className: "yg-help", children: words["state.no-matches"] })
            ] })
          }
        )
      ]
    }
  ) });
}
function FileDrop({
  label,
  onFiles,
  accept,
  multiple = false,
  disabled = false,
  progress,
  className
}) {
  const id = useId();
  const [selectedCount, setSelectedCount] = useState(0);
  const [message, setMessage] = useState("");
  const percent = selectedCount > 0 && progress !== void 0 && Number.isFinite(progress) ? Math.round(Math.min(1, Math.max(0, progress)) * 100) : null;
  const processing = percent !== null && percent < 100;
  const complete = selectedCount > 0 && !processing;
  const formats = accept?.split(",").map((rule) => rule.trim()).filter(Boolean).map(
    (rule) => rule.endsWith("/*") ? `${rule.split("/")[0]} files` : (rule.split("/").at(-1) ?? rule).replace(/^\./, "").toUpperCase()
  ).join(", ");
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-file-drop-wrap", className), children: [
    /* @__PURE__ */ jsx("span", { className: "yg-label", id: `${id}-label`, children: label }),
    /* @__PURE__ */ jsxs(
      SDKFileInput,
      {
        accept,
        multiple,
        disabled,
        onValueChange: (files) => {
          setSelectedCount(files.length);
          setMessage(
            files.length ? `${files.length} ${files.length === 1 ? "file" : "files"} selected.` : ""
          );
          onFiles(files);
        },
        onReject: (rejections) => {
          if (!rejections.length) return;
          setMessage(
            `${rejections.length} ${rejections.length === 1 ? "file was" : "files were"} not added${accept ? ` (accepted: ${accept})` : ""}.`
          );
        },
        children: [
          /* @__PURE__ */ jsxs(
            FileInputDropzone,
            {
              className: "yg-file-drop",
              "data-processing": processing || void 0,
              "data-accepted": complete || void 0,
              "aria-labelledby": `${id}-label`,
              children: [
                /* @__PURE__ */ jsxs("span", { className: "yg-file-drop-core", children: [
                  /* @__PURE__ */ jsx(Icon, { name: "upload", size: 20, className: "yg-file-drop-mark" }),
                  /* @__PURE__ */ jsx(Icon, { name: "check", size: 20, className: "yg-file-drop-check" }),
                  percent !== null && /* @__PURE__ */ jsxs(
                    "span",
                    {
                      className: "yg-file-drop-progress",
                      "data-complete": !processing || void 0,
                      role: "progressbar",
                      "aria-label": "Preparing selected files",
                      "aria-valuemin": 0,
                      "aria-valuemax": 100,
                      "aria-valuenow": percent,
                      "aria-hidden": !processing || void 0,
                      children: [
                        /* @__PURE__ */ jsx("svg", { viewBox: "0 0 72 72", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
                          "circle",
                          {
                            cx: "36",
                            cy: "36",
                            r: "33",
                            pathLength: "100",
                            style: cssVars({ "--yg-file-progress-offset": 100 - percent })
                          }
                        ) }),
                        /* @__PURE__ */ jsxs("span", { children: [
                          percent,
                          "%"
                        ] })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "yg-file-drop-copy", children: [
                  /* @__PURE__ */ jsx("strong", { children: processing ? "Preparing files" : complete ? "Files selected" : "Drop files here" }),
                  /* @__PURE__ */ jsx("span", { id: `${id}-formats`, children: formats || "Choose a file from your device" })
                ] }),
                /* @__PURE__ */ jsx(
                  FileInputTrigger,
                  {
                    className: "yg-button yg-file-drop-trigger",
                    "data-emphasis": "soft",
                    "data-control-size": "compact",
                    children: "Browse"
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx(FileInputList, { className: "yg-file-drop-list", "aria-label": "Selected files", children: /* @__PURE__ */ jsx(FileInputItem, { className: "yg-file-drop-item", children: ({ file }) => /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(Icon, { name: "file", size: 14 }),
            /* @__PURE__ */ jsx("span", { className: "yg-file-drop-item-name", children: file.name }),
            /* @__PURE__ */ jsx("span", { className: "yg-meta", children: formatFileSize(file.size) }),
            /* @__PURE__ */ jsx(
              FileInputItemRemove,
              {
                className: "yg-button yg-icon-button",
                "data-emphasis": "quiet",
                "data-control-size": "compact",
                "aria-label": `Remove ${file.name}`,
                children: /* @__PURE__ */ jsx(Icon, { name: "close", size: 14 })
              }
            )
          ] }) }) })
        ]
      }
    ),
    message && /* @__PURE__ */ jsx("span", { className: "yg-file-drop-status", role: "status", children: message })
  ] });
}
function collectUniqueTokens(pieces, existing) {
  const seen = new Set(existing);
  const added = [];
  for (const part of pieces) {
    const cleaned = part.trim();
    if (cleaned.length > 0 && !seen.has(cleaned)) {
      seen.add(cleaned);
      added.push(cleaned);
    }
  }
  return added;
}
function parseTokenSegments(segments, values) {
  const nextTokens = [];
  const textParts = [];
  for (const seg of segments) {
    if (typeof seg === "string") textParts.push(seg);
    else nextTokens.push(seg.value);
  }
  const joined = textParts.join("");
  if (joined.includes(",")) {
    const pieces = joined.split(",");
    const trailing = pieces.pop() ?? "";
    const added = collectUniqueTokens(pieces, nextTokens);
    return { nextDraft: trailing, nextValues: [...nextTokens, ...added] };
  }
  const changed = nextTokens.length !== values.length || nextTokens.some((v, idx) => v !== values[idx]);
  return { nextDraft: joined, nextValues: changed ? nextTokens : void 0 };
}
function TokenInput({
  id,
  label,
  help,
  error,
  layout,
  hiddenLabel,
  values,
  onValuesChange,
  placeholder = "Add item and press Enter",
  disabled,
  className
}) {
  const [draft, setDraft] = useState("");
  function commitTokens(raw) {
    const additions = collectUniqueTokens(raw.split(","), values);
    if (additions.length) {
      onValuesChange([...values, ...additions]);
    }
    setDraft("");
  }
  const tokens = values.map((v) => ({
    id: v,
    type: "tag",
    value: v,
    label: v
  }));
  const sdkValue = draft ? [...tokens, draft] : tokens;
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, children: (binding) => /* @__PURE__ */ jsx(
    "div",
    {
      className: cx("yg-token-input", className),
      "data-disabled": disabled || void 0,
      "data-invalid": Boolean(error) || void 0,
      children: /* @__PURE__ */ jsx(
        SDKTokenInput,
        {
          disabled,
          value: sdkValue,
          onValueChange: (segments) => {
            const { nextDraft, nextValues } = parseTokenSegments(segments, values);
            setDraft(nextDraft);
            if (nextValues) onValuesChange(nextValues);
          },
          onSubmit: () => {
            if (draft.trim()) commitTokens(draft);
          },
          renderToken: (token) => /* @__PURE__ */ jsxs(TokenInputToken, { className: "yg-token-chip", children: [
            /* @__PURE__ */ jsx("span", { children: token.label }),
            !disabled && /* @__PURE__ */ jsx(
              TokenInputTokenRemove,
              {
                className: "yg-token-chip-remove",
                "aria-label": `Remove ${token.label}`,
                children: /* @__PURE__ */ jsx(Icon, { name: "close", size: 14 })
              }
            )
          ] }),
          children: /* @__PURE__ */ jsx(
            TokenInputEditor,
            {
              id: binding.id,
              "aria-describedby": binding["aria-describedby"],
              "aria-invalid": binding["aria-invalid"],
              className: "yg-token-editor",
              placeholder: values.length === 0 ? placeholder : "",
              onBlur: () => {
                if (draft.trim()) commitTokens(draft);
              }
            }
          )
        }
      )
    }
  ) });
}

export {
  Combobox,
  FileDrop,
  TokenInput
};
