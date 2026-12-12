"use client";
import { useLayoutEffect, useRef } from "react";

interface StreamToken {
  key: string;
  text: string;
  whitespace: boolean;
}

function tokenizeStreamingText(value: string): StreamToken[] {
  if (!value) return [];
  const tokens: StreamToken[] = [];
  let offset = 0;
  for (const part of value.split(/(\s+)/)) {
    tokens.push({ key: `w-${offset}`, text: part, whitespace: /\s+/.test(part) });
    offset += part.length;
  }
  return tokens;
}

export function StreamingReply({ value, active = false }: { value: string; active?: boolean }) {
  const surface = useRef<HTMLDivElement>(null);
  const reply = useRef<HTMLDivElement>(null);
  const wait = useRef<HTMLSpanElement>(null);
  const wasActive = useRef(active);
  const streaming = active || wasActive.current;

  useLayoutEffect(() => {
    const box = surface.current;
    const words = reply.current;
    const thinking = wait.current;
    if (!box || !words || !thinking) return;
    const resize = () => {
      const max = box.clientWidth;
      box.style.setProperty("--yg-reply-available", `${max}px`);
      const inline = value ? max : Math.min(max, thinking.offsetWidth + 28);
      const block = Math.max(40, words.offsetHeight + 18);
      const waitOpacity = Number(active && !value);
      box.style.setProperty("--yg-reply-width", `${inline}px`);
      box.style.setProperty("--yg-reply-height", `${block}px`);
      box.style.setProperty("--yg-reply-waiting", String(waitOpacity));
    };
    if (active) wasActive.current = true;
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(words);
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, [active, value]);

  return (
    <div ref={surface} className="yg-streaming-shell">
      <div
        className="yg-streaming-reply"
        aria-busy={active || undefined}
        data-streaming={streaming || undefined}
      >
        <span ref={wait} className="yg-streaming-wait" aria-hidden={!active || !!value}>
          {active || value ? "Thinking" : ""}
        </span>
        <div ref={reply} className="yg-streaming-body">
          {tokenizeStreamingText(value).map((token) =>
            token.whitespace ? (
              token.text
            ) : (
              <span className="yg-streaming-word" key={token.key}>
                {token.text}
              </span>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

export function ThinkingIndicator({
  label = "Thinking",
  active = true,
}: {
  label?: string;
  active?: boolean;
}) {
  if (!active) return null;
  return (
    <div className="yg-thinking" role="status" aria-label={label}>
      <span className="yg-thinking-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
