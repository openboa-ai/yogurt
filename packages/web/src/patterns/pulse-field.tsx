"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { bayerThreshold } from "../foundation/bayer.js";
import { cssVars } from "../foundation/foundation.js";
import { motionCell } from "../foundation/motion-cells.js";

interface Point {
  x: number;
  y: number;
  row: number;
}

interface Link {
  id: string;
  from: string;
  to: string;
  active?: boolean;
}

// Sample horizontal chords of an ellipse. Never move people when their work changes.
// On narrow screens the short rows fill first to preserve each pointer target.
function rowCounts(n: number, capacity: number, aspect: number) {
  const small = n <= 6;
  const rows = Math.max(
    Math.ceil(n / capacity) + (n >= 8 * capacity && capacity > 2 ? 1 : 0),
    small ? Math.ceil(n / 3) : Math.round(Math.sqrt(n * aspect * 1.28)),
  );
  const weights = Array.from({ length: rows }, (_, i) =>
    small ? 1 : Math.sqrt(1 - (0.92 * ((2 * i + 1) / rows - 1)) ** 2),
  );
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let placed = 0;
  let sum = 0;
  return weights.map((weight, index) => {
    sum += weight;
    const count = Math.max(
      n - placed - (rows - index - 1) * capacity,
      Math.min(capacity, Math.round((n * sum) / total) - placed),
    );
    placed += count;
    return count;
  });
}

// Scale the whole field with its host. Density changes the art before it changes a hit target.
function spacing(width: number, n: number, minimum: number) {
  const safeWidth = Math.max(1, Number.isFinite(width) ? width : 320);
  const safeMin = Math.max(1, Number.isFinite(minimum) ? minimum : 32);
  const scale = Math.sqrt(safeWidth / 560);
  const small = n <= 6;
  const height = scale * (small ? 282 : 352);
  const counts = rowCounts(n, Math.max(1, Math.floor(safeWidth / safeMin)), height / safeWidth);
  const columns = counts.reduce((max, count) => Math.max(max, count), 1);
  const pitch = safeWidth / columns;
  const proposed = (148 * scale) / Math.max(1, n) ** 0.31;
  const size = Math.floor(Math.min(pitch, Math.max(32, proposed)));
  const target = Math.max(size, safeMin);
  const label = small ? 20 : 0;
  const step = Math.max(target + label, height / Math.max(1, counts.length));
  return {
    safeWidth,
    pitch,
    size,
    counts,
    step,
    firstY: (step - label) / 2,
    slackX: n === 1 ? 0 : (pitch - target) * (small ? 0.14 : 0.4),
    slackY: n === 1 ? 0 : (step - target - label) * 0.45,
  };
}

function field(width: number, ids: readonly string[], minimum: number) {
  const { safeWidth, pitch, size, step, firstY, slackX, slackY, counts } = spacing(
    width,
    ids.length,
    minimum,
  );
  const height = counts.length * step;
  const points = new Map<string, Point>();
  const orbit = counts.length === 1 && ids.length > 1;
  const rise = [0.72, -1, 0.96];
  let index = 0;
  for (const [row, count] of counts.entries()) {
    for (let col = 0; col < count; col++) {
      const id = ids[index++];
      if (id === undefined) continue;
      const offset = Math.sin(index * 5.1) * slackX;
      const drift = (orbit ? (rise[col] ?? 0) : Math.cos(index * 2.3)) * slackY;
      points.set(id, {
        x: safeWidth / 2 + (col - (count - 1) / 2) * pitch + offset,
        y: firstY + row * step + drift,
        row,
      });
    }
  }
  return { points, width: safeWidth, height, size };
}

export function usePulseField(ids: readonly string[]) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [minimum, setMinimum] = useState(32);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const query =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(pointer: coarse)")
        : null;
    const measure = () => {
      if (el.clientWidth) setWidth(el.clientWidth);
      setMinimum(query?.matches ? 44 : 32);
    };
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    query?.addEventListener("change", measure);
    measure();
    return () => {
      observer?.disconnect();
      query?.removeEventListener("change", measure);
    };
  }, []);
  const idsKey = JSON.stringify(ids);
  return useMemo(() => {
    const parsed: unknown = JSON.parse(idsKey);
    const stableIds = Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
    return { ref, ...field(width, stableIds, minimum) };
  }, [width, minimum, idsKey]);
}

// Animate only the exposed part of the curve. The avatar and its caption
// must not consume any of the travel time, even for a pair of close neighbors.
function visibleArc(a: Point, b: Point, bend: number, layout: ReturnType<typeof field>) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const ux = (-2 * dy * bend) / length,
    uy = (2 * dx * bend) / length;
  const at = (t: number) => ({
    x: a.x + dx * t + ux * t * (1 - t),
    y: a.y + dy * t + uy * t * (1 - t),
  });
  const radius = layout.size * (layout.points.size <= 6 ? 0.5 : 0.415);
  const inset = (from: Point, direction: number) => {
    let lo = 0,
      hi = 0.46;
    for (let i = 0; i < 9; i++) {
      const t = (lo + hi) / 2;
      const p = at(direction === 1 ? t : 1 - t);
      const x = Math.abs(p.x - from.x),
        y = p.y - from.y;
      const inside =
        layout.points.size <= 6
          ? x < radius && y > -radius && y < radius + 18
          : Math.hypot(x, y) < radius;
      if (inside) lo = t;
      else hi = t;
    }
    return hi;
  };
  const left = inset(a, 1),
    right = 1 - inset(b, -1);
  const start = at(left),
    end = at(right);
  // Reparameterize the quadratic using the tangent at its new start.
  const span = right - left;
  const cx = start.x + ((dx + ux * (1 - 2 * left)) * span) / 2;
  const cy = start.y + ((dy + uy * (1 - 2 * left)) * span) / 2;
  return {
    d: `M${start.x} ${start.y}Q${cx} ${cy} ${end.x} ${end.y}`,
    length: length * span,
  };
}

// Project each nearby person onto the link. At t, a quadratic leaves its chord by
// 2t(1-t) times the bend. Prefer gentle curves that pass through empty space.
function pathBetween(a: Point, b: Point, layout: ReturnType<typeof field>, lane: number) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  if (!Number.isFinite(length) || length < 1) return { d: "", length: 0 };
  const nx = -dy / length,
    ny = dx / length;
  const mx = (a.x + b.x) / 2,
    my = (a.y + b.y) / 2;
  const candidates = [-0.65, 0.65, -1, 1, 0.3, -0.3, 1.35, -1.35, 1.8, -1.8, 2.2, -2.2];
  const clearance = layout.points.size <= 6 ? layout.size * 0.5 + 30 : layout.size * 0.54;
  const amplitude =
    (Math.min(length * 0.48, layout.size * 1.65) * (lane % 2 ? -1 : 1)) / (1 + lane * 0.35);
  let best = 0,
    lowest = Infinity;
  for (const scale of candidates) {
    const bend = amplitude * scale;
    const cx = mx + nx * bend * 0.5,
      cy = my + ny * bend * 0.5;
    const margin = Math.min(cx, layout.width - cx, cy, layout.height - cy);
    let cost = Math.max(0, motionCell.control * 3 - margin) ** 2;
    for (const point of layout.points.values()) {
      const x = point.x - a.x,
        y = point.y - a.y;
      const t = (x * ny - y * nx) / length;
      if (t <= 0.001 || t >= 0.999) continue;
      const slope = (2 * (1 - 2 * t) * bend) / length;
      const distance = Math.abs(x * nx + y * ny - 2 * t * (1 - t) * bend) / Math.hypot(1, slope);
      cost += Math.max(0, clearance - distance) ** 2;
    }
    if (cost < lowest) {
      best = bend;
      lowest = cost;
    }
    if (!lowest) break;
  }
  return visibleArc(a, b, best, layout);
}

const cell = motionCell.control;
const lattice = Array.from({ length: 16 }, (_, i) => {
  const row = Math.floor(i / 4),
    col = i % 4;
  const side = Math.round(cell * (0.82 - 0.38 * bayerThreshold(row, col)));
  return <rect key={`${row}-${col}`} x={col * cell} y={row * cell} width={side} height={side} />;
});

// Punch out the silhouettes, including uninvolved agents crossed by a long connection.
function cutouts(
  { width, height, points, size }: ReturnType<typeof field>,
  edges: readonly Link[],
) {
  const active = new Set(edges.flatMap((edge) => (edge.active ? [edge.from, edge.to] : [])));
  const holes = Array.from(points.entries(), ([id, { x, y }]) => {
    const r = size * (active.has(id) ? 0.415 : 0.335);
    return points.size <= 6
      ? `M${x - size / 2} ${y - size / 2}h${size}v${size + 18}h${-size}Z`
      : `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  });
  return `M0 0H${width}V${height}H0Z${holes.join("")}`;
}

// Each band shares a clock and a Bayer grid. Keep the crest compact on
// long routes, with a lighter echo following the direction of travel.
function pulseBands(length: number) {
  const safeLength = Math.max(1, Number.isFinite(length) ? length : 1);
  const unit = Math.min(12, (cell * 5.25 * 100) / safeLength);
  const width = Math.min(1, safeLength / (cell * 15));
  return [
    { name: "echo", lag: 1.85, span: 0.5, width: 1.8, ink: 0.65 },
    { name: "tail", lag: 0.3, span: 2.2, width: 1.55, ink: 0.7 },
    { name: "body", lag: 0.15, span: 1.4, width: 3.1, ink: 0.83 },
    { name: "wave", lag: 0, span: 0.66, width: 4.7, ink: 1 },
  ].map((band) => ({
    ...band,
    offset: unit * (band.span / 2 + band.lag),
    dash: unit * band.span,
    weight: cell * band.width * (0.5 + width * 0.5),
  }));
}

export function PulseLinks({
  layout,
  edges,
  focusId,
}: {
  layout: ReturnType<typeof field>;
  edges: readonly Link[];
  focusId: string | null;
}) {
  const id = useId();
  const clipPathD = useMemo(() => cutouts(layout, edges), [layout, edges]);
  const routed = useMemo(() => {
    const lanes = new Map<string, number>();
    return edges.flatMap((edge) => {
      const a = layout.points.get(edge.from),
        b = layout.points.get(edge.to);
      if (!a || !b || a === b) return [];
      const pair = JSON.stringify([edge.from, edge.to].toSorted());
      const lane = lanes.get(pair) ?? 0;
      lanes.set(pair, lane + 1);
      const arc = pathBetween(a, b, layout, lane);
      if (!arc.d || arc.length < 1) return [];
      const phase = -((a.row * 7 + b.row * 3 + lane * 5 + Math.round(a.x / cell)) % 16) / 16;
      return [{ edge, d: arc.d, phase, bands: edge.active ? pulseBands(arc.length) : [] }];
    });
  }, [layout, edges]);

  return (
    <svg aria-hidden="true" className="yg-pulse-links" width="100%" height="100%" fill="none">
      <defs>
        <pattern
          id={id}
          width={cell * 4}
          height={cell * 4}
          patternUnits="userSpaceOnUse"
          fill="currentColor"
        >
          {lattice}
        </pattern>
        <clipPath id={`${id}-clip`}>
          <path d={clipPathD} clipRule="evenodd" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`} stroke={`url(#${id})`}>
        {routed.map(({ edge, d, phase, bands }) => {
          const near = focusId === edge.from || focusId === edge.to;
          if (!edge.active && !near) return null;
          return (
            <g
              key={edge.id}
              data-muted={focusId !== null && !near}
              style={cssVars({ "--yg-pulse-phase": `${phase}` })}
            >
              <path d={d} strokeWidth={cell} opacity={edge.active ? 0.54 : 0.28} />
              {bands.map(({ name, offset, dash, weight, ink }) => (
                <path
                  key={name}
                  className={`yg-pulse-${name}`}
                  data-edge={name === "wave" ? edge.id : undefined}
                  d={d}
                  strokeWidth={weight}
                  strokeLinecap="round"
                  opacity={ink}
                  pathLength={100}
                  strokeDasharray={`${dash} ${100 - dash}`}
                  strokeDashoffset={offset - 50}
                  style={cssVars({ "--yg-wave-from": offset, "--yg-wave-to": offset - 100 })}
                />
              ))}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
