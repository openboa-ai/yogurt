"use client";
import { type ReactNode, useId, useLayoutEffect, useRef, useState } from "react";
import { isInsideActiveShutter, isInsideOpticalPanelShutter } from "../foundation/bayer-shutter.js";
import { OPTICAL_SWEEP_GLYPHS, QUANTIZE_STEPS, SWEEP_DURATION_MS } from "../foundation/optical.js";
import {
  type DualFace,
  gridCoord,
  type OpticalCell,
  type ServiceOrganicSpec,
} from "./optical-marks.js";
import { renderOpticalOperator } from "./optical-operators.js";

const CELL_WINDOW = 0.18;

interface GridTile {
  readonly path: string;
  readonly cx: number;
  readonly cy: number;
  readonly tStart: number;
  readonly seed: number;
}

const SWEEP_TILES: readonly GridTile[] = Array.from({ length: 11 }, (_, gy) =>
  Array.from({ length: 11 }, (_, gx) => {
    const cx = gridCoord(gx);
    const cy = gridCoord(gy);
    const x = gx === 0 ? 0 : Number((cx - 4.2).toFixed(2));
    const y = gy === 0 ? 0 : Number((cy - 4.2).toFixed(2));
    const xEnd = gx === 10 ? 100 : Number((cx + 4.2).toFixed(2));
    const yEnd = gy === 10 ? 100 : Number((cy + 4.2).toFixed(2));
    const diag = (gx + gy) / 20;
    const jitter = (((gx * 7 + gy * 13 + gx * gy * 3) % 7) - 3) * 0.024;
    const tStart = Math.max(0, Math.min(0.68, diag * 0.64 + jitter));
    return {
      path: `M${x} ${y}H${xEnd}V${yEnd}H${x}Z`,
      cx,
      cy,
      tStart,
      seed: gx * 5 + gy * 11,
    };
  }),
).flat();

const SWEEP_SPAN = Math.max(...SWEEP_TILES.map((tile) => tile.tStart)) + CELL_WINDOW;

export function renderOpticalCell(cell: OpticalCell) {
  const { cx, cy, kind, r, opacity } = cell;
  const key = `${cx}-${cy}-${kind}`;
  switch (kind) {
    case "dot":
      return <circle key={key} cx={cx} cy={cy} r={r} fill="currentColor" fillOpacity={opacity} />;
    case "plus":
      return (
        <path
          key={key}
          d={`M${(cx - r).toFixed(2)} ${cy}H${(cx + r).toFixed(2)}M${cx} ${(cy - r).toFixed(2)}V${(cy + r).toFixed(2)}`}
          stroke="currentColor"
          strokeOpacity={opacity}
          strokeWidth={1.95}
          strokeLinecap="butt"
        />
      );
    case "minus":
      return (
        <path
          key={key}
          d={`M${(cx - r).toFixed(2)} ${cy}H${(cx + r).toFixed(2)}`}
          stroke="currentColor"
          strokeOpacity={opacity}
          strokeWidth={1.95}
          strokeLinecap="butt"
        />
      );
    case "equals":
      return (
        <path
          key={key}
          d={`M${(cx - r).toFixed(2)} ${(cy - 1.35).toFixed(2)}H${(cx + r).toFixed(2)}M${(cx - r).toFixed(2)} ${(cy + 1.35).toFixed(2)}H${(cx + r).toFixed(2)}`}
          stroke="currentColor"
          strokeOpacity={opacity}
          strokeWidth={1.52}
          strokeLinecap="butt"
        />
      );
    case "cross": {
      const d = r * 0.74;
      return (
        <path
          key={key}
          d={`M${(cx - d).toFixed(2)} ${(cy - d).toFixed(2)}L${(cx + d).toFixed(2)} ${(cy + d).toFixed(2)}M${(cx + d).toFixed(2)} ${(cy - d).toFixed(2)}L${(cx - d).toFixed(2)} ${(cy + d).toFixed(2)}`}
          stroke="currentColor"
          strokeOpacity={opacity}
          strokeWidth={1.95}
          strokeLinecap="butt"
        />
      );
    }
  }
}

export function ServiceOrganicLayers({
  spec,
  cutoutMaskId,
}: {
  spec: ServiceOrganicSpec;
  cutoutMaskId: string;
}) {
  const hasCutouts = Boolean(spec.cutouts?.length);
  return (
    <>
      {hasCutouts && (
        <defs>
          <mask id={cutoutMaskId}>
            <rect width="100" height="100" fill="#fff" />
            {spec.cutouts?.map((d) => (
              <path key={d} d={d} fill="#000" />
            ))}
          </mask>
        </defs>
      )}
      <g mask={hasCutouts ? `url(#${cutoutMaskId})` : undefined}>
        {spec.layers.map((layer) =>
          layer.strokeWidth ? (
            <path
              key={layer.name}
              d={layer.path}
              fill="none"
              stroke={layer.colorVar}
              strokeWidth={layer.strokeWidth}
              strokeLinecap={layer.strokeLinecap ?? "butt"}
            />
          ) : (
            <path key={layer.name} d={layer.path} fill={layer.colorVar} />
          ),
        )}
      </g>
    </>
  );
}

export function ServiceSilhouetteMask({ spec }: { spec: ServiceOrganicSpec }) {
  return (
    <>
      <rect width="100" height="100" fill="#000" />
      {spec.layers.map((layer) =>
        layer.strokeWidth ? (
          <path
            key={layer.name}
            d={layer.path}
            fill="none"
            stroke="#fff"
            strokeWidth={layer.strokeWidth}
            strokeLinecap={layer.strokeLinecap ?? "butt"}
          />
        ) : (
          <path key={layer.name} d={layer.path} fill="#fff" />
        ),
      )}
      {spec.cutouts?.map((d) => (
        <path key={d} d={d} fill="#000" />
      ))}
    </>
  );
}

interface SweepState {
  readonly from: DualFace;
  readonly to: DualFace;
  readonly progress: number;
}

export interface DualFaceSweepOptions {
  readonly entrySweep?: boolean;
  readonly entryDelayMs?: number;
  readonly targetRef?: { readonly current: SVGSVGElement | null };
}

function startQuantizedSweep(
  sweep: SweepState,
  target: DualFace,
  onFrame: (state: SweepState | null) => void,
): () => void {
  const direction = target === sweep.to ? 1 : -1;
  const origin = Math.round(sweep.progress * QUANTIZE_STEPS);
  const start = performance.now();
  let lastStep = origin;
  let frame = 0;
  const tick = (now: number) => {
    const elapsed = Math.max(0, now - start);
    const step = origin + direction * Math.floor((elapsed * QUANTIZE_STEPS) / SWEEP_DURATION_MS);
    if (step !== lastStep) {
      if (step <= 0 || step >= QUANTIZE_STEPS) {
        onFrame(null);
        return;
      }
      lastStep = step;
      onFrame({ ...sweep, progress: step / QUANTIZE_STEPS });
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

function observeEntryVisibility(
  node: SVGSVGElement | null,
  onVisible: () => void,
): (() => void) | null {
  if (!node || typeof IntersectionObserver === "undefined") {
    onVisible();
    return null;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        onVisible();
      }
    },
    { threshold: 0.15 },
  );
  observer.observe(node);
  return () => observer.disconnect();
}

function scheduleSweep(
  sweep: SweepState,
  face: DualFace,
  entry: DualFaceSweepOptions | undefined,
  setSweep: (next: SweepState | null) => void,
): () => void {
  const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const node = entry?.targetRef?.current ?? null;
  let timer = 0;
  let stopObserver: (() => void) | null = null;
  let stopFrame: (() => void) | null = null;
  let stopped = false;

  function cancel() {
    stopped = true;
    media?.removeEventListener("change", settle);
    window.clearTimeout(timer);
    stopObserver?.();
    stopFrame?.();
  }
  function settle() {
    cancel();
    setSweep(null);
  }
  function play() {
    if (stopped) return;
    if (media?.matches || isInsideActiveShutter(node)) {
      settle();
      return;
    }
    stopFrame = startQuantizedSweep(sweep, face, (next) => {
      if (next) setSweep(next);
      else settle();
    });
  }
  function enter() {
    if (stopped) return;
    if (isInsideActiveShutter(node)) {
      settle();
      return;
    }
    timer = window.setTimeout(play, entry?.entryDelayMs);
  }

  if (media?.matches || isInsideOpticalPanelShutter(node)) {
    settle();
    return cancel;
  }
  media?.addEventListener("change", settle);
  setSweep(sweep);
  if (entry) stopObserver = observeEntryVisibility(node, enter);
  else play();
  return cancel;
}

function sweepFromVisibleFace(current: SweepState | null, face: DualFace): SweepState | null {
  if (!current) {
    return { from: face === "geometric" ? "organic" : "geometric", to: face, progress: 0 };
  }
  return current.progress === 0 && current.from === face ? null : current;
}

export function useDualFaceSweep(
  face: DualFace,
  sweepNonce?: number,
  options?: DualFaceSweepOptions,
): SweepState | null {
  const entrySweep = options?.entrySweep ?? face === "geometric";
  const entryDelayMs = options?.entryDelayMs ?? 340;
  const targetRef = options?.targetRef;
  const previous = useRef({ face, sweepNonce, initial: true });
  const [sweep, setSweep] = useState<SweepState | null>(null);
  const visible = useRef<SweepState | null>(null);
  useLayoutEffect(() => {
    visible.current = sweep;
  }, [sweep]);

  useLayoutEffect(() => {
    const prior = previous.current;
    const changed = prior.face !== face;
    const replay = sweepNonce !== undefined && prior.sweepNonce !== sweepNonce;
    const requested = changed || replay;
    const initial = prior.initial && !requested;
    const request = { face, sweepNonce, initial: initial && entrySweep };
    previous.current = request;
    if (!initial && !requested && !visible.current) return;
    const start = sweepFromVisibleFace(visible.current, face);
    if ((initial && !entrySweep) || !start) {
      setSweep(null);
      return;
    }
    const entry = initial ? { entryDelayMs, targetRef } : undefined;
    return scheduleSweep(start, face, entry, (next) => {
      request.initial = initial && next?.progress === 0;
      setSweep(next);
    });
  }, [face, sweepNonce, entrySweep, entryDelayMs, targetRef]);

  return sweep;
}

function partitionSweepTiles(progress: number) {
  let aheadTiles = "";
  let behindTiles = "";
  const shutterTiles: { readonly tile: GridTile; readonly tick: number }[] = [];
  for (const tile of SWEEP_TILES) {
    const local = (progress - tile.tStart) / CELL_WINDOW;
    if (local < 0) {
      aheadTiles += tile.path;
    } else if (local >= 1) {
      behindTiles += tile.path;
    } else {
      shutterTiles.push({ tile, tick: Math.min(3, Math.floor(local * 4)) });
    }
  }
  return { aheadTiles, behindTiles, shutterTiles };
}

function renderShutterTile(tile: GridTile, tick: number, toFace: DualFace) {
  const glyphIndex =
    (tile.seed + tick * 3 + (toFace === "geometric" ? 1 : 5)) % OPTICAL_SWEEP_GLYPHS.length;
  const glyph = OPTICAL_SWEEP_GLYPHS[glyphIndex] ?? "+";
  const opacity = tick === 0 ? 0.88 : tick === 1 ? 0.92 : tick === 2 ? 0.65 : 0.42;
  return renderOpticalOperator(glyph, tile.cx, tile.cy, "currentColor", opacity);
}

export function DualFaceSweepGroup({
  face,
  sweep,
  organic,
  geometric,
  silhouetteMask,
}: {
  face: DualFace;
  sweep: SweepState | null;
  organic: ReactNode;
  geometric: ReactNode;
  silhouetteMask: ReactNode;
}) {
  const uid = useId();
  if (!sweep) {
    return <>{face === "geometric" ? geometric : organic}</>;
  }
  if (sweep.progress <= 0) {
    return <>{sweep.from === "geometric" ? geometric : organic}</>;
  }

  const { aheadTiles, behindTiles, shutterTiles } = partitionSweepTiles(
    sweep.progress * SWEEP_SPAN,
  );
  const behindFace = sweep.to === "geometric" ? geometric : organic;
  const aheadFace = sweep.from === "geometric" ? geometric : organic;

  const behindMaskId = `${uid}-bh`;
  const aheadMaskId = `${uid}-ah`;
  const silId = `${uid}-sil`;

  return (
    <>
      <defs>
        <mask id={aheadMaskId} shapeRendering="crispEdges">
          <rect width="100" height="100" fill="#000" />
          <path d={aheadTiles} fill="#fff" />
        </mask>
        <mask id={behindMaskId} shapeRendering="crispEdges">
          <rect width="100" height="100" fill="#000" />
          <path d={behindTiles} fill="#fff" />
        </mask>
        <mask id={silId}>{silhouetteMask}</mask>
      </defs>
      {aheadTiles.length > 0 && <g mask={`url(#${aheadMaskId})`}>{aheadFace}</g>}
      {behindTiles.length > 0 && <g mask={`url(#${behindMaskId})`}>{behindFace}</g>}
      {shutterTiles.length > 0 && (
        <g mask={`url(#${silId})`} className="yg-mark-sweep-band">
          {shutterTiles.map(({ tile, tick }) => renderShutterTile(tile, tick, sweep.to))}
        </g>
      )}
    </>
  );
}
