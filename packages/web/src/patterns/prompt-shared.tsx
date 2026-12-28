"use client";

import { Textarea as SDKTextarea } from "@ui-sdk/react/textarea";
import {
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react";

type EditorProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "value" | "defaultValue" | "onSubmit"
> & {
  value: string;
  inputRef?: Ref<HTMLTextAreaElement>;
  after?: ReactNode;
};

/** The measurement node is presentation-only; the host continues to own input. */
export function PromptEditor({ value, rows = 1, inputRef, after, ...props }: EditorProps) {
  const editor = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const setTextarea = useCallback(
    (node: HTMLTextAreaElement | null) => {
      textarea.current = node;
      if (typeof inputRef === "function") inputRef(node);
      else if (inputRef) inputRef.current = node;
    },
    [inputRef],
  );
  const resize = useCallback(() => {
    const target = editor.current,
      source = measure.current,
      input = textarea.current;
    if (!target || !source || !input) return;
    const computed = getComputedStyle(input);
    const line = Number.parseFloat(computed.lineHeight) || 22;
    const padding =
      (Number.parseFloat(computed.paddingTop) || 0) +
      (Number.parseFloat(computed.paddingBottom) || 0);
    const minimum = line * rows + padding;
    const maximum = Math.max(minimum, 176);
    target.style.setProperty(
      "--yg-prompt-editor-height",
      `${Math.max(minimum, Math.min(source.offsetHeight, maximum))}px`,
    );
  }, [rows]);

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

  return (
    <div ref={editor} className="yg-prompt-editor yg-composer-editor">
      <span ref={measure} className="yg-prompt-measure" aria-hidden="true">
        {value}
        {"\u200b"}
      </span>
      <SDKTextarea {...props} ref={setTextarea} rows={rows} value={value} />
      {after}
    </div>
  );
}

type ActionProps = {
  busy: boolean;
  onStop?: () => void;
  renderComposer: (button: Ref<HTMLButtonElement>, stopping: boolean) => ReactNode;
};

/** Separate button identities prevent a Stop click from submitting the form. */
export function PromptAction({ busy, onStop, renderComposer }: ActionProps) {
  const button = useRef<HTMLButtonElement | null>(null);
  const restoreFocus = useRef(false);
  const stopping = busy && Boolean(onStop);
  const attachButton = useCallback((node: HTMLButtonElement | null) => {
    if (!node) {
      const previous = button.current;
      restoreFocus.current = Boolean(previous && previous.ownerDocument.activeElement === previous);
      button.current = null;
      return;
    }
    button.current = node;
    const active = node.ownerDocument.activeElement;
    if (
      restoreFocus.current &&
      (!active || active === node.ownerDocument.body || !active.isConnected)
    ) {
      node.focus({ preventScroll: true });
    }
    restoreFocus.current = false;
  }, []);

  return renderComposer(attachButton, stopping);
}
