"use client";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Inline } from "../foundation/foundation.js";
import { words } from "../foundation/words.js";
import {
  type AgentColor,
  type AgentVariant,
  agentColors,
  agentShapes,
  agentVariants,
} from "./agent-family-data.js";
import { agentPresenceLabels, loopingGazes } from "./agent-motion-data.js";
import { agents, marks } from "./art-data.js";
import { bindAvatarPlayback } from "./avatar-playback.js";
import { eyeMarks } from "./avatar-pose-data.js";
export type Project = keyof typeof marks;
export type OpenBoaMarkFace = "organic" | "geometric";

const OPENBOA_GEOMETRIC_BEADS: readonly (readonly [number, number, number, number])[] = [
  [26.15, 10.25, 1.45, 0.34],
  [34.1, 10.25, 1.45, 0.34],
  [42.05, 10.25, 1.45, 0.34],
  [50, 10.25, 1.45, 0.34],
  [57.95, 10.25, 1.45, 0.34],
  [65.9, 10.25, 1.45, 0.34],
  [73.85, 10.25, 1.45, 0.34],
  [18.2, 18.2, 1.45, 0.34],
  [26.15, 18.2, 1.45, 0.34],
  [34.1, 18.2, 1.85, 0.68],
  [42.05, 18.2, 1.85, 0.68],
  [50, 18.2, 1.85, 0.68],
  [57.95, 18.2, 1.85, 0.68],
  [65.9, 18.2, 1.85, 0.68],
  [73.85, 18.2, 1.45, 0.34],
  [81.8, 18.2, 1.45, 0.34],
  [10.25, 26.15, 1.45, 0.34],
  [18.2, 26.15, 1.45, 0.34],
  [26.15, 26.15, 1.85, 0.68],
  [34.1, 26.15, 2.25, 1],
  [42.05, 26.15, 2.25, 1],
  [57.95, 26.15, 2.25, 1],
  [65.9, 26.15, 2.25, 1],
  [73.85, 26.15, 1.85, 0.68],
  [81.8, 26.15, 1.45, 0.34],
  [89.75, 26.15, 1.45, 0.34],
  [10.25, 34.1, 1.45, 0.34],
  [18.2, 34.1, 1.85, 0.68],
  [42.05, 34.1, 2.25, 1],
  [57.95, 34.1, 2.25, 1],
  [81.8, 34.1, 1.85, 0.68],
  [89.75, 34.1, 1.45, 0.34],
  [10.25, 42.05, 1.45, 0.34],
  [18.2, 42.05, 1.85, 0.68],
  [26.15, 42.05, 2.25, 1],
  [73.85, 42.05, 2.25, 1],
  [81.8, 42.05, 1.85, 0.68],
  [89.75, 42.05, 1.45, 0.34],
  [10.25, 50, 1.45, 0.34],
  [18.2, 50, 1.85, 0.68],
  [26.15, 50, 2.25, 1],
  [34.1, 50, 2.25, 1],
  [65.9, 50, 2.25, 1],
  [73.85, 50, 2.25, 1],
  [81.8, 50, 1.85, 0.68],
  [89.75, 50, 1.45, 0.34],
  [10.25, 57.95, 1.45, 0.34],
  [18.2, 57.95, 1.85, 0.68],
  [26.15, 57.95, 2.25, 1],
  [73.85, 57.95, 2.25, 1],
  [81.8, 57.95, 1.85, 0.68],
  [89.75, 57.95, 1.45, 0.34],
  [10.25, 65.9, 1.45, 0.34],
  [18.2, 65.9, 1.85, 0.68],
  [42.05, 65.9, 2.25, 1],
  [57.95, 65.9, 2.25, 1],
  [81.8, 65.9, 1.85, 0.68],
  [89.75, 65.9, 1.45, 0.34],
  [10.25, 73.85, 1.45, 0.34],
  [18.2, 73.85, 1.45, 0.34],
  [26.15, 73.85, 1.85, 0.68],
  [34.1, 73.85, 2.25, 1],
  [42.05, 73.85, 2.25, 1],
  [57.95, 73.85, 2.25, 1],
  [65.9, 73.85, 2.25, 1],
  [73.85, 73.85, 1.85, 0.68],
  [81.8, 73.85, 1.45, 0.34],
  [89.75, 73.85, 1.45, 0.34],
  [18.2, 81.8, 1.45, 0.34],
  [26.15, 81.8, 1.45, 0.34],
  [34.1, 81.8, 1.85, 0.68],
  [42.05, 81.8, 1.85, 0.68],
  [50, 81.8, 1.85, 0.68],
  [57.95, 81.8, 1.85, 0.68],
  [65.9, 81.8, 1.85, 0.68],
  [73.85, 81.8, 1.45, 0.34],
  [81.8, 81.8, 1.45, 0.34],
  [26.15, 89.75, 1.45, 0.34],
  [34.1, 89.75, 1.45, 0.34],
  [42.05, 89.75, 1.45, 0.34],
  [50, 89.75, 1.45, 0.34],
  [57.95, 89.75, 1.45, 0.34],
  [65.9, 89.75, 1.45, 0.34],
  [73.85, 89.75, 1.45, 0.34],
];

export function OpenBoaMark({
  face = "organic",
  label,
  size = 32,
}: {
  face?: OpenBoaMarkFace;
  label?: string;
  size?: number;
}) {
  const maskId = useId();
  const decorative = label === "";
  if (face === "geometric") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        className="yg-mark"
        role={decorative ? undefined : "img"}
        aria-hidden={decorative || undefined}
        aria-label={decorative ? undefined : (label ?? "OpenBoa")}
      >
        {OPENBOA_GEOMETRIC_BEADS.map(([cx, cy, r, opacity]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={r}
            fill="currentColor"
            fillOpacity={opacity}
          />
        ))}
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className="yg-mark"
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : (label ?? "OpenBoa")}
    >
      <defs>
        <mask id={maskId}>
          <rect width="100" height="100" fill="#fff" />
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="21.2"
            stroke="#000"
            strokeWidth="10.6"
            strokeLinecap="butt"
          />
          <line
            x1="50"
            y1="50"
            x2="73.59"
            y2="33.48"
            stroke="#000"
            strokeWidth="10.6"
            strokeLinecap="butt"
          />
          <line
            x1="50"
            y1="50"
            x2="73.59"
            y2="66.52"
            stroke="#000"
            strokeWidth="10.6"
            strokeLinecap="butt"
          />
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="78.8"
            stroke="#000"
            strokeWidth="10.6"
            strokeLinecap="butt"
          />
          <line
            x1="50"
            y1="50"
            x2="26.41"
            y2="66.52"
            stroke="#000"
            strokeWidth="10.6"
            strokeLinecap="butt"
          />
          <line
            x1="50"
            y1="50"
            x2="26.41"
            y2="33.48"
            stroke="#000"
            strokeWidth="10.6"
            strokeLinecap="butt"
          />
          <circle cx="50" cy="50" r="5.09" fill="#000" />
        </mask>
      </defs>
      <rect
        x="8"
        y="8"
        width="84"
        height="84"
        rx="22"
        fill="var(--boa-color-orange-500)"
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}

export function getAgentFamily() {
  return { colors: agentColors, shapes: agentShapes, variants: agentVariants };
}
export type { AgentColor, AgentVariant };
export function ProjectMark({
  project,
  label,
  size = 32,
}: {
  project: Project;
  label?: string;
  size?: number;
}) {
  if (project === "openboa") {
    return <OpenBoaMark face="organic" label={label ?? "openboa"} size={size} />;
  }
  if (project === "openboaGeometric") {
    return <OpenBoaMark face="geometric" label={label ?? "openboa"} size={size} />;
  }
  if (project === "coffee") {
    const decorative = label === "";
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        className="yg-mark"
        role={decorative ? undefined : "img"}
        aria-hidden={decorative || undefined}
        aria-label={decorative ? undefined : (label ?? "coffee")}
      >
        <path
          d="M 44 31 C 40 26, 40 21, 44 16 C 46.5 13, 46.5 10.5, 44.5 8 C 49.5 10.5, 51.5 15, 48.5 20 C 46 24, 46 27.5, 44 31 Z"
          fill="var(--boa-color-ochre-400)"
        />
        <path
          d="M 69 44 L 76 44 C 82.5 44, 87 48.8, 87 55.5 C 87 62.2, 82.5 67, 76 67 L 69 67"
          stroke="currentColor"
          strokeWidth="7.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 18 39 C 18 37.3, 19.3 36, 21 36 L 68 36 C 69.7 36, 71 37.3, 71 39 L 71 67 C 71 78, 62 86, 51 86 L 38 86 C 27 86, 18 78, 18 67 Z"
          fill="currentColor"
        />
        <rect x="18" y="45" width="53" height="7" fill="var(--boa-color-ochre-400)" />
      </svg>
    );
  }
  return (
    <img
      width={size}
      height={size}
      className="yg-mark"
      src={marks[project]}
      alt={label ?? project}
      draggable={false}
    />
  );
}
export type GazeState = keyof typeof agentPresenceLabels;
export function Gaze({
  state = "ready",
  animated = true,
  x = 51,
  y = 50,
}: {
  state?: GazeState;
  animated?: boolean;
  x?: number;
  y?: number;
}) {
  const eyes = useRef<SVGGElement>(null);
  useEffect(() => {
    const element = eyes.current;
    const avatar = element?.ownerSVGElement;
    const loops = loopingGazes.some((gaze) => gaze === state);
    if (!animated || !loops || !element || !avatar || !globalThis.IntersectionObserver) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) element.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(avatar);
    return () => {
      observer.disconnect();
      element.removeAttribute("data-offscreen");
    };
  }, [animated, state]);
  return (
    <g
      ref={eyes}
      className="yg-eyes"
      data-gaze={state}
      data-static={!animated || undefined}
      fill="var(--boa-color-neutral-950)"
    >
      <circle className="yg-eye" cx={x - 13} cy={y} r="2.45" />
      <circle className="yg-eye" cx={x + 13} cy={y} r="2.45" />
    </g>
  );
}
function resolveAgentArt(agent: keyof typeof agents | AgentVariant) {
  if (agent === "Kai" || agent === "Sol") {
    return { art: agents[agent], shape: undefined };
  }
  const variant = agentVariants[agent];
  const shape = agentShapes[variant.shape];
  return {
    shape,
    art: {
      path: variant.path,
      fill: agentColors[shape.color],
      x: shape.center[0],
      y: shape.center[1],
    },
  };
}

export function AgentAvatar({
  agent,
  state = "ready",
  animated = true,
  size = 48,
  label,
  color,
}: {
  agent: keyof typeof agents | AgentVariant;
  state?: GazeState;
  animated?: boolean;
  size?: number;
  label?: string;
  color?: AgentColor;
}) {
  const { art, shape } = resolveAgentArt(agent);
  const profile = shape?.motion ?? (agent === "Sol" ? "sol" : "kai");
  const fit = shape?.fit;
  const root = useRef<SVGSVGElement>(null);
  const playback = useRef<ReturnType<typeof bindAvatarPlayback>>(undefined);
  const latestPlayback = useRef({ state, animated });
  latestPlayback.current = { state, animated };
  useLayoutEffect(() => {
    if (!root.current) return;
    const binding = bindAvatarPlayback(root.current, profile, size, fit);
    playback.current = binding;
    binding?.update(latestPlayback.current.state, latestPlayback.current.animated);
    return () => {
      binding?.dispose();
      playback.current = undefined;
    };
  }, [profile, size, fit]);
  useLayoutEffect(() => {
    playback.current?.update(state, animated);
  }, [state, animated]);
  return (
    <svg
      width={size}
      height={size}
      viewBox="-8 -5 116 116"
      role={label === "" ? undefined : "img"}
      aria-hidden={label === "" || undefined}
      aria-label={
        label === ""
          ? undefined
          : (label ?? `${shape?.name ?? agent} · ${agentPresenceLabels[state]}`)
      }
      className="yg-agent-avatar"
      ref={root}
    >
      <g className="yg-avatar-body">
        <path d={art.path} fill={color ? agentColors[color] : art.fill} />
        <g className="yg-eyes" data-gaze={state} data-static fill="var(--boa-color-neutral-950)">
          {[-13, 13].map((offset) => (
            <g key={offset} transform={`translate(${art.x + offset} ${art.y})`}>
              <g className="yg-eye">
                <circle className="yg-eye-round" r="2.45" />
                <path className="yg-eye-cross" d={eyeMarks.cross} transform="scale(2.45)" />
                <path className="yg-eye-smile" d={eyeMarks.smile} transform="scale(2.45)" />
              </g>
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
export function Activity({
  state,
  agent,
}: {
  state: "ready" | "working" | "interrupted" | "done";
  agent: string;
}) {
  return (
    <span role="status" className="yg-activity">
      {state === "working" && <span aria-hidden="true" className="yg-status-dot" />}
      {agent}{" "}
      {
        {
          ready: "is ready.",
          working: "is working.",
          interrupted: "was interrupted.",
          done: "finished.",
        }[state]
      }
    </span>
  );
}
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
      <Inline gap={8}>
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
export function ReadingAnchor({
  onClick,
  children = words["action.jump-latest"],
}: {
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <button type="button" className="yg-reading-anchor" onClick={onClick}>
      {children}
    </button>
  );
}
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
