"use client";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { PressTarget } from "../controls/press-target.js";
import { Inline } from "../foundation/foundation.js";
import { words } from "../foundation/words.js";

/**
 * Legacy conversation message row kept for `@openboa/yogurt@2.0` compatibility.
 * @deprecated Prefer task-scoped `ExecutionTimeline`, `WorkEvent`, and `Receipt` patterns for agent work.
 */
export function Message({
  speaker,
  children,
  avatar,
  time,
  dateTime,
  variant,
  actions,
}: {
  speaker: string;
  children: ReactNode;
  avatar?: ReactNode;
  time?: string;
  dateTime?: string;
  variant?: "sent" | "received";
  actions?: ReactNode;
}) {
  return (
    <article className="yg-message" data-variant={variant}>
      <Inline>
        {avatar}
        <strong>{speaker}</strong>
        {time && (
          <time className="yg-meta" dateTime={dateTime}>
            {time}
          </time>
        )}
      </Inline>
      <div className="yg-message-body">
        {variant ? <div className="yg-message-content">{children}</div> : children}
        {actions && <div className="yg-message-actions">{actions}</div>}
      </div>
    </article>
  );
}

/**
 * Jump-to-latest control paired with legacy `Transcript`.
 * @deprecated Prefer structured `ExecutionTimeline` and `ScrollArea` for run observation.
 */
export function ReadingAnchor({
  onClick,
  children = words["action.jump-latest"],
}: {
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <PressTarget type="button" className="yg-reading-anchor" onClick={onClick}>
      {children}
    </PressTarget>
  );
}

/**
 * Legacy scrolling conversation transcript kept for `@openboa/yogurt@2.0` compatibility.
 * @deprecated Prefer `ExecutionTimeline`, `QuantizedLedger`, and `ArtifactLibrary` for inspectable agent outputs.
 */
export function Transcript({
  label,
  children,
  revision,
  readingAnchor = "always",
}: {
  label: string;
  children: ReactNode;
  revision: string | number;
  readingAnchor?: "always" | "when-away";
}) {
  const box = useRef<HTMLElement>(null);
  const follow = useRef(true);
  const lastRevision = useRef(revision);
  const [away, setAway] = useState(false);
  function trackScroll(el: HTMLElement) {
    follow.current = el.scrollHeight - el.clientHeight - el.scrollTop < 8;
    if (readingAnchor === "when-away") setAway(!follow.current);
  }
  function latest() {
    const el = box.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
      follow.current = true;
      setAway(false);
    }
  }
  useLayoutEffect(() => {
    lastRevision.current = revision;
    const el = box.current;
    if (!follow.current || !el) return;
    el.scrollTop = el.scrollHeight;
    follow.current = true;
    setAway(false);
  }, [revision]);
  return (
    <div className="yg-transcript">
      <section
        ref={box}
        className="yg-scroll"
        tabIndex={0}
        aria-label={label}
        onScroll={(event) => trackScroll(event.currentTarget)}
      >
        {children}
      </section>
      {(readingAnchor === "always" || away) && (
        <ReadingAnchor
          onClick={() => {
            latest();
            if (readingAnchor === "when-away") box.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </div>
  );
}
