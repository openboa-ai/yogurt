import { describeOpticalOperator, type OpticalOperatorGlyph } from "../foundation/optical.js";
import { type LivingCultureProp, PROP_ANCHOR_COORDS } from "./living-culture-objects.js";
import type { LivingCultureState } from "./living-culture-shapes.js";

export const LIVING_CULTURE_PROP_SLOTS = 12;

export interface OpticalPropSlotSpec {
  readonly glyph: OpticalOperatorGlyph;
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly color: string;
  readonly opacity: number;
}

export interface ObjectMotionFrame {
  readonly opacity: number;
  readonly dx: number;
  readonly dy: number;
  readonly rot: number;
  readonly scale: number;
}

const INK = "var(--yg-text)";
const BRAND = "var(--yg-brand)";
const SUCCESS = "var(--yg-success-fill)";
const DANGER = "var(--yg-danger-fill)";

const SHUTTER_GLYPHS: readonly OpticalOperatorGlyph[] = ["·", "+", "1", "0", "*", "="];
const SHUTTER_OFFSETS: readonly (readonly [number, number])[] = [
  [-7, -5.5],
  [7, -5.5],
  [-7, 5.5],
  [7, 5.5],
];

const CODE_GLYPHS: readonly OpticalOperatorGlyph[] = ["1", "0", "+", "1", "0"];
const FIREWORK_ANGLES_DEG: readonly number[] = [-165, -142, -118, -90, -62, -38, -15, 12];
const FIREWORK_COLORS: readonly string[] = [BRAND, INK, SUCCESS, BRAND, INK, SUCCESS, BRAND, INK];
const FIREWORK_INNER: readonly OpticalOperatorGlyph[] = ["+", "·", "*", "1", "+", "·", "*", "0"];
const FIREWORK_PEAK: readonly OpticalOperatorGlyph[] = ["*", "+", "=", "*", "+", "=", "*", "+"];
const PRIMARY_RADII: readonly number[] = [41, 49, 55];
const PRIMARY_SIZES: readonly number[] = [2.4, 3.0, 2.2];
const PRIMARY_OPACITIES: readonly number[] = [0.92, 0.94, 0.72];
const SHIMMER_INDICES: readonly number[] = [0, 2, 3, 5, 6];
const SHIMMER_DROP: readonly number[] = [2.5, 5.5, 8.5];
const SHIMMER_OPACITIES: readonly number[] = [0.64, 0.42, 0.24];
const POKE_POINTS: readonly (readonly [number, number, OpticalOperatorGlyph, string])[] = [
  [16, 22, "+", INK],
  [34, 8, "·", BRAND],
  [50, 4, "*", BRAND],
  [66, 8, "·", INK],
  [84, 22, "+", INK],
];

export function computeStaticPropSpecs(
  state: LivingCultureState,
  prop: LivingCultureProp | null = null,
): readonly OpticalPropSlotSpec[] {
  if (prop) return computeStaticSpecsForObject(prop);
  switch (state) {
    case "ready":
      return [];
    case "thinking":
      return [
        { glyph: "·", cx: 75, cy: 29, r: 2.2, color: INK, opacity: 0.58 },
        { glyph: "+", cx: 83, cy: 19, r: 2.9, color: INK, opacity: 0.78 },
        { glyph: "0", cx: 93, cy: 8, r: 3.4, color: INK, opacity: 0.94 },
      ];
    case "working":
      return [
        { glyph: "+", cx: 8, cy: 28, r: 3.1, color: INK, opacity: 0.78 },
        { glyph: "*", cx: 82, cy: 11, r: 3.7, color: BRAND, opacity: 0.98 },
        { glyph: "1", cx: 92, cy: 28, r: 3.1, color: INK, opacity: 0.84 },
      ];
    case "waiting":
      return [
        { glyph: "*", cx: 86, cy: 14, r: 3.8, color: BRAND, opacity: 0.98 },
        { glyph: "·", cx: 78, cy: 14, r: 2.2, color: INK, opacity: 0.7 },
      ];
    case "blocked":
      return [
        { glyph: "×", cx: 10, cy: 23, r: 3.6, color: DANGER, opacity: 0.96 },
        { glyph: "×", cx: 90, cy: 23, r: 3.6, color: DANGER, opacity: 0.96 },
      ];
    case "done":
      return [{ glyph: "=", cx: 86, cy: 14, r: 3.9, color: SUCCESS, opacity: 0.96 }];
  }
}

function computeStaticSpecsForObject(prop: LivingCultureProp): readonly OpticalPropSlotSpec[] {
  if (prop === "laptop") {
    return [{ glyph: "1", cx: 75, cy: 52, r: 2.0, color: INK, opacity: 0.56 }];
  }
  if (prop === "coffee") {
    return [{ glyph: "·", cx: 80, cy: 61, r: 1.7, color: INK, opacity: 0.5 }];
  }
  if (prop === "bulb") {
    return [{ glyph: "+", cx: 84, cy: 2, r: 2.0, color: BRAND, opacity: 0.72 }];
  }
  return [];
}

const SHUTTER_EXPAND: readonly number[] = [0.72, 1.0, 1.18];
const SHUTTER_RADII: readonly number[] = [2.0, 2.25, 1.65];
const SHUTTER_OPACITIES: readonly number[] = [0.88, 0.86, 0.44];

function buildShutterCurtainAt(
  anchor: readonly [number, number],
  localElapsed: number,
  tickSeed: number,
): readonly OpticalPropSlotSpec[] {
  const step = Math.min(2, Math.floor(localElapsed / 0.062));
  const [ax, ay] = anchor;
  const expand = SHUTTER_EXPAND[step] ?? 1.0;
  const r = SHUTTER_RADII[step] ?? 2.0;
  const opacity = SHUTTER_OPACITIES[step] ?? 0.75;
  const out: OpticalPropSlotSpec[] = [];
  for (let i = 0; i < SHUTTER_OFFSETS.length; i += 1) {
    const offset = SHUTTER_OFFSETS[i];
    if (!offset) continue;
    const glyph =
      step === 2 ? "·" : (SHUTTER_GLYPHS[(step * 2 + i + tickSeed) % SHUTTER_GLYPHS.length] ?? "+");
    out.push({
      glyph,
      cx: Number((ax + offset[0] * expand).toFixed(1)),
      cy: Number((ay + offset[1] * expand).toFixed(1)),
      r,
      color: step === 0 && i === 1 ? BRAND : INK,
      opacity,
    });
  }
  return out;
}

function polarPoint(deg: number, radius: number, centerY = 47): readonly [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [
    Number((50 + Math.cos(rad) * radius).toFixed(1)),
    Number((centerY + Math.sin(rad) * radius).toFixed(1)),
  ];
}

function seedAngleJitter(phaseSeed: number): number {
  return ((Math.floor(phaseSeed * 19) % 13) - 6) * 0.9;
}

function computeDoneIgnition(elapsed: number, jitter: number): readonly OpticalPropSlotSpec[] {
  const ring = elapsed < 0.075 ? 36 : 40;
  return [1, 3, 5, 7].map((idx, slotIdx) => {
    const [cx, cy] = polarPoint((FIREWORK_ANGLES_DEG[idx] ?? -90) + jitter, ring, 50);
    return {
      glyph: slotIdx % 2 === 0 ? "·" : "+",
      cx,
      cy,
      r: 2.7,
      color: FIREWORK_COLORS[idx] ?? BRAND,
      opacity: 0.9,
    };
  });
}

function pickBurstGlyph(step: number, index: number): OpticalOperatorGlyph {
  if (step === 0) return FIREWORK_INNER[index] ?? "+";
  if (step === 1) return FIREWORK_PEAK[index] ?? "*";
  return index % 2 === 0 ? "*" : "·";
}

function computeDonePrimaryBurst(elapsed: number, jitter: number): readonly OpticalPropSlotSpec[] {
  const step = Math.min(2, Math.floor(((elapsed - 0.15) / 0.41) * 3));
  const baseRadius = PRIMARY_RADII[step] ?? 52;
  const rSize = PRIMARY_SIZES[step] ?? 3.2;
  const opacity = PRIMARY_OPACITIES[step] ?? 0.9;
  const out: OpticalPropSlotSpec[] = [];
  for (let i = 0; i < FIREWORK_ANGLES_DEG.length; i += 1) {
    const deg = (FIREWORK_ANGLES_DEG[i] ?? -90) + jitter;
    const [cx, cy] = polarPoint(deg, baseRadius + (i % 2) * 3.2, 45);
    out.push({
      glyph: pickBurstGlyph(step, i),
      cx,
      cy,
      r: rSize,
      color: FIREWORK_COLORS[i] ?? BRAND,
      opacity,
    });
  }
  return out;
}

function pickShimmerGlyph(step: number, idx: number): OpticalOperatorGlyph {
  if (step === 0) return idx % 2 === 0 ? "+" : "·";
  if (step === 1) return idx % 2 === 0 ? "·" : "*";
  return "·";
}

function computeDoneShimmerCascade(
  elapsed: number,
  jitter: number,
): readonly OpticalPropSlotSpec[] {
  const step = Math.min(2, Math.floor(((elapsed - 0.56) / 0.26) * 3));
  const dropY = SHIMMER_DROP[step] ?? 7.0;
  const opacity = SHIMMER_OPACITIES[step] ?? 0.56;
  const radius = 58 + step * 2.5;
  const rSize = step === 2 ? 2.1 : 2.6;
  const out: OpticalPropSlotSpec[] = [];
  for (let idx = 0; idx < SHIMMER_INDICES.length; idx += 1) {
    const ray = SHIMMER_INDICES[idx] ?? 0;
    if (step === 2 && idx % 2 === 1) continue;
    const [cx, cy] = polarPoint((FIREWORK_ANGLES_DEG[ray] ?? -90) + jitter, radius, 45);
    out.push({
      glyph: pickShimmerGlyph(step, idx),
      cx,
      cy: Number((cy + dropY).toFixed(1)),
      r: rSize,
      color: FIREWORK_COLORS[ray] ?? BRAND,
      opacity,
    });
  }
  return out;
}

function computeLaptopSparks(nowMs: number, tickOffset: number): readonly OpticalPropSlotSpec[] {
  const tick = Math.floor(nowMs / 240) + tickOffset;
  const phase = tick % 3;
  return [
    {
      glyph: CODE_GLYPHS[tick % CODE_GLYPHS.length] ?? "1",
      cx: 74.5 + (phase === 1 ? 1.5 : 0),
      cy: 54 - phase * 3.8,
      r: 2.0,
      color: phase === 1 ? BRAND : INK,
      opacity: phase === 2 ? 0.3 : 0.68,
    },
  ];
}

function computeCoffeeSteam(nowMs: number, tickOffset: number): readonly OpticalPropSlotSpec[] {
  const tick = Math.floor(nowMs / 420) + tickOffset;
  const p = tick % 3;
  return [
    {
      glyph: "·",
      cx: 79.5 + (p === 1 ? 1.4 : 0),
      cy: 63 - p * 4.4,
      r: 1.7,
      color: INK,
      opacity: p === 2 ? 0.24 : 0.56,
    },
  ];
}

function computeBulbSparks(nowMs: number, tickOffset: number): readonly OpticalPropSlotSpec[] {
  const tick = Math.floor(nowMs / 380) + tickOffset;
  const aha = tick % 4 === 2;
  return [
    {
      glyph: aha ? "+" : "·",
      cx: 84,
      cy: 1.8,
      r: aha ? 2.2 : 1.7,
      color: aha ? BRAND : INK,
      opacity: aha ? 0.85 : 0.48,
    },
  ];
}

function computeAmbientSparksForObject(
  prop: LivingCultureProp,
  nowMs: number,
  phaseSeed: number,
): readonly OpticalPropSlotSpec[] {
  const tickOffset = Math.floor(phaseSeed * 7);
  if (prop === "laptop") return computeLaptopSparks(nowMs, tickOffset);
  if (prop === "coffee") return computeCoffeeSteam(nowMs, tickOffset);
  if (prop === "bulb") return computeBulbSparks(nowMs, tickOffset);
  return [];
}

export function computeObjectMotion(
  prop: LivingCultureProp | null,
  state: LivingCultureState,
  elapsed: number,
  t: number,
  phaseSeed: number,
): ObjectMotionFrame {
  if (!prop) return { opacity: 0, dx: 0, dy: 0, rot: 0, scale: 1 };
  const isDoneMedal = state === "done" && prop === "medal";
  const delay = isDoneMedal ? 0.78 + (phaseSeed % 1) * 0.055 : 0;
  const local = elapsed - delay;
  if (local < 0.095) return { opacity: 0, dx: 0, dy: 0, rot: 0, scale: 0.86 };
  if (local < 0.185) {
    const pop = local < 0.14 ? 1.05 : 1.01;
    return { opacity: local < 0.14 ? 0.88 : 1, dx: 0, dy: 0, rot: 0, scale: pop };
  }
  return computeLiveObjectPose(prop, t, phaseSeed);
}

function computeLiveObjectPose(
  prop: LivingCultureProp,
  t: number,
  phaseSeed: number,
): ObjectMotionFrame {
  switch (prop) {
    case "laptop": {
      const tap = Math.max(0, Math.sin(t * 9.5));
      return { opacity: 1, dx: 0, dy: tap * 0.9, rot: Math.sin(t * 4.7) * 1.6, scale: 1 };
    }
    case "magnifier":
      return {
        opacity: 1,
        dx: Math.sin(t * 2.3) * 5.2,
        dy: Math.cos(t * 2.3) * 2.0,
        rot: Math.sin(t * 2.3) * 8.5,
        scale: 1,
      };
    case "wrench":
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 5.4) * 1.2,
        rot: Math.sin(t * 5.4) * 13,
        scale: 1,
      };
    case "document":
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 2.2) * 1.4,
        rot: Math.sin(t * 1.6) * 2.8,
        scale: 1,
      };
    case "bulb": {
      const pulse = Math.sin(t * 3.1) > 0.72 ? 1.07 : 1;
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 2.2) * 2.1,
        rot: Math.sin(t * 1.5) * 4,
        scale: pulse,
      };
    }
    case "card": {
      const cycle = ((t + phaseSeed * 0.35) % 2.6) / 2.6;
      const hop =
        cycle < 0.22 ? -Math.sin((cycle / 0.22) * Math.PI) * 3.8 : Math.sin(t * 2.0) * 1.2;
      return { opacity: 1, dx: 0, dy: hop, rot: cycle < 0.22 ? 4 : 0, scale: 1 };
    }
    case "coffee":
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 1.8) * 1.4,
        rot: Math.sin(t * 1.4) * 2.5,
        scale: 1,
      };
    case "shield":
      return { opacity: 1, dx: 0, dy: 0, rot: 0, scale: 1 };
    case "medal":
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 2.0) * 1.5,
        rot: Math.sin(t * 1.5) * 2.5,
        scale: 1,
      };
    case "heart": {
      const beat = Math.max(0, Math.sin(t * 3.6)) ** 4 * 0.13;
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 2.1) * 2.0,
        rot: Math.sin(t * 1.7) * 5,
        scale: 1 + beat,
      };
    }
    case "bolt":
      return {
        opacity: 1,
        dx: Math.sin(t * 18) * 0.7,
        dy: Math.sin(t * 4.5) * 1.8,
        rot: Math.sin(t * 9) * 4.5,
        scale: 1.02 + Math.abs(Math.sin(t * 5)) * 0.06,
      };
    case "zzz":
      return {
        opacity: 0.75 + Math.sin(t * 1.4) * 0.22,
        dx: Math.sin(t * 1.1) * 1.8,
        dy: -((t * 3.5) % 5.5),
        rot: Math.sin(t * 0.9) * 3,
        scale: 1,
      };
  }
}

function computeDoneSequenceSpecs(
  prop: LivingCultureProp | null,
  elapsed: number,
  nowMs: number,
  phaseSeed: number,
): readonly OpticalPropSlotSpec[] {
  const stagger = (phaseSeed % 1) * 0.055;
  const t = Math.max(0, elapsed - stagger);
  const jitter = seedAngleJitter(phaseSeed);
  if (t < 0.15) return computeDoneIgnition(t, jitter);
  if (t < 0.56) return computeDonePrimaryBurst(t, jitter);
  if (t < 0.8) return computeDoneShimmerCascade(t, jitter);
  if (prop && t < 1.04) {
    return buildShutterCurtainAt(PROP_ANCHOR_COORDS[prop], t - 0.8, Math.floor(phaseSeed * 7));
  }
  return prop
    ? computeAmbientSparksForObject(prop, nowMs, phaseSeed)
    : computeStaticPropSpecs("done", null);
}

function buildPokeSpark(
  point: readonly [number, number, OpticalOperatorGlyph, string],
  step: number,
  spread: number,
): OpticalPropSlotSpec {
  const [px, py, glyph, color] = point;
  const dx = px > 50 ? spread : px < 50 ? -spread : 0;
  return {
    glyph: step === 2 ? "·" : glyph,
    cx: px + dx,
    cy: py - spread * 0.75,
    r: step === 2 ? 2.1 : 3.2,
    color,
    opacity: step === 2 ? 0.52 : 0.94,
  };
}

function computePropTransitionCurtain(
  prop: LivingCultureProp,
  prevProp: LivingCultureProp | null,
  elapsed: number,
  tickSeed: number,
): readonly OpticalPropSlotSpec[] {
  const nextAnchor = PROP_ANCHOR_COORDS[prop];
  const enterCurtain = buildShutterCurtainAt(nextAnchor, elapsed, tickSeed);
  if (!prevProp || prevProp === prop || elapsed >= 0.12) return enterCurtain;
  const prevAnchor = PROP_ANCHOR_COORDS[prevProp];
  const dist = Math.hypot(nextAnchor[0] - prevAnchor[0], nextAnchor[1] - prevAnchor[1]);
  if (dist < 28) return enterCurtain;
  return [
    ...enterCurtain,
    { glyph: "·", cx: prevAnchor[0] - 4, cy: prevAnchor[1], r: 1.7, color: INK, opacity: 0.55 },
    { glyph: "·", cx: prevAnchor[0] + 4, cy: prevAnchor[1], r: 1.7, color: INK, opacity: 0.55 },
  ];
}

function selectBasePropSpecs(
  state: LivingCultureState,
  prop: LivingCultureProp | null,
  prevProp: LivingCultureProp | null,
  elapsed: number,
  nowMs: number,
  phaseSeed: number,
): readonly OpticalPropSlotSpec[] {
  const tickSeed = Math.floor(phaseSeed * 7);
  if (state === "done" && (prop === "medal" || prop === null)) {
    return computeDoneSequenceSpecs(prop, elapsed, nowMs, phaseSeed);
  }
  if (!prop) {
    return prevProp && elapsed < 0.18
      ? buildShutterCurtainAt(PROP_ANCHOR_COORDS[prevProp], elapsed, tickSeed)
      : [];
  }
  if (elapsed < 0.19) {
    return computePropTransitionCurtain(prop, prevProp, elapsed, tickSeed);
  }
  return computeAmbientSparksForObject(prop, nowMs, phaseSeed);
}

export function computeAnimatedPropSpecs(
  state: LivingCultureState,
  prop: LivingCultureProp | null,
  prevProp: LivingCultureProp | null,
  elapsed: number,
  nowMs: number,
  phaseSeed: number,
  pokeElapsed: number | null,
): readonly OpticalPropSlotSpec[] {
  const base = selectBasePropSpecs(state, prop, prevProp, elapsed, nowMs, phaseSeed);
  if (pokeElapsed === null || pokeElapsed >= 0.34 || base.length > 6) return base;
  const step = Math.min(2, Math.floor(pokeElapsed / 0.11));
  const spread = step === 0 ? 0 : step === 1 ? 4.2 : 7.2;
  const pokeSpecs = POKE_POINTS.map((point) => buildPokeSpark(point, step, spread));
  return [...base, ...pokeSpecs].slice(0, LIVING_CULTURE_PROP_SLOTS);
}

export interface OpticalPropSlotNodes {
  readonly group: SVGGElement;
  readonly dot: SVGCircleElement;
  readonly path: SVGPathElement;
  readonly rect: SVGRectElement;
}

export function queryPropSlots(svg: SVGSVGElement): readonly OpticalPropSlotNodes[] {
  const groups = Array.from(svg.querySelectorAll<SVGGElement>(".yg-lc-prop"));
  const slots: OpticalPropSlotNodes[] = [];
  for (const group of groups) {
    const dot = group.querySelector<SVGCircleElement>(".yg-lc-prop-dot");
    const path = group.querySelector<SVGPathElement>(".yg-lc-prop-path");
    const rect = group.querySelector<SVGRectElement>(".yg-lc-prop-rect");
    if (dot && path && rect) slots.push({ group, dot, path, rect });
  }
  return slots;
}

function applySinglePropSlot(
  slot: OpticalPropSlotNodes,
  spec: OpticalPropSlotSpec | undefined,
): void {
  if (!spec) {
    slot.group.setAttribute("opacity", "0");
    return;
  }
  const geo = describeOpticalOperator(spec.glyph, spec.cx, spec.cy, spec.r);
  slot.group.setAttribute("opacity", spec.opacity.toFixed(2));
  if (geo.kind === "dot") {
    slot.dot.setAttribute("cx", String(spec.cx));
    slot.dot.setAttribute("cy", String(spec.cy));
    slot.dot.setAttribute("r", String(geo.r ?? 2));
    slot.dot.setAttribute("fill", spec.color);
    slot.dot.setAttribute("opacity", "1");
    slot.path.setAttribute("opacity", "0");
    slot.rect.setAttribute("opacity", "0");
    return;
  }
  if (geo.kind === "rect") {
    slot.rect.setAttribute("x", String(geo.rectX ?? 0));
    slot.rect.setAttribute("y", String(geo.rectY ?? 0));
    slot.rect.setAttribute("width", String(geo.rectW ?? 3.6));
    slot.rect.setAttribute("height", String(geo.rectH ?? 5));
    slot.rect.setAttribute("rx", String(geo.rectRx ?? 1.6));
    slot.rect.setAttribute("stroke", spec.color);
    slot.rect.setAttribute("stroke-width", String(geo.strokeWidth ?? 1.55));
    slot.rect.setAttribute("opacity", "1");
    slot.dot.setAttribute("opacity", "0");
    slot.path.setAttribute("opacity", "0");
    return;
  }
  slot.path.setAttribute("d", geo.d ?? "");
  slot.path.setAttribute("stroke", spec.color);
  slot.path.setAttribute("stroke-width", String(geo.strokeWidth ?? 1.8));
  slot.path.setAttribute("opacity", "1");
  slot.dot.setAttribute("opacity", "0");
  slot.rect.setAttribute("opacity", "0");
}

export function applyPropSpecsToDom(
  slots: readonly OpticalPropSlotNodes[],
  specs: readonly OpticalPropSlotSpec[],
  cache: string[],
): void {
  for (let i = 0; i < slots.length; i += 1) {
    const slot = slots[i];
    if (!slot) continue;
    const spec = specs[i];
    const sig = spec
      ? `${spec.glyph}|${spec.cx}|${spec.cy}|${spec.r}|${spec.color}|${spec.opacity.toFixed(2)}`
      : "off";
    if (cache[i] === sig) continue;
    cache[i] = sig;
    applySinglePropSlot(slot, spec);
  }
}
