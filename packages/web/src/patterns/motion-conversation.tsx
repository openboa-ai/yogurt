"use client";
import { useId, useLayoutEffect, useRef } from "react";
import { cssVars } from "../foundation/foundation.js";
import { advanceSprings, snap, springPreset } from "../foundation/spring-motion.js";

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
  const filter = useId();
  const node = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!active || !node.current) return;
    const dots = Array.from(node.current.querySelectorAll("i"));
    const axes = dots.map(() => springPreset(0, "snappy"));
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let clock = 0;
    let previous = performance.now();
    let hop = 0.3;
    let index = 0;

    function tick(time: number) {
      const elapsed = Math.min(1 / 30, (time - previous) / 1000);
      previous = time;
      clock += elapsed;
      if (clock >= hop && axes.length > 0) {
        const currentAxis = axes[index % axes.length];
        if (currentAxis) currentAxis.velocity = -95;
        index++;
        hop += index % axes.length ? 0.16 : 0.46;
      }
      advanceSprings(axes, elapsed);
      dots.forEach((dot, i) => {
        const axis = axes[i];
        if (axis) dot.style.translate = `0 ${axis.position}px`;
      });
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (media.matches) {
        for (const axis of axes) snap(axis, 0);
        for (const dot of dots) dot.style.removeProperty("translate");
      } else {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    sync();
    media.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", sync);
    };
  }, [active]);

  if (!active) return null;
  return (
    <div className="yg-thinking" role="status" aria-label={label}>
      <svg width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter id={filter}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
            />
          </filter>
        </defs>
      </svg>
      <span
        ref={node}
        className="yg-thinking-dots"
        aria-hidden="true"
        style={cssVars({ "--yg-thinking-filter": `url(#${filter})` })}
      >
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
