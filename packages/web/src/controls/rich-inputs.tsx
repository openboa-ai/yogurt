"use client";
import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  createComboboxController,
  Combobox as SDKCombobox,
} from "@ui-sdk/react/combobox";
import {
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
  FileInput as SDKFileInput,
} from "@ui-sdk/react/file-input";
import {
  createTokenInputController,
  TokenInput as SDKTokenInput,
  type Token,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
} from "@ui-sdk/react/token-input";
import { useId, useState } from "react";
import { type ControlSize, cssVars, cx, Icon } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import { words } from "../foundation/words.js";
import type { Choices } from "./choice-controls.js";
import type { FieldInfo } from "./form-helpers.js";
import { Field } from "./forms.js";

export function Combobox({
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
  className,
}: Choices &
  Pick<FieldInfo, "id" | "help" | "error" | "layout" | "hiddenLabel"> & {
    placeholder?: string;
    size?: ControlSize;
    className?: string;
  }) {
  const [controller] = useState(() => createComboboxController<string>());
  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }}>
      {(binding) => (
        <SDKCombobox
          controller={controller}
          value={value || null}
          name={name}
          disabled={disabled}
          itemToLabel={(itemId) => options.find((option) => option.id === itemId)?.label ?? ""}
          onValueChange={(next, details) => {
            if (next === null) {
              details.cancel();
              return;
            }
            onValueChange(next);
          }}
        >
          <span className="yg-combobox-wrap">
            <ComboboxInput
              {...binding}
              aria-invalid={invalid || binding["aria-invalid"] || undefined}
              className={cx("yg-standalone yg-combobox-input", `yg-input-size-${size}`, className)}
              placeholder={placeholder}
              autoComplete="off"
              onFocus={(event) => event.currentTarget.select()}
              onClick={(event) => {
                if (event.currentTarget.getAttribute("aria-expanded") === "true") return;
                controller.open();
                controller.setQuery("");
              }}
            />
            <span className="yg-combobox-chevron" aria-hidden="true">
              <Icon name="down" size={14} />
            </span>
          </span>
          <ComboboxContent
            className="yg-popup-menu yg-combobox-popup"
            sideOffset={6}
            align="start"
            collisionPadding={8}
          >
            {({ open }) => (
              <InkArrival active={open}>
                <ComboboxList aria-label={label}>
                  {options.map((option) => (
                    <ComboboxItem
                      key={option.id}
                      value={option.id}
                      label={option.label}
                      disabled={option.disabled}
                      className="yg-select-option"
                    >
                      <span className="yg-select-option-label">{option.label}</span>
                      <ComboboxItemIndicator className="yg-select-option-check">
                        <Icon name="check" size={14} />
                      </ComboboxItemIndicator>
                    </ComboboxItem>
                  ))}
                </ComboboxList>
                <ComboboxEmpty className="yg-help">{words["state.no-matches"]}</ComboboxEmpty>
              </InkArrival>
            )}
          </ComboboxContent>
        </SDKCombobox>
      )}
    </Field>
  );
}

export function FileDrop({
  label,
  onFiles,
  accept,
  multiple = false,
  disabled = false,
  progress,
  className,
}: {
  label: string;
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  progress?: number;
  className?: string;
}) {
  const id = useId();
  const [selectedCount, setSelectedCount] = useState(0);
  const [message, setMessage] = useState("");
  const percent =
    selectedCount > 0 && progress !== undefined && Number.isFinite(progress)
      ? Math.round(Math.min(1, Math.max(0, progress)) * 100)
      : null;
  const processing = percent !== null && percent < 100;
  const complete = selectedCount > 0 && !processing;
  const formats = accept
    ?.split(",")
    .map((rule) => rule.trim())
    .filter(Boolean)
    .map((rule) =>
      rule.endsWith("/*")
        ? `${rule.split("/")[0]} files`
        : (rule.split("/").at(-1) ?? rule).replace(/^\./, "").toUpperCase(),
    )
    .join(", ");

  return (
    <div className={cx("yg-file-drop-wrap", className)}>
      <span className="yg-label" id={`${id}-label`}>
        {label}
      </span>
      <SDKFileInput
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onValueChange={(files) => {
          setSelectedCount(files.length);
          setMessage(
            files.length
              ? `${files.length} ${files.length === 1 ? "file" : "files"} selected.`
              : "",
          );
          onFiles(files);
        }}
        onReject={(rejections) => {
          if (!rejections.length) return;
          setMessage(
            `${rejections.length} ${rejections.length === 1 ? "file was" : "files were"} not added${accept ? ` (accepted: ${accept})` : ""}.`,
          );
        }}
      >
        <FileInputDropzone
          className="yg-file-drop"
          data-processing={processing || undefined}
          data-accepted={complete || undefined}
          aria-labelledby={`${id}-label`}
        >
          <span className="yg-file-drop-core">
            <Icon name="upload" size={20} className="yg-file-drop-mark" />
            <Icon name="check" size={20} className="yg-file-drop-check" />
            {percent !== null && (
              <span
                className="yg-file-drop-progress"
                data-complete={!processing || undefined}
                role="progressbar"
                aria-label="Preparing selected files"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-hidden={!processing || undefined}
              >
                <svg viewBox="0 0 72 72" aria-hidden="true">
                  <circle
                    cx="36"
                    cy="36"
                    r="33"
                    pathLength="100"
                    style={cssVars({ "--yg-file-progress-offset": 100 - percent })}
                  />
                </svg>
                <span>{percent}%</span>
              </span>
            )}
          </span>
          <div className="yg-file-drop-copy">
            <strong>
              {processing ? "Preparing files" : complete ? "Files selected" : "Drop files here"}
            </strong>
            <span id={`${id}-formats`}>{formats || "Choose a file from your device"}</span>
          </div>
          <FileInputTrigger
            className="yg-button yg-file-drop-trigger"
            data-emphasis="soft"
            data-control-size="compact"
          >
            Browse
          </FileInputTrigger>
        </FileInputDropzone>
        <FileInputList className="yg-file-drop-list" aria-label="Selected files">
          <FileInputItem className="yg-file-drop-item">
            {({ file }) => (
              <>
                <Icon name="file" size={14} />
                <span className="yg-file-drop-item-name">{file.name}</span>
                <span className="yg-meta">{formatFileSize(file.size)}</span>
                <FileInputItemRemove
                  className="yg-button yg-icon-button"
                  data-emphasis="quiet"
                  data-control-size="compact"
                  aria-label={`Remove ${file.name}`}
                >
                  <Icon name="close" size={14} />
                </FileInputItemRemove>
              </>
            )}
          </FileInputItem>
        </FileInputList>
      </SDKFileInput>
      {message && (
        <span className="yg-file-drop-status" role="status">
          {message}
        </span>
      )}
    </div>
  );
}

function collectUniqueTokens(pieces: string[], existing: readonly string[]) {
  const seen = new Set(existing);
  const added: string[] = [];
  for (const part of pieces) {
    const cleaned = part.trim();
    if (cleaned.length > 0 && !seen.has(cleaned)) {
      seen.add(cleaned);
      added.push(cleaned);
    }
  }
  return added;
}

type TokenDraft = { index: number; text: string };

function parseTokenSegments(segments: (string | Token)[], values: readonly string[]) {
  const tokens: string[] = [];
  const drafts: TokenDraft[] = [];
  const completed: string[] = [];
  for (const segment of segments) {
    if (typeof segment !== "string") {
      tokens.push(segment.value);
      continue;
    }
    const pieces = segment.split(",");
    const text = pieces.pop();
    if (text) drafts.push({ index: tokens.length, text });
    completed.push(...pieces);
  }
  const next = [...tokens, ...collectUniqueTokens(completed, tokens)];
  const changed = next.length !== values.length || next.some((v, idx) => v !== values[idx]);
  return { drafts, nextValues: changed ? next : undefined };
}

export function TokenInput({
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
  className,
}: FieldInfo & {
  values: string[];
  onValuesChange: (values: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [controller] = useState(() => createTokenInputController());
  const [drafts, setDrafts] = useState<TokenDraft[]>([]);

  function commitTokens() {
    if (!drafts.length) return;
    const additions = collectUniqueTokens(
      drafts.map((draft) => draft.text),
      values,
    );
    if (additions.length) onValuesChange([...values, ...additions]);
    setDrafts([]);
  }

  const sdkValue: (string | Token)[] = values.map((v) => ({
    id: v,
    type: "tag",
    value: v,
    label: v,
  }));
  // The editor counts each chip as one position. Moving text past a chip on
  // each keystroke would leave the caret behind the characters just typed.
  for (const { index, text } of [...drafts].reverse()) sdkValue.splice(index, 0, text);

  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }}>
      {(binding) => (
        <div
          className={cx("yg-token-input", className)}
          data-disabled={disabled || undefined}
          data-invalid={Boolean(error) || undefined}
        >
          <SDKTokenInput
            controller={controller}
            disabled={disabled}
            value={sdkValue}
            onValueChange={(segments) => {
              const next = parseTokenSegments(segments, values);
              setDrafts(next.drafts);
              if (next.nextValues) onValuesChange(next.nextValues);
            }}
            onSubmit={commitTokens}
            renderToken={(token) => (
              <TokenInputToken className="yg-token-chip">
                <span>{token.label}</span>
                {!disabled && (
                  <TokenInputTokenRemove
                    className="yg-token-chip-remove"
                    aria-label={`Remove ${token.label}`}
                  >
                    <Icon name="close" size={14} />
                  </TokenInputTokenRemove>
                )}
              </TokenInputToken>
            )}
          >
            <TokenInputEditor
              id={binding.id}
              aria-describedby={binding["aria-describedby"]}
              aria-invalid={binding["aria-invalid"]}
              className="yg-token-editor"
              placeholder={values.length === 0 ? placeholder : ""}
              onClick={(event) => {
                // A click in empty space can leave the native caret inside a
                // read-only chip until the next selectionchange.
                if (disabled || drafts.length || event.target !== event.currentTarget) return;
                if (event.currentTarget.ownerDocument.getSelection()?.isCollapsed)
                  controller.focus({ at: "end" });
              }}
              onBlur={commitTokens}
            />
          </SDKTokenInput>
        </div>
      )}
    </Field>
  );
}
