"use client";
import {
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  LivingCultureAvatar
} from "./chunk-D3PU3MW2.js";
import {
  words
} from "./chunk-5GJUJT3P.js";
import {
  Inline,
  OPTICAL_SWEEP_GLYPHS,
  QUANTIZE_STEPS,
  SWEEP_DURATION_MS,
  describeOpticalOperator
} from "./chunk-FVLOSTPX.js";

// packages/web/src/identity/optical-marks.ts
var OPENBOA_GEOMETRIC_BEADS = [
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
  [73.85, 89.75, 1.45, 0.34]
];
var GRID_ORIGIN = 10.25;
var GRID_PITCH = 7.95;
function gridCoord(index) {
  return Number((GRID_ORIGIN + index * GRID_PITCH).toFixed(2));
}
function compileOpticalGrid(rows, legend) {
  const cells = [];
  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y];
    if (!row) continue;
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x];
      if (!ch || ch === ".") continue;
      const spec = legend[ch];
      if (!spec) continue;
      cells.push({
        cx: gridCoord(x),
        cy: gridCoord(y),
        kind: spec[0],
        r: spec[1],
        opacity: spec[2]
      });
    }
  }
  return cells;
}
var SERVICE_OPTICAL_CELLS = {
  yogurt: compileOpticalGrid(
    [
      "...........",
      ".......AA..",
      "......AA...",
      "..AAAA.....",
      ".MMMMMMMMM.",
      "..BBBBBBB..",
      "..BBBBBBB..",
      "..BBBBBBB..",
      "...BBBBB...",
      "...bbbbb...",
      "..........."
    ],
    {
      B: ["dot", 2.25, 1],
      b: ["dot", 1.75, 0.56],
      M: ["minus", 2.75, 0.72],
      A: ["plus", 2.55, 0.88]
    }
  ),
  sourdough: compileOpticalGrid(
    [
      "...........",
      "...........",
      "...bbbbb...",
      "..bB.B.BB..",
      ".bB.B.BBBb.",
      ".B.B.BBBBb.",
      ".BBBBBBBBB.",
      ".BBBBBBBBB.",
      ".bBBBBBBBb.",
      "...........",
      "..........."
    ],
    {
      B: ["dot", 2.25, 1],
      b: ["plus", 2.15, 0.54]
    }
  ),
  meatball: compileOpticalGrid(
    [
      "...........",
      "......AA...",
      "...GGG.A...",
      "..GGGGGGG..",
      ".GGGGGGGGG.",
      ".GG.GGG.GG.",
      ".mMMMMMMMm.",
      ".mMMMMMMMm.",
      "..mMMMMMm..",
      "...mmmmm...",
      "..........."
    ],
    {
      G: ["plus", 2.45, 1],
      M: ["dot", 1.85, 0.54],
      m: ["dot", 1.45, 0.34],
      A: ["cross", 2.35, 0.92]
    }
  ),
  coffee: compileOpticalGrid(
    [
      "....S......",
      ".....S.....",
      "....S......",
      "...........",
      "..BBBBBB...",
      "..AAAAAA.HH",
      "..BBBBBB..H",
      "..BBBBBB..H",
      "..BBBBBB.HH",
      "...bBBb....",
      "..........."
    ],
    {
      B: ["dot", 2.25, 1],
      b: ["dot", 1.75, 0.54],
      A: ["equals", 2.65, 0.82],
      H: ["dot", 1.9, 0.76],
      S: ["plus", 2.2, 0.62]
    }
  )
};
var SERVICE_ORGANIC_SPECS = {
  yogurt: {
    layers: [
      {
        name: "peel",
        colorVar: "var(--boa-color-sage-400)",
        path: "M 22 31 C 22 28.5, 24 27, 27 27 L 54 27 C 61 27, 65 23, 70 17.5 C 73.5 13.8, 79 14.5, 81 18.5 C 83 22.5, 80 28.5, 73 31 L 22 31 Z"
      },
      {
        name: "cup",
        colorVar: "var(--boa-color-teal-400)",
        path: "M 21 38 L 79 38 L 73 79 C 72.2 84.2, 68 88, 62.5 88 L 37.5 88 C 32 88, 27.8 84.2, 27 79 L 21 38 Z"
      },
      {
        name: "rim",
        colorVar: "var(--boa-color-teal-100)",
        path: "M 21 30 L 79 30 C 81.8 30, 84 32.2, 84 35 C 84 37.8, 81.8 40, 79 40 L 21 40 C 18.2 40, 16 37.8, 16 35 C 16 32.2, 18.2 30, 21 30 Z"
      }
    ]
  },
  sourdough: {
    cutouts: [
      "M 38 30 L 45 30 L 36 50 C 35 52, 32.5 52.2, 31.4 50.6 C 30.5 49.3, 30.8 47.6, 31.6 46 L 38 30 Z",
      "M 57 30 L 64 30 L 55 50 C 54 52, 51.5 52.2, 50.4 50.6 C 49.5 49.3, 49.8 47.6, 50.6 46 L 57 30 Z"
    ],
    layers: [
      {
        name: "boule",
        colorVar: "var(--boa-color-ochre-400)",
        path: "M 12 66 C 12 40, 27 25, 50 25 C 73 25, 88 40, 88 66 C 88 76, 81 82, 71 82 L 29 82 C 19 82, 12 76, 12 66 Z"
      }
    ]
  },
  meatball: {
    layers: [
      {
        name: "body",
        colorVar: "var(--boa-color-terracotta-300)",
        path: "M 50 18 C 69 18, 84 31, 84 52 C 84 72, 69 86, 50 86 C 31 86, 16 72, 16 52 C 16 31, 31 18, 50 18 Z"
      },
      {
        name: "glaze",
        colorVar: "var(--boa-color-terracotta-500)",
        path: "M 22 39 C 28 26, 38 18, 50 18 C 62 18, 72 26, 78 39 C 73 43.5, 67 44, 62 40.5 C 57 37, 52 38, 48 42 C 43 46.5, 36 46, 31 41.5 C 27 38, 24 38, 22 39 Z"
      },
      {
        name: "leaf",
        colorVar: "var(--boa-color-sage-400)",
        path: "M 53 23 C 56 13, 66 10, 74 14 C 71 23, 62 27, 53 23 Z"
      }
    ]
  },
  coffee: {
    layers: [
      {
        name: "steam",
        colorVar: "var(--boa-color-ochre-400)",
        path: "M 44 31 C 40 26, 40 21, 44 16 C 46.5 13, 46.5 10.5, 44.5 8 C 49.5 10.5, 51.5 15, 48.5 20 C 46 24, 46 27.5, 44 31 Z"
      },
      {
        name: "handle",
        colorVar: "currentColor",
        strokeWidth: 7.5,
        strokeLinecap: "round",
        path: "M 69 44 L 76 44 C 82.5 44, 87 48.8, 87 55.5 C 87 62.2, 82.5 67, 76 67 L 69 67"
      },
      {
        name: "mug",
        colorVar: "currentColor",
        path: "M 18 39 C 18 37.3, 19.3 36, 21 36 L 68 36 C 69.7 36, 71 37.3, 71 39 L 71 67 C 71 78, 62 86, 51 86 L 38 86 C 27 86, 18 78, 18 67 Z"
      },
      {
        name: "collar",
        colorVar: "var(--boa-color-ochre-400)",
        path: "M 18 45 L 71 45 L 71 52 L 18 52 Z"
      }
    ]
  }
};

// packages/web/src/identity/openboa-signature.tsx
import { useId as useId2, useRef as useRef2 } from "react";

// packages/web/src/identity/dual-face-mark.tsx
import { useId, useLayoutEffect, useRef, useState } from "react";

// packages/web/src/identity/optical-operators.tsx
import { jsx } from "react/jsx-runtime";
function renderOpticalOperator(glyph, cx, cy, color, opacity, r = 2.65, keyOverride) {
  const key = keyOverride ?? `${cx}-${cy}-${glyph}`;
  const spec = describeOpticalOperator(glyph, cx, cy, r);
  if (spec.kind === "dot") {
    return /* @__PURE__ */ jsx("circle", { cx, cy, r: spec.r, fill: color, fillOpacity: opacity }, key);
  }
  if (spec.kind === "rect") {
    return /* @__PURE__ */ jsx(
      "rect",
      {
        x: spec.rectX,
        y: spec.rectY,
        width: spec.rectW,
        height: spec.rectH,
        rx: spec.rectRx,
        fill: "none",
        stroke: color,
        strokeOpacity: opacity,
        strokeWidth: spec.strokeWidth
      },
      key
    );
  }
  return /* @__PURE__ */ jsx(
    "path",
    {
      d: spec.d,
      fill: "none",
      stroke: color,
      strokeOpacity: opacity,
      strokeWidth: spec.strokeWidth,
      strokeLinecap: "butt"
    },
    key
  );
}

// packages/web/src/identity/dual-face-mark.tsx
import { Fragment, jsx as jsx2, jsxs } from "react/jsx-runtime";
var CELL_WINDOW = 0.18;
var SWEEP_TILES = Array.from(
  { length: 11 },
  (_, gy) => Array.from({ length: 11 }, (_2, gx) => {
    const cx = gridCoord(gx);
    const cy = gridCoord(gy);
    const x = gx === 0 ? 0 : Number((cx - 4.2).toFixed(2));
    const y = gy === 0 ? 0 : Number((cy - 4.2).toFixed(2));
    const xEnd = gx === 10 ? 100 : Number((cx + 4.2).toFixed(2));
    const yEnd = gy === 10 ? 100 : Number((cy + 4.2).toFixed(2));
    const diag = (gx + gy) / 20;
    const jitter = ((gx * 7 + gy * 13 + gx * gy * 3) % 7 - 3) * 0.024;
    const tStart = Math.max(0, Math.min(0.68, diag * 0.64 + jitter));
    return {
      path: `M${x} ${y}H${xEnd}V${yEnd}H${x}Z`,
      cx,
      cy,
      tStart,
      seed: gx * 5 + gy * 11
    };
  })
).flat();
var SWEEP_SPAN = Math.max(...SWEEP_TILES.map((tile) => tile.tStart)) + CELL_WINDOW;
function renderOpticalCell(cell) {
  const { cx, cy, kind, r, opacity } = cell;
  const key = `${cx}-${cy}-${kind}`;
  switch (kind) {
    case "dot":
      return /* @__PURE__ */ jsx2("circle", { cx, cy, r, fill: "currentColor", fillOpacity: opacity }, key);
    case "plus":
      return /* @__PURE__ */ jsx2(
        "path",
        {
          d: `M${(cx - r).toFixed(2)} ${cy}H${(cx + r).toFixed(2)}M${cx} ${(cy - r).toFixed(2)}V${(cy + r).toFixed(2)}`,
          stroke: "currentColor",
          strokeOpacity: opacity,
          strokeWidth: 1.95,
          strokeLinecap: "butt"
        },
        key
      );
    case "minus":
      return /* @__PURE__ */ jsx2(
        "path",
        {
          d: `M${(cx - r).toFixed(2)} ${cy}H${(cx + r).toFixed(2)}`,
          stroke: "currentColor",
          strokeOpacity: opacity,
          strokeWidth: 1.95,
          strokeLinecap: "butt"
        },
        key
      );
    case "equals":
      return /* @__PURE__ */ jsx2(
        "path",
        {
          d: `M${(cx - r).toFixed(2)} ${(cy - 1.35).toFixed(2)}H${(cx + r).toFixed(2)}M${(cx - r).toFixed(2)} ${(cy + 1.35).toFixed(2)}H${(cx + r).toFixed(2)}`,
          stroke: "currentColor",
          strokeOpacity: opacity,
          strokeWidth: 1.52,
          strokeLinecap: "butt"
        },
        key
      );
    case "cross": {
      const d = r * 0.74;
      return /* @__PURE__ */ jsx2(
        "path",
        {
          d: `M${(cx - d).toFixed(2)} ${(cy - d).toFixed(2)}L${(cx + d).toFixed(2)} ${(cy + d).toFixed(2)}M${(cx + d).toFixed(2)} ${(cy - d).toFixed(2)}L${(cx - d).toFixed(2)} ${(cy + d).toFixed(2)}`,
          stroke: "currentColor",
          strokeOpacity: opacity,
          strokeWidth: 1.95,
          strokeLinecap: "butt"
        },
        key
      );
    }
  }
}
function ServiceOrganicLayers({
  spec,
  cutoutMaskId
}) {
  const hasCutouts = Boolean(spec.cutouts?.length);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    hasCutouts && /* @__PURE__ */ jsx2("defs", { children: /* @__PURE__ */ jsxs("mask", { id: cutoutMaskId, children: [
      /* @__PURE__ */ jsx2("rect", { width: "100", height: "100", fill: "#fff" }),
      spec.cutouts?.map((d) => /* @__PURE__ */ jsx2("path", { d, fill: "#000" }, d))
    ] }) }),
    /* @__PURE__ */ jsx2("g", { mask: hasCutouts ? `url(#${cutoutMaskId})` : void 0, children: spec.layers.map(
      (layer) => layer.strokeWidth ? /* @__PURE__ */ jsx2(
        "path",
        {
          d: layer.path,
          fill: "none",
          stroke: layer.colorVar,
          strokeWidth: layer.strokeWidth,
          strokeLinecap: layer.strokeLinecap ?? "butt"
        },
        layer.name
      ) : /* @__PURE__ */ jsx2("path", { d: layer.path, fill: layer.colorVar }, layer.name)
    ) })
  ] });
}
function ServiceSilhouetteMask({ spec }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx2("rect", { width: "100", height: "100", fill: "#000" }),
    spec.layers.map(
      (layer) => layer.strokeWidth ? /* @__PURE__ */ jsx2(
        "path",
        {
          d: layer.path,
          fill: "none",
          stroke: "#fff",
          strokeWidth: layer.strokeWidth,
          strokeLinecap: layer.strokeLinecap ?? "butt"
        },
        layer.name
      ) : /* @__PURE__ */ jsx2("path", { d: layer.path, fill: "#fff" }, layer.name)
    ),
    spec.cutouts?.map((d) => /* @__PURE__ */ jsx2("path", { d, fill: "#000" }, d))
  ] });
}
function startQuantizedSweep(sweep, target, onFrame) {
  const direction = target === sweep.to ? 1 : -1;
  const origin = Math.round(sweep.progress * QUANTIZE_STEPS);
  const start = performance.now();
  let lastStep = origin;
  let frame = 0;
  const tick = (now) => {
    const elapsed = Math.max(0, now - start);
    const step = origin + direction * Math.floor(elapsed * QUANTIZE_STEPS / SWEEP_DURATION_MS);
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
function observeEntryVisibility(node, onVisible) {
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
    { threshold: 0.15 }
  );
  observer.observe(node);
  return () => observer.disconnect();
}
function scheduleSweep(sweep, face, entry, setSweep) {
  const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const node = entry?.targetRef?.current ?? null;
  let timer = 0;
  let stopObserver = null;
  let stopFrame = null;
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
    if (media?.matches || node?.closest(".yg-causal-shutter[data-sweeping]")) {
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
    if (node?.closest(".yg-causal-shutter[data-sweeping]")) {
      settle();
      return;
    }
    timer = window.setTimeout(play, entry?.entryDelayMs);
  }
  if (media?.matches || node?.closest('[role="tabpanel"] .yg-causal-shutter[data-mode="optical"]')) {
    settle();
    return cancel;
  }
  media?.addEventListener("change", settle);
  setSweep(sweep);
  if (entry) stopObserver = observeEntryVisibility(node, enter);
  else play();
  return cancel;
}
function sweepFromVisibleFace(current, face) {
  if (!current) {
    return { from: face === "geometric" ? "organic" : "geometric", to: face, progress: 0 };
  }
  return current.progress === 0 && current.from === face ? null : current;
}
function useDualFaceSweep(face, sweepNonce, options) {
  const entrySweep = options?.entrySweep ?? face === "geometric";
  const entryDelayMs = options?.entryDelayMs ?? 340;
  const targetRef = options?.targetRef;
  const previous = useRef({ face, sweepNonce, initial: true });
  const [sweep, setSweep] = useState(null);
  const visible = useRef(null);
  useLayoutEffect(() => {
    visible.current = sweep;
  }, [sweep]);
  useLayoutEffect(() => {
    const prior = previous.current;
    const changed = prior.face !== face;
    const replay = sweepNonce !== void 0 && prior.sweepNonce !== sweepNonce;
    const requested = changed || replay;
    const initial = prior.initial && !requested;
    const request = { face, sweepNonce, initial: initial && entrySweep };
    previous.current = request;
    if (!initial && !requested && !visible.current) return;
    const start = sweepFromVisibleFace(visible.current, face);
    if (initial && !entrySweep || !start) {
      setSweep(null);
      return;
    }
    const entry = initial ? { entryDelayMs, targetRef } : void 0;
    return scheduleSweep(start, face, entry, (next) => {
      request.initial = initial && next?.progress === 0;
      setSweep(next);
    });
  }, [face, sweepNonce, entrySweep, entryDelayMs, targetRef]);
  return sweep;
}
function partitionSweepTiles(progress) {
  let aheadTiles = "";
  let behindTiles = "";
  const shutterTiles = [];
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
function renderShutterTile(tile, tick, toFace) {
  const glyphIndex = (tile.seed + tick * 3 + (toFace === "geometric" ? 1 : 5)) % OPTICAL_SWEEP_GLYPHS.length;
  const glyph = OPTICAL_SWEEP_GLYPHS[glyphIndex] ?? "+";
  const opacity = tick === 0 ? 0.88 : tick === 1 ? 0.92 : tick === 2 ? 0.65 : 0.42;
  return renderOpticalOperator(glyph, tile.cx, tile.cy, "currentColor", opacity);
}
function DualFaceSweepGroup({
  face,
  sweep,
  organic,
  geometric,
  silhouetteMask
}) {
  const uid = useId();
  if (!sweep) {
    return /* @__PURE__ */ jsx2(Fragment, { children: face === "geometric" ? geometric : organic });
  }
  if (sweep.progress <= 0) {
    return /* @__PURE__ */ jsx2(Fragment, { children: sweep.from === "geometric" ? geometric : organic });
  }
  const { aheadTiles, behindTiles, shutterTiles } = partitionSweepTiles(
    sweep.progress * SWEEP_SPAN
  );
  const behindFace = sweep.to === "geometric" ? geometric : organic;
  const aheadFace = sweep.from === "geometric" ? geometric : organic;
  const behindMaskId = `${uid}-bh`;
  const aheadMaskId = `${uid}-ah`;
  const silId = `${uid}-sil`;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsxs("mask", { id: aheadMaskId, shapeRendering: "crispEdges", children: [
        /* @__PURE__ */ jsx2("rect", { width: "100", height: "100", fill: "#000" }),
        /* @__PURE__ */ jsx2("path", { d: aheadTiles, fill: "#fff" })
      ] }),
      /* @__PURE__ */ jsxs("mask", { id: behindMaskId, shapeRendering: "crispEdges", children: [
        /* @__PURE__ */ jsx2("rect", { width: "100", height: "100", fill: "#000" }),
        /* @__PURE__ */ jsx2("path", { d: behindTiles, fill: "#fff" })
      ] }),
      /* @__PURE__ */ jsx2("mask", { id: silId, children: silhouetteMask })
    ] }),
    aheadTiles.length > 0 && /* @__PURE__ */ jsx2("g", { mask: `url(#${aheadMaskId})`, children: aheadFace }),
    behindTiles.length > 0 && /* @__PURE__ */ jsx2("g", { mask: `url(#${behindMaskId})`, children: behindFace }),
    shutterTiles.length > 0 && /* @__PURE__ */ jsx2("g", { mask: `url(#${silId})`, className: "yg-mark-sweep-band", children: shutterTiles.map(({ tile, tick }) => renderShutterTile(tile, tick, sweep.to)) })
  ] });
}

// packages/web/src/identity/openboa-signature.tsx
import { Fragment as Fragment2, jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
var OPENBOA_WORDMARK_PATH = "M36.181 72.4Q29.061 72.4 22.551 69.9Q16.041 67.4 10.951 62.7Q5.861 58 2.93 51.3Q0 44.6 0 36.2Q0 27.8 2.93 21.1Q5.861 14.4 10.951 9.7Q16.041 5 22.551 2.5Q29.061 0 36.181 0Q43.341 0 49.88 2.5Q56.42 5 61.51 9.7Q66.6 14.4 69.56 21.1Q72.52 27.8 72.52 36.2Q72.52 44.6 69.56 51.3Q66.6 58 61.51 62.7Q56.42 67.4 49.88 69.9Q43.341 72.4 36.181 72.4ZM36.181 59.18Q41.361 59.18 46.261 56.68Q51.161 54.18 54.311 49.07Q57.461 43.959 57.461 36.2Q57.461 28.341 54.28 23.23Q51.1 18.12 46.2 15.65Q41.3 13.18 36.181 13.18Q31.1 13.18 26.23 15.65Q21.361 18.12 18.211 23.23Q15.061 28.341 15.061 36.2Q15.061 43.959 18.18 49.07Q21.3 54.18 26.17 56.68Q31.041 59.18 36.181 59.18ZM78.071 93.2L78.071 21.6L92.451 21.6L92.451 28.38Q95.051 24.441 99.341 22.42Q103.631 20.4 108.49 20.4Q115.331 20.4 120.391 23.81Q125.451 27.22 128.261 33.07Q131.071 38.92 131.071 46.259Q131.071 53.42 128.331 59.39Q125.59 65.359 120.531 68.88Q115.471 72.4 108.49 72.4Q103.151 72.4 98.971 70.22Q94.791 68.041 92.49 64.52L92.49 93.2ZM104.371 59.82Q107.951 59.82 110.651 58.04Q113.351 56.259 114.87 53.19Q116.39 50.12 116.39 46.259Q116.39 41.92 114.72 38.97Q113.051 36.02 110.331 34.5Q107.61 32.98 104.371 32.98Q100.99 32.98 98.29 34.64Q95.59 36.3 93.99 39.32Q92.39 42.341 92.39 46.4Q92.39 50.2 93.91 53.27Q95.431 56.339 98.16 58.08Q100.89 59.82 104.371 59.82ZM159.931 72.4Q152.67 72.4 146.93 69.27Q141.19 66.141 137.85 60.3Q134.511 54.459 134.511 46.4Q134.511 38.141 137.83 32.341Q141.15 26.541 146.91 23.47Q152.67 20.4 159.931 20.4Q167.331 20.4 172.94 23.51Q178.55 26.62 181.76 32.25Q184.97 37.88 184.97 45.48Q184.97 46.6 184.9 47.79Q184.831 48.98 184.631 50.141L148.911 50.141Q149.211 53.7 150.7 56.02Q152.19 58.341 154.54 59.49Q156.89 60.639 159.511 60.639Q162.65 60.639 164.87 59.32Q167.09 58 168.35 55.259L183.731 55.259Q182.511 59.841 179.29 63.76Q176.07 67.68 171.2 70.04Q166.331 72.4 159.931 72.4ZM148.95 41.58L170.15 41.58Q170.111 37.12 167.071 34.58Q164.031 32.041 159.65 32.041Q155.611 32.041 152.65 34.47Q149.69 36.9 148.95 41.58ZM189.121 71.2L189.121 21.6L203.44 21.6L203.44 27.52Q206.1 23.841 210.061 22.12Q214.021 20.4 218.54 20.4Q227.56 20.4 232.64 26.19Q237.721 31.98 237.721 41.88L237.721 71.2L223.46 71.2L223.46 43.7Q223.46 38.641 220.94 35.551Q218.419 32.461 213.46 32.461Q208.56 32.461 206 35.61Q203.44 38.759 203.44 43.7L203.44 71.2ZM245.82 71.2L245.82 1.2L273.281 1.2Q284.599 1.2 290.349 6.11Q296.099 11.02 296.099 18.98Q296.099 24.78 293.449 28.28Q290.799 31.78 286.72 33.759Q289.799 35 292.66 37.63Q295.52 40.259 297.41 43.84Q299.299 47.42 299.299 51.559Q299.299 57 296.51 61.47Q293.72 65.941 288.5 68.57Q283.281 71.2 275.999 71.2ZM260.42 58.739L275.399 58.739Q280.32 58.739 282.41 56.409Q284.499 54.08 284.499 49.959Q284.499 45.9 282.349 43.57Q280.199 41.241 275.199 41.241L260.42 41.241ZM260.42 28.659L271.999 28.659Q276.981 28.659 279.06 26.87Q281.14 25.08 281.14 21.08Q281.14 17.4 279.14 15.53Q277.14 13.661 271.86 13.661L260.42 13.661ZM328.189 72.4Q320.871 72.4 314.96 69.27Q309.05 66.141 305.6 60.3Q302.15 54.459 302.15 46.4Q302.15 38.42 305.64 32.6Q309.13 26.78 315.11 23.59Q321.089 20.4 328.471 20.4Q336.271 20.4 342.171 23.71Q348.071 27.02 351.43 32.85Q354.789 38.68 354.789 46.4Q354.789 54.141 351.33 60.01Q347.871 65.88 341.89 69.14Q335.91 72.4 328.189 72.4ZM328.33 59.92Q331.91 59.92 334.53 58.14Q337.15 56.359 338.64 53.24Q340.13 50.12 340.13 46.259Q340.13 41.92 338.52 38.95Q336.91 35.98 334.24 34.46Q331.571 32.941 328.33 32.941Q324.91 32.941 322.26 34.6Q319.61 36.259 318.11 39.28Q316.61 42.3 316.61 46.4Q316.61 50.38 318.12 53.45Q319.63 56.52 322.27 58.22Q324.91 59.92 328.33 59.92ZM374.689 72.4Q370.35 72.4 366.61 70.63Q362.869 68.859 360.579 65.509Q358.289 62.159 358.289 57.441Q358.289 51.941 361.11 48.47Q363.93 45 368.74 43.36Q373.55 41.72 379.389 41.72L390.83 41.72Q390.83 38.8 389.87 36.68Q388.91 34.559 387.01 33.37Q385.11 32.18 382.289 32.18Q379.21 32.18 376.73 33.52Q374.25 34.859 373.65 38.041L359.589 38.041Q360.03 32.58 363.29 28.65Q366.55 24.72 371.64 22.56Q376.73 20.4 382.55 20.4Q389.489 20.4 394.579 22.97Q399.669 25.541 402.45 30.291Q405.23 35.041 405.23 41.659L405.23 55.32Q405.31 57.52 406.26 58.56Q407.21 59.6 409.81 59.6L409.81 71.2Q405.05 71.2 401.87 70.48Q398.689 69.759 396.57 68.07Q394.45 66.38 392.81 63.38Q389.91 67.58 385.27 69.99Q380.63 72.4 374.689 72.4ZM379.41 61.2Q382.469 61.2 385.039 59.85Q387.61 58.5 389.189 56.04Q390.769 53.58 390.769 50.441L390.769 49.92L380.669 49.92Q378.589 49.92 376.77 50.51Q374.95 51.1 373.87 52.33Q372.789 53.559 372.789 55.68Q372.789 58.659 374.789 59.93Q376.789 61.2 379.41 61.2Z";
function OpenBoaAsteriskCutout() {
  return /* @__PURE__ */ jsxs2(Fragment2, { children: [
    /* @__PURE__ */ jsx3(
      "line",
      {
        x1: "50",
        y1: "50",
        x2: "50",
        y2: "21.2",
        stroke: "#000",
        strokeWidth: "10.6",
        strokeLinecap: "butt"
      }
    ),
    /* @__PURE__ */ jsx3(
      "line",
      {
        x1: "50",
        y1: "50",
        x2: "73.59",
        y2: "33.48",
        stroke: "#000",
        strokeWidth: "10.6",
        strokeLinecap: "butt"
      }
    ),
    /* @__PURE__ */ jsx3(
      "line",
      {
        x1: "50",
        y1: "50",
        x2: "73.59",
        y2: "66.52",
        stroke: "#000",
        strokeWidth: "10.6",
        strokeLinecap: "butt"
      }
    ),
    /* @__PURE__ */ jsx3(
      "line",
      {
        x1: "50",
        y1: "50",
        x2: "50",
        y2: "78.8",
        stroke: "#000",
        strokeWidth: "10.6",
        strokeLinecap: "butt"
      }
    ),
    /* @__PURE__ */ jsx3(
      "line",
      {
        x1: "50",
        y1: "50",
        x2: "26.41",
        y2: "66.52",
        stroke: "#000",
        strokeWidth: "10.6",
        strokeLinecap: "butt"
      }
    ),
    /* @__PURE__ */ jsx3(
      "line",
      {
        x1: "50",
        y1: "50",
        x2: "26.41",
        y2: "33.48",
        stroke: "#000",
        strokeWidth: "10.6",
        strokeLinecap: "butt"
      }
    ),
    /* @__PURE__ */ jsx3("circle", { cx: "50", cy: "50", r: "5.09", fill: "#000" })
  ] });
}
function OpenBoaOrganicLayers({ maskId }) {
  return /* @__PURE__ */ jsxs2(Fragment2, { children: [
    /* @__PURE__ */ jsx3("defs", { children: /* @__PURE__ */ jsxs2("mask", { id: maskId, children: [
      /* @__PURE__ */ jsx3("rect", { width: "100", height: "100", fill: "#fff" }),
      /* @__PURE__ */ jsx3(OpenBoaAsteriskCutout, {})
    ] }) }),
    /* @__PURE__ */ jsx3(
      "rect",
      {
        x: "8",
        y: "8",
        width: "84",
        height: "84",
        rx: "22",
        fill: "var(--boa-color-orange-500)",
        mask: `url(#${maskId})`
      }
    )
  ] });
}
function OpenBoaGeometricLayers() {
  return /* @__PURE__ */ jsx3(Fragment2, { children: OPENBOA_GEOMETRIC_BEADS.map(([cx, cy, r, opacity]) => /* @__PURE__ */ jsx3(
    "circle",
    {
      cx,
      cy,
      r,
      fill: "currentColor",
      fillOpacity: opacity
    },
    `${cx}-${cy}`
  )) });
}
function OpenBoaSilhouetteMask() {
  return /* @__PURE__ */ jsxs2(Fragment2, { children: [
    /* @__PURE__ */ jsx3("rect", { width: "100", height: "100", fill: "#000" }),
    /* @__PURE__ */ jsx3("rect", { x: "8", y: "8", width: "84", height: "84", rx: "22", fill: "#fff" }),
    /* @__PURE__ */ jsx3(OpenBoaAsteriskCutout, {})
  ] });
}
function OpenBoaWordmark({
  width = 120,
  height = 27,
  label
}) {
  const decorative = label === "";
  return /* @__PURE__ */ jsx3(
    "svg",
    {
      width,
      height,
      viewBox: "-0.75 -0.75 411.30972 94.7",
      fill: "currentColor",
      className: "yg-mark",
      role: decorative ? void 0 : "img",
      "aria-hidden": decorative || void 0,
      "aria-label": decorative ? void 0 : label ?? "OpenBoa",
      children: /* @__PURE__ */ jsx3("path", { d: OPENBOA_WORDMARK_PATH })
    }
  );
}
function OpenBoaLockup({
  width = 184,
  height = 37,
  face = "geometric",
  sweepNonce,
  entrySweep,
  entryDelayMs,
  label
}) {
  const maskId = useId2();
  const svgRef = useRef2(null);
  const sweep = useDualFaceSweep(face, sweepNonce, {
    entrySweep,
    entryDelayMs,
    targetRef: svgRef
  });
  const decorative = label === "";
  return /* @__PURE__ */ jsxs2(
    "svg",
    {
      ref: svgRef,
      width,
      height,
      viewBox: "0 0 518.11005 103.76667",
      fill: "currentColor",
      className: "yg-mark",
      "data-project": "openboa",
      "data-face": face,
      "data-sweeping": sweep && sweep.progress > 0 ? "true" : void 0,
      role: decorative ? void 0 : "img",
      "aria-hidden": decorative || void 0,
      "aria-label": decorative ? void 0 : label ?? "OpenBoa",
      children: [
        /* @__PURE__ */ jsx3("g", { transform: "translate(-6.19048 -3.69048) scale(1.02381)", children: /* @__PURE__ */ jsx3(
          DualFaceSweepGroup,
          {
            face,
            sweep,
            organic: /* @__PURE__ */ jsx3(OpenBoaOrganicLayers, { maskId }),
            geometric: /* @__PURE__ */ jsx3(OpenBoaGeometricLayers, {}),
            silhouetteMask: /* @__PURE__ */ jsx3(OpenBoaSilhouetteMask, {})
          }
        ) }),
        /* @__PURE__ */ jsx3("g", { transform: "translate(106.50033 8.76667) scale(1)", children: /* @__PURE__ */ jsx3("path", { d: OPENBOA_WORDMARK_PATH }) })
      ]
    }
  );
}

// packages/web/src/identity/identity.tsx
import { useId as useId3, useLayoutEffect as useLayoutEffect2, useRef as useRef3, useState as useState2 } from "react";
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
function OpenBoaMark({
  face = "geometric",
  sweepNonce,
  entrySweep,
  entryDelayMs,
  label,
  size = 32
}) {
  const maskId = useId3();
  const svgRef = useRef3(null);
  const sweep = useDualFaceSweep(face, sweepNonce, {
    entrySweep,
    entryDelayMs,
    targetRef: svgRef
  });
  const decorative = label === "";
  return /* @__PURE__ */ jsx4(
    "svg",
    {
      ref: svgRef,
      width: size,
      height: size,
      viewBox: "0 0 100 100",
      fill: "none",
      className: "yg-mark",
      "data-project": "openboa",
      "data-face": face,
      "data-sweeping": sweep && sweep.progress > 0 ? "true" : void 0,
      role: decorative ? void 0 : "img",
      "aria-hidden": decorative || void 0,
      "aria-label": decorative ? void 0 : label ?? "OpenBoa",
      children: /* @__PURE__ */ jsx4(
        DualFaceSweepGroup,
        {
          face,
          sweep,
          organic: /* @__PURE__ */ jsx4(OpenBoaOrganicLayers, { maskId }),
          geometric: /* @__PURE__ */ jsx4(OpenBoaGeometricLayers, {}),
          silhouetteMask: /* @__PURE__ */ jsx4(OpenBoaSilhouetteMask, {})
        }
      )
    }
  );
}
function ServiceDualFaceMark({
  project,
  face = "geometric",
  sweepNonce,
  entrySweep,
  entryDelayMs,
  label,
  size = 32
}) {
  const maskId = useId3();
  const svgRef = useRef3(null);
  const sweep = useDualFaceSweep(face, sweepNonce, {
    entrySweep,
    entryDelayMs,
    targetRef: svgRef
  });
  const decorative = label === "";
  const spec = SERVICE_ORGANIC_SPECS[project];
  const cells = SERVICE_OPTICAL_CELLS[project];
  return /* @__PURE__ */ jsx4(
    "svg",
    {
      ref: svgRef,
      width: size,
      height: size,
      viewBox: "0 0 100 100",
      fill: "none",
      className: "yg-mark",
      "data-project": project,
      "data-face": face,
      "data-sweeping": sweep && sweep.progress > 0 ? "true" : void 0,
      role: decorative ? void 0 : "img",
      "aria-hidden": decorative || void 0,
      "aria-label": decorative ? void 0 : label ?? project,
      children: /* @__PURE__ */ jsx4(
        DualFaceSweepGroup,
        {
          face,
          sweep,
          organic: /* @__PURE__ */ jsx4(ServiceOrganicLayers, { spec, cutoutMaskId: maskId }),
          geometric: cells.map(renderOpticalCell),
          silhouetteMask: /* @__PURE__ */ jsx4(ServiceSilhouetteMask, { spec })
        }
      )
    }
  );
}
function getAgentFamily() {
  return {
    forms: LIVING_CULTURE_FORMS,
    pigments: LIVING_CULTURE_PIGMENTS,
    combinations: LIVING_CULTURE_FORMS.flatMap(
      (form) => LIVING_CULTURE_PIGMENTS.map((pigment) => ({
        id: `${form}-${pigment}`,
        form,
        pigment
      }))
    )
  };
}
function ProjectMark({
  project,
  face,
  sweepNonce,
  entrySweep,
  entryDelayMs,
  label,
  size = 32
}) {
  if (project === "openboa" || project === "openboaGeometric") {
    return /* @__PURE__ */ jsx4(
      OpenBoaMark,
      {
        face: face ?? "geometric",
        sweepNonce,
        entrySweep,
        entryDelayMs,
        label: label ?? "openboa",
        size
      }
    );
  }
  return /* @__PURE__ */ jsx4(
    ServiceDualFaceMark,
    {
      project,
      face: face ?? "geometric",
      sweepNonce,
      entrySweep,
      entryDelayMs,
      label,
      size
    }
  );
}
function parseCultureShorthand(input) {
  if (!input) return {};
  const normalized = input.trim().toLowerCase();
  const matchedForm = LIVING_CULTURE_FORMS.find((item) => item === normalized);
  if (matchedForm) return { form: matchedForm };
  const sep = normalized.indexOf("-");
  if (sep > 0) {
    const f = LIVING_CULTURE_FORMS.find((item) => item === normalized.slice(0, sep));
    const p = LIVING_CULTURE_PIGMENTS.find((item) => item === normalized.slice(sep + 1));
    if (f && p) return { form: f, pigment: p };
  }
  return {};
}
function AgentAvatar({
  agent,
  seed,
  form,
  pigment,
  color,
  state = "ready",
  prop = "auto",
  animated = true,
  showProps,
  size = 48,
  trackCursor = false,
  externalGaze = null,
  label,
  className
}) {
  const parsed = parseCultureShorthand(agent);
  const resolvedState = state;
  return /* @__PURE__ */ jsx4(
    LivingCultureAvatar,
    {
      seed: seed ?? agent ?? "culture-01",
      form: form ?? parsed.form,
      pigment: pigment ?? color ?? parsed.pigment,
      state: resolvedState,
      prop,
      size,
      animated,
      showProps,
      trackCursor,
      externalGaze,
      label,
      className
    }
  );
}
function Activity({
  state,
  agent
}) {
  return /* @__PURE__ */ jsxs3("span", { role: "status", className: "yg-activity", children: [
    state === "working" && /* @__PURE__ */ jsx4("span", { "aria-hidden": "true", className: "yg-status-dot" }),
    agent,
    " ",
    {
      ready: "is ready.",
      working: "is working.",
      interrupted: "was interrupted.",
      done: "finished."
    }[state]
  ] });
}
function Message({
  speaker,
  children,
  avatar,
  time,
  dateTime,
  variant,
  actions
}) {
  return /* @__PURE__ */ jsxs3("article", { className: "yg-message", "data-variant": variant, children: [
    /* @__PURE__ */ jsxs3(Inline, { gap: 8, children: [
      avatar,
      /* @__PURE__ */ jsx4("strong", { children: speaker }),
      time && /* @__PURE__ */ jsx4("time", { className: "yg-meta", dateTime, children: time })
    ] }),
    /* @__PURE__ */ jsxs3("div", { className: "yg-message-body", children: [
      variant ? /* @__PURE__ */ jsx4("div", { className: "yg-message-content", children }) : children,
      actions && /* @__PURE__ */ jsx4("div", { className: "yg-message-actions", children: actions })
    ] })
  ] });
}
function ReadingAnchor({
  onClick,
  children = words["action.jump-latest"]
}) {
  return /* @__PURE__ */ jsx4("button", { type: "button", className: "yg-reading-anchor", onClick, children });
}
function Transcript({
  label,
  children,
  revision,
  readingAnchor = "always"
}) {
  const box = useRef3(null);
  const follow = useRef3(true);
  const lastRevision = useRef3(revision);
  const [away, setAway] = useState2(false);
  function trackScroll(el) {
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
  useLayoutEffect2(() => {
    lastRevision.current = revision;
    const el = box.current;
    if (!follow.current || !el) return;
    el.scrollTop = el.scrollHeight;
    follow.current = true;
    setAway(false);
  }, [revision]);
  return /* @__PURE__ */ jsxs3("div", { className: "yg-transcript", children: [
    /* @__PURE__ */ jsx4(
      "section",
      {
        ref: box,
        className: "yg-scroll",
        tabIndex: 0,
        "aria-label": label,
        onScroll: (event) => trackScroll(event.currentTarget),
        children
      }
    ),
    (readingAnchor === "always" || away) && /* @__PURE__ */ jsx4(
      ReadingAnchor,
      {
        onClick: () => {
          latest();
          if (readingAnchor === "when-away") box.current?.focus({ preventScroll: true });
        }
      }
    )
  ] });
}

export {
  SERVICE_OPTICAL_CELLS,
  OpenBoaWordmark,
  OpenBoaLockup,
  OpenBoaMark,
  getAgentFamily,
  ProjectMark,
  AgentAvatar,
  Activity,
  Message,
  ReadingAnchor,
  Transcript
};
