"use client";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import {
  type DualFace,
  gridCoord,
  OPTICAL_SWEEP_GLYPHS,
  type OpticalCell,
  type ServiceOrganicSpec,
} from "./optical-marks.js";
import { renderOpticalOperator } from "./optical-operators.js";

const SWEEP_DURATION_MS = 460;
const CELL_WINDOW = 0.18;
const QUANTIZE_STEPS = 32;

interface GridTile {
  readonly gx: number;
  readonly gy: number;
  readonly cx: number;
  readonly cy: number;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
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
      gx,
      gy,
      cx,
      cy,
      x,
      y,
      w: Number((xEnd - x).toFixed(2)),
      h: Number((yEnd - y).toFixed(2)),
      tStart,
      seed: gx * 5 + gy * 11,
    };
  }),
).flat();

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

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
  from: DualFace,
  to: DualFace,
  onFrame: (state: SweepState | null) => void,
): () => void {
  let frame = 0;
  let lastBucket = -1;
  const start = performance.now();
  const tick = (now: number) => {
    const linear = Math.min(1, (now - start) / SWEEP_DURATION_MS);
    if (linear >= 1) {
      onFrame(null);
      return;
    }
    const bucket = Math.floor(linear * QUANTIZE_STEPS);
    if (bucket !== lastBucket) {
      lastBucket = bucket;
      const raw = (bucket + 0.5) / QUANTIZE_STEPS;
      const eased = 1 - (1 - raw) ** 1.45;
      onFrame({ from, to, progress: eased });
    }
    frame = requestAnimationFrame(tick);
  };
  onFrame({ from, to, progress: 0.02 });
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

function shouldRunEntrySweep(face: DualFace, options?: DualFaceSweepOptions): boolean {
  if (typeof window === "undefined" || prefersReducedMotion()) return false;
  return options?.entrySweep ?? face === "geometric";
}

function observeEntryVisibility(
  node: SVGSVGElement | null,
  onVisible: () => void,
): (() => void) | null {
  if (!node || typeof IntersectionObserver === "undefined") {
    onVisible();
    return null;
  }
  const rect = node.getBoundingClientRect();
  if (rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0) {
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

export function useDualFaceSweep(
  face: DualFace,
  sweepNonce?: number,
  options?: DualFaceSweepOptions,
): SweepState | null {
  const entrySweepOption = options?.entrySweep;
  const entryDelayMs = options?.entryDelayMs ?? 340;
  const targetRef = options?.targetRef;
  const prevFaceRef = useRef<DualFace>(face);
  const prevNonceRef = useRef<number | undefined>(sweepNonce);
  const entryDoneRef = useRef(false);
  const [sweep, setSweep] = useState<SweepState | null>(null);

  useEffect(() => {
    if (entryDoneRef.current) return;
    if (!shouldRunEntrySweep(face, { entrySweep: entrySweepOption })) {
      entryDoneRef.current = true;
      return;
    }
    const fromFace: DualFace = face === "geometric" ? "organic" : "geometric";
    setSweep({ from: fromFace, to: face, progress: -1 });
    let timerId = 0;
    let stopSweep: (() => void) | null = null;
    let started = false;

    const trigger = () => {
      if (started || entryDoneRef.current) return;
      started = true;
      timerId = window.setTimeout(() => {
        if (entryDoneRef.current) return;
        entryDoneRef.current = true;
        stopSweep = startQuantizedSweep(fromFace, face, setSweep);
      }, entryDelayMs);
    };

    const stopObserver = observeEntryVisibility(targetRef?.current ?? null, trigger);
    return () => {
      stopObserver?.();
      if (timerId) window.clearTimeout(timerId);
      stopSweep?.();
    };
  }, [entrySweepOption, entryDelayMs, face, targetRef]);

  useEffect(() => {
    const faceChanged = prevFaceRef.current !== face;
    const nonceChanged = sweepNonce !== undefined && prevNonceRef.current !== sweepNonce;
    const fromFace: DualFace = faceChanged
      ? prevFaceRef.current
      : face === "organic"
        ? "geometric"
        : "organic";
    prevFaceRef.current = face;
    prevNonceRef.current = sweepNonce;

    if (!faceChanged && !nonceChanged) return;
    entryDoneRef.current = true;
    if (prefersReducedMotion()) {
      setSweep(null);
      return;
    }
    return startQuantizedSweep(fromFace, face, setSweep);
  }, [face, sweepNonce]);

  return sweep;
}

function partitionSweepTiles(progress: number) {
  const aheadTiles: GridTile[] = [];
  const behindTiles: GridTile[] = [];
  const shutterTiles: { readonly tile: GridTile; readonly tick: number }[] = [];
  for (const tile of SWEEP_TILES) {
    const local = (progress - tile.tStart) / CELL_WINDOW;
    if (local < 0) {
      aheadTiles.push(tile);
    } else if (local >= 1) {
      behindTiles.push(tile);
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
  const color = tick === 0 ? "var(--yg-brand)" : "currentColor";
  const opacity = tick === 0 ? 0.88 : tick === 1 ? 0.92 : tick === 2 ? 0.65 : 0.42;
  return renderOpticalOperator(glyph, tile.cx, tile.cy, color, opacity);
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

  const { aheadTiles, behindTiles, shutterTiles } = partitionSweepTiles(sweep.progress);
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
          {aheadTiles.map((t) => (
            <rect key={`${t.gx}-${t.gy}`} x={t.x} y={t.y} width={t.w} height={t.h} fill="#fff" />
          ))}
        </mask>
        <mask id={behindMaskId} shapeRendering="crispEdges">
          <rect width="100" height="100" fill="#000" />
          {behindTiles.map((t) => (
            <rect key={`${t.gx}-${t.gy}`} x={t.x} y={t.y} width={t.w} height={t.h} fill="#fff" />
          ))}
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
