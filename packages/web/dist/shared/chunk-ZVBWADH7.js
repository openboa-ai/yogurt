"use client";
import {
  cssVars,
  cx,
  describeOpticalOperator
} from "./chunk-JCDICPP3.js";

// packages/web/src/identity/living-culture-objects.tsx
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var LIVING_CULTURE_PROPS = [
  "laptop",
  "magnifier",
  "wrench",
  "document",
  "bulb",
  "card",
  "coffee",
  "shield",
  "medal",
  "heart",
  "bolt",
  "zzz"
];
var LIVING_CULTURE_PROP_LABELS = {
  laptop: "Laptop",
  magnifier: "Inspect",
  wrench: "Fix",
  document: "Write",
  bulb: "Idea",
  card: "Decision",
  coffee: "Coffee",
  shield: "Blocked",
  medal: "Verified",
  heart: "Delight",
  bolt: "Alert",
  zzz: "Snooze"
};
var PROP_ANCHOR_COORDS = {
  laptop: [74, 74],
  magnifier: [79, 72],
  wrench: [82, 68],
  document: [78, 72],
  bulb: [84, 15],
  card: [84, 15],
  coffee: [80, 76],
  shield: [84, 16],
  medal: [84, 16],
  heart: [84, 15],
  bolt: [84, 15],
  zzz: [84, 15]
};
function resolveLivingCultureProp(state, prop = "auto") {
  if (prop === "none") return null;
  if (prop !== "auto") return prop;
  switch (state) {
    case "ready":
      return null;
    case "thinking":
      return "bulb";
    case "working":
      return "laptop";
    case "waiting":
      return "card";
    case "blocked":
      return "shield";
    case "done":
      return "medal";
  }
}
function LaptopArt() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M55.5 82.8L61.2 78.2H86.6L90.2 82.8Q90.6 84.2 88.8 84.2H56.8Q55 84.2 55.5 82.8Z",
        fill: "var(--yg-lc-obj-primary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.95",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M62.5 62Q62.8 60 64.8 60H85.8Q87.8 60 87.5 62L86.4 78.2H61.4Z",
        fill: "var(--yg-lc-obj-secondary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.95",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx("circle", { cx: "74.5", cy: "69.2", r: "2.1", fill: "var(--yg-brand)" })
  ] });
}
function MagnifierArt() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "rect",
      {
        x: "79.2",
        y: "71.6",
        width: "13.8",
        height: "4.2",
        rx: "2.1",
        transform: "rotate(45 81 73.7)",
        fill: "var(--yg-lc-obj-primary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.95"
      }
    ),
    /* @__PURE__ */ jsx(
      "path",
      {
        fillRule: "evenodd",
        d: "M75 59.2A8.8 8.8 0 1 0 75 76.8A8.8 8.8 0 1 0 75 59.2ZM75 62.6A5.4 5.4 0 1 1 75 73.4A5.4 5.4 0 1 1 75 62.6Z",
        fill: "var(--yg-lc-obj-secondary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.95"
      }
    ),
    /* @__PURE__ */ jsx("circle", { cx: "83.6", cy: "76.6", r: "1.45", fill: "var(--yg-brand)" })
  ] });
}
function WrenchArt() {
  return /* @__PURE__ */ jsxs("g", { transform: "translate(82 68) rotate(-38)", children: [
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M-2.6 -1H2.6V14.2A2.6 2.6 0 0 1 -2.6 14.2Z",
        fill: "var(--yg-lc-obj-primary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.95",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M-6.6 -7.2A6.9 6.9 0 1 0 6.6 -7.2L3.3 -7.2V-3Q0 -1.7 -3.3 -3V-7.2Z",
        fill: "var(--yg-lc-obj-secondary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.95",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx("circle", { cx: "0", cy: "4.2", r: "1.5", fill: "var(--yg-brand)" })
  ] });
}
function DocumentArt() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "rect",
      {
        x: "68",
        y: "60",
        width: "20",
        height: "24",
        rx: "3",
        fill: "var(--yg-lc-obj-secondary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.95"
      }
    ),
    /* @__PURE__ */ jsx("rect", { x: "72", y: "66.2", width: "12", height: "1.9", rx: "0.95", fill: "var(--yg-lc-obj-ink)" }),
    /* @__PURE__ */ jsx("rect", { x: "72", y: "71.2", width: "12", height: "1.9", rx: "0.95", fill: "var(--yg-lc-obj-ink)" }),
    /* @__PURE__ */ jsx("rect", { x: "72", y: "76.2", width: "6.5", height: "1.9", rx: "0.95", fill: "var(--yg-brand)" })
  ] });
}
function BulbArt() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "circle",
      {
        cx: "84",
        cy: "13.5",
        r: "7.4",
        fill: "var(--yg-lc-obj-secondary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.95"
      }
    ),
    /* @__PURE__ */ jsx(
      "rect",
      {
        x: "80.6",
        y: "21.9",
        width: "6.8",
        height: "2.4",
        rx: "1.2",
        fill: "var(--yg-lc-obj-primary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.85"
      }
    ),
    /* @__PURE__ */ jsx("circle", { cx: "84", cy: "13.5", r: "2.7", fill: "var(--yg-brand)" })
  ] });
}
function CardArt() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M75.5 8.5H91.5Q94 8.5 94 11V19Q94 21.5 91.5 21.5H81L77 25V21.5H75.5Q73 21.5 73 19V11Q73 8.5 75.5 8.5Z",
        fill: "var(--yg-lc-obj-secondary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.95",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M83.5 11.6V18.4M80.5 13.3L86.5 16.7M86.5 13.3L80.5 16.7",
        stroke: "var(--yg-brand)",
        strokeWidth: "1.9",
        strokeLinecap: "butt"
      }
    )
  ] });
}
function CoffeeArt() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M87 72H89.6A2.9 2.9 0 0 1 89.6 77.8H87",
        fill: "none",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "3.2",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M87 72H89.6A2.9 2.9 0 0 1 89.6 77.8H87",
        fill: "none",
        stroke: "var(--yg-lc-obj-primary)",
        strokeWidth: "1.7",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M72 68.8H87.2V78A5.4 5.4 0 0 1 81.8 83.4H77.4A5.4 5.4 0 0 1 72 78Z",
        fill: "var(--yg-lc-obj-secondary)",
        stroke: "var(--yg-lc-obj-edge)",
        strokeWidth: "0.95",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx("circle", { cx: "79.6", cy: "75.8", r: "1.8", fill: "var(--yg-brand)" })
  ] });
}
function ShieldArt() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "polygon",
      {
        points: "80.4,7.4 87.6,7.4 92.6,12.4 92.6,19.6 87.6,24.6 80.4,24.6 75.4,19.6 75.4,12.4",
        fill: "var(--yg-danger-fill)"
      }
    ),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M80.8 12.8L87.2 19.2M87.2 12.8L80.8 19.2",
        stroke: "var(--boa-color-neutral-0)",
        strokeWidth: "2.1",
        strokeLinecap: "butt"
      }
    )
  ] });
}
function MedalArt() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "84", cy: "16", r: "8.4", fill: "var(--yg-success-fill)" }),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M80.1 14.1H87.9M80.1 17.9H87.9",
        stroke: "var(--boa-color-neutral-0)",
        strokeWidth: "2.0",
        strokeLinecap: "butt"
      }
    )
  ] });
}
function HeartArt() {
  return /* @__PURE__ */ jsx(
    "path",
    {
      d: "M84 22.8C84 22.8 75.6 17.6 75.6 12.6A4.4 4.4 0 0 1 84 11A4.4 4.4 0 0 1 92.4 12.6C92.4 17.6 84 22.8 84 22.8Z",
      fill: "var(--boa-color-terracotta-300)"
    }
  );
}
function BoltArt() {
  return /* @__PURE__ */ jsx(
    "polygon",
    {
      points: "85.8,6.2 78.2,15.8 83.2,15.8 81.6,23.8 89.6,13.6 84.4,13.6",
      fill: "var(--yg-brand)"
    }
  );
}
function ZzzArt() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M75.5 17.8H81.2L75.5 23.5H81.2",
        fill: "none",
        stroke: "var(--yg-text)",
        strokeOpacity: "0.52",
        strokeWidth: "1.8",
        strokeLinecap: "butt",
        strokeLinejoin: "miter"
      }
    ),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M84.4 8.6H92.2L84.4 16.4H92.2",
        fill: "none",
        stroke: "var(--yg-text)",
        strokeOpacity: "0.86",
        strokeWidth: "2.1",
        strokeLinecap: "butt",
        strokeLinejoin: "miter"
      }
    )
  ] });
}
function PropArtSwitch({ prop }) {
  switch (prop) {
    case "laptop":
      return /* @__PURE__ */ jsx(LaptopArt, {});
    case "magnifier":
      return /* @__PURE__ */ jsx(MagnifierArt, {});
    case "wrench":
      return /* @__PURE__ */ jsx(WrenchArt, {});
    case "document":
      return /* @__PURE__ */ jsx(DocumentArt, {});
    case "bulb":
      return /* @__PURE__ */ jsx(BulbArt, {});
    case "card":
      return /* @__PURE__ */ jsx(CardArt, {});
    case "coffee":
      return /* @__PURE__ */ jsx(CoffeeArt, {});
    case "shield":
      return /* @__PURE__ */ jsx(ShieldArt, {});
    case "medal":
      return /* @__PURE__ */ jsx(MedalArt, {});
    case "heart":
      return /* @__PURE__ */ jsx(HeartArt, {});
    case "bolt":
      return /* @__PURE__ */ jsx(BoltArt, {});
    case "zzz":
      return /* @__PURE__ */ jsx(ZzzArt, {});
  }
}
function LivingCulturePropObject({
  prop,
  visible
}) {
  if (!prop) {
    return /* @__PURE__ */ jsx("g", { className: "yg-lc-obj", "data-prop": "none", opacity: "0" });
  }
  const [ax, ay] = PROP_ANCHOR_COORDS[prop];
  return /* @__PURE__ */ jsx(
    "g",
    {
      className: "yg-lc-obj",
      "data-prop": prop,
      "data-ax": ax,
      "data-ay": ay,
      opacity: visible ? "1" : "0",
      children: /* @__PURE__ */ jsx(PropArtSwitch, { prop })
    }
  );
}

// packages/web/src/identity/living-culture-shapes.ts
var LIVING_CULTURE_FORMS = [
  "arch",
  "pear",
  "dome",
  "drop",
  "mound",
  "puff",
  "cloud",
  "sprout",
  "pebble",
  "clover",
  "ghost",
  "star"
];
var LIVING_CULTURE_PIGMENTS = [
  "sage",
  "ochre",
  "coral",
  "teal",
  "violet",
  "rose",
  "sky",
  "moss"
];
var LIVING_CULTURE_PIGMENT_VARS = {
  sage: "var(--boa-color-sage-400)",
  ochre: "var(--boa-color-ochre-400)",
  coral: "var(--boa-color-terracotta-300)",
  teal: "var(--boa-color-teal-400)",
  violet: "var(--boa-color-violet-300)",
  rose: "var(--boa-color-rose-300)",
  sky: "var(--boa-color-blue-300)",
  moss: "var(--boa-color-lime-300)"
};
var LIVING_CULTURE_EYE_CENTERS = {
  arch: [50, 49],
  pear: [49, 55],
  dome: [51, 52],
  drop: [50, 56],
  mound: [50, 58],
  puff: [50, 51],
  cloud: [50, 55],
  sprout: [50, 56],
  pebble: [49, 52],
  clover: [50, 52],
  ghost: [50, 47],
  star: [50, 54]
};
var LIVING_CULTURE_PHYSICS = {
  arch: { agility: 1, buoyancy: 1, elasticity: 1, shadowRx: 24 },
  pear: { agility: 0.94, buoyancy: 0.85, elasticity: 1.08, shadowRx: 26 },
  dome: { agility: 0.92, buoyancy: 0.82, elasticity: 0.96, shadowRx: 27 },
  drop: { agility: 1.08, buoyancy: 1.06, elasticity: 1.15, shadowRx: 22 },
  mound: { agility: 0.84, buoyancy: 0.7, elasticity: 1.12, shadowRx: 30 },
  puff: { agility: 0.96, buoyancy: 0.98, elasticity: 1.1, shadowRx: 26 },
  cloud: { agility: 1.06, buoyancy: 1.32, elasticity: 1.06, shadowRx: 25 },
  sprout: { agility: 1.12, buoyancy: 1.05, elasticity: 1.12, shadowRx: 24 },
  pebble: { agility: 0.88, buoyancy: 0.76, elasticity: 0.92, shadowRx: 27 },
  clover: { agility: 1.04, buoyancy: 1.12, elasticity: 1.08, shadowRx: 24 },
  ghost: { agility: 1.1, buoyancy: 1.4, elasticity: 1.04, shadowRx: 21 },
  star: { agility: 1.15, buoyancy: 1.24, elasticity: 1.14, shadowRx: 23 }
};
var LIVING_CULTURE_STATE_LABELS = {
  ready: "Ready",
  thinking: "Thinking",
  working: "Working",
  waiting: "Waiting for input",
  blocked: "Blocked",
  done: "Finished"
};
function hashFnv1a(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
function resolveLivingCulture(seed, overrides) {
  const digest = hashFnv1a(seed || "culture");
  const formIndex = digest % LIVING_CULTURE_FORMS.length;
  const pigmentIndex = Math.floor(digest / LIVING_CULTURE_FORMS.length) % LIVING_CULTURE_PIGMENTS.length;
  const form = overrides?.form ?? LIVING_CULTURE_FORMS[formIndex] ?? "arch";
  const pigment = overrides?.pigment ?? LIVING_CULTURE_PIGMENTS[pigmentIndex] ?? "sage";
  const phaseSeed = digest % 997 / 100;
  return {
    form,
    pigment,
    eyeCenter: LIVING_CULTURE_EYE_CENTERS[form],
    physics: LIVING_CULTURE_PHYSICS[form],
    phaseSeed
  };
}
function f(value) {
  return value.toFixed(2);
}
function clampDrag(value) {
  return Math.max(-1.4, Math.min(1.4, value));
}
function starPillowPath(breath, wave, squash, drag) {
  const cx2 = 50;
  const cy = 53 + squash * 3.5;
  const rx = 1 + squash * 0.085 + breath * 0.025;
  const ry = 1 - squash * 0.095 + breath * 0.025;
  const rOuter = 38.5 + breath * 0.6;
  const rInner = 27.5 - squash * 1.1;
  const points = Array.from({ length: 10 }, (_, idx) => {
    const isTip = idx % 2 === 0;
    const angle = -Math.PI / 2 + idx * Math.PI / 5 + wave * 0.024 + (isTip ? drag * 0.045 : -drag * 0.015);
    const radius = isTip ? rOuter + (idx === 0 ? -drag * 1.1 : 0) : rInner;
    return [cx2 + Math.cos(angle) * radius * rx, cy + Math.sin(angle) * radius * ry];
  });
  let d = "";
  const count = points.length;
  for (let i = 0; i < count; i += 1) {
    const p0 = points[(i - 1 + count) % count] ?? [50, 50];
    const p1 = points[i] ?? [50, 50];
    const p2 = points[(i + 1) % count] ?? [50, 50];
    const m1x = (p0[0] + p1[0]) / 2;
    const m1y = (p0[1] + p1[1]) / 2;
    const m2x = (p1[0] + p2[0]) / 2;
    const m2y = (p1[1] + p2[1]) / 2;
    if (i === 0) d += `M ${f(m1x)} ${f(m1y)}`;
    d += ` Q ${f(p1[0])} ${f(p1[1])}, ${f(m2x)} ${f(m2y)}`;
  }
  return `${d} Z`;
}
function livingCultureContourPath(form, breath, wave, squash, secondary = 0) {
  const drag = clampDrag(secondary);
  switch (form) {
    case "arch": {
      const ty = 15 + squash * 5 - breath * 1.4;
      const topX = 50 + drag * 2.2;
      const lw = 15 - squash * 3 - breath * 0.8;
      const rw = 85 + squash * 3 + breath * 0.8;
      const fl = 87 + wave * 1.4;
      const fr = 87 - wave * 1.4;
      const dip = 79.5 + breath * 0.8;
      return `M ${f(topX)} ${f(ty)} C ${f(topX + 20)} ${f(ty)}, ${f(rw - 3)} 28, ${f(rw + 1)} 50 C ${f(rw + 3)} 68, ${f(rw + 1)} 84, 74 ${f(fr)} C 64 ${f(fr + 3)}, 57 ${f(dip)}, 49 ${f(dip)} C 40 ${f(dip)}, 34 ${f(fl + 3)}, 24 ${f(fl)} C ${f(lw - 1)} 84, ${f(lw - 2)} 66, ${f(lw + 1)} 48 C ${f(lw + 4)} 26, ${f(topX - 20)} ${f(ty)}, ${f(topX)} ${f(ty)} Z`;
    }
    case "pear": {
      const ty = 16 + squash * 5.2 - breath * 1.5;
      const topX = 52 + drag * 2.6;
      const lw = 12 - squash * 3.2 - breath * 0.9;
      const rw = 88 + squash * 3 + breath * 0.9;
      const fl = 87 + wave * 1.3;
      const fr = 86.5 - wave * 1.3;
      const dip = 82 + breath * 0.7;
      return `M ${f(topX)} ${f(ty)} C ${f(topX + 16)} ${f(ty)}, 77 27, 81 44 C 85 59, ${f(rw + 2)} 75, 81 ${f(fr)} C 74 ${f(fr + 4)}, 61 ${f(dip)}, 51 ${f(dip)} C 41 ${f(dip)}, 27 ${f(fl + 4)}, 19 ${f(fl)} C ${f(lw - 1)} 77, ${f(lw + 2)} 61, 20 45 C 26 27, ${f(topX - 16)} ${f(ty)}, ${f(topX)} ${f(ty)} Z`;
    }
    case "dome": {
      const ty = 19 + squash * 5 - breath * 1.4;
      const topX = 50 + drag * 1.8;
      const lw = 13 - squash * 3 - breath * 0.8;
      const rw = 87 + squash * 3 + breath * 0.8;
      const fl = 86 + wave * 1.2;
      const fr = 86 - wave * 1.2;
      const dip = 84 + breath * 0.7;
      return `M ${f(topX)} ${f(ty)} C ${f(topX + 21)} ${f(ty)}, ${f(rw - 1)} 33, ${f(rw + 1)} 56 C ${f(rw + 2)} 74, ${f(rw - 2)} 85, 76 ${f(fr)} C 66 ${f(fr + 2.2)}, 58 ${f(dip)}, 50 ${f(dip)} C 42 ${f(dip)}, 34 ${f(fl + 2.2)}, 24 ${f(fl)} C ${f(lw + 2)} 85, ${f(lw - 2)} 74, ${f(lw - 1)} 56 C ${f(lw + 1)} 33, ${f(topX - 21)} ${f(ty)}, ${f(topX)} ${f(ty)} Z`;
    }
    case "drop": {
      const ty = 13 + squash * 5.2 - breath * 1.6;
      const apexX = 50 + drag * 3.4;
      const lw = 14 - squash * 3 - breath * 0.9;
      const rw = 86 + squash * 3 + breath * 0.9;
      const fl = 88 + wave * 1.3;
      const fr = 88 - wave * 1.3;
      return `M ${f(apexX)} ${f(ty)} C ${f(apexX + 12)} ${f(ty + 4)}, 76 29, ${f(rw)} 54 C ${f(rw + 3)} 73, 76 89, 50 ${f((fl + fr) / 2)} C 24 89, ${f(lw - 3)} 73, ${f(lw)} 54 C 24 29, ${f(apexX - 12)} ${f(ty + 4)}, ${f(apexX)} ${f(ty)} Z`;
    }
    case "mound": {
      const ty = 24 + squash * 4.8 - breath * 1.4;
      const topX = 50 + drag * 1.6;
      const lw = 10 - squash * 3.2 - breath * 0.9;
      const rw = 90 + squash * 3.2 + breath * 0.9;
      const fl = 87 + wave * 1.1;
      const fr = 87 - wave * 1.1;
      const dip = 85.5 + breath * 0.5;
      return `M ${f(topX)} ${f(ty)} C ${f(topX + 19)} ${f(ty)}, 82 36, ${f(rw)} 62 C ${f(rw + 3)} 77, 86 ${f(fr + 2)}, 77 ${f(fr)} C 67 ${f(dip + 2)}, 59 ${f(dip)}, 50 ${f(dip)} C 41 ${f(dip)}, 33 ${f(dip + 2)}, 23 ${f(fl)} C 14 ${f(fl + 2)}, ${f(lw - 3)} 77, ${f(lw)} 62 C 18 36, ${f(topX - 19)} ${f(ty)}, ${f(topX)} ${f(ty)} Z`;
    }
    case "puff": {
      const ty = 17 + squash * 4.8 - breath * 1.3;
      const topX = 50 + drag * 2;
      const lw = 14 - squash * 3 - breath * 0.8;
      const rw = 86 + squash * 3 + breath * 0.8;
      const fl = 85.5 + wave * 1.2;
      const fr = 85.5 - wave * 1.2;
      return `M ${f(topX)} ${f(ty)} C ${f(topX + 25)} ${f(ty)}, ${f(rw + 2)} 21, ${f(rw + 1)} 50 C ${f(rw + 2)} 79, 76 ${f(fr + 2)}, 50 ${f((fl + fr) / 2 + 1)} C 24 ${f(fl + 2)}, ${f(lw - 2)} 79, ${f(lw - 1)} 50 C ${f(lw - 2)} 21, ${f(topX - 25)} ${f(ty)}, ${f(topX)} ${f(ty)} Z`;
    }
    case "cloud": {
      const ty = 17 + squash * 4.6 - breath * 1.4;
      const sideY = 30 + squash * 4 - breath * 0.9;
      const leftLift = wave * 1.4 + drag * 1.6;
      const rightLift = -wave * 1.4 - drag * 1.6;
      const lw = 12 - squash * 3 - breath * 0.8;
      const rw = 88 + squash * 3 + breath * 0.8;
      const base = 85 + breath * 0.5;
      const w = wave * 1.3;
      return `M ${f(50 + drag * 1.8)} ${f(ty)} C 63 ${f(ty)}, 70 ${f(sideY - 4 + rightLift)}, 72 ${f(sideY + 2 + rightLift * 0.5)} C 82 ${f(sideY + 1 + rightLift)}, ${f(rw + 2)} 44, ${f(rw)} 59 C ${f(rw + 1)} 76, 78 ${f(base - w)}, 66 ${f(base - w)} C 58 ${f(base + 1)}, 42 ${f(base + 1)}, 34 ${f(base + w)} C 22 ${f(base + w)}, ${f(lw - 1)} 76, ${f(lw)} 59 C ${f(lw - 2)} 44, 18 ${f(sideY + 1 + leftLift)}, 28 ${f(sideY + 2 + leftLift * 0.5)} C 30 ${f(sideY - 4 + leftLift)}, 37 ${f(ty)}, ${f(50 + drag * 1.8)} ${f(ty)} Z`;
    }
    case "sprout": {
      const ty = 24 + squash * 4.6 - breath * 1.2;
      const tipX = 63 + wave * 2.2 + drag * 4.8;
      const tipY = 11 + squash * 4.2 - breath * 1.6 + Math.abs(drag) * 1.6;
      const lw = 14 - squash * 3 - breath * 0.9;
      const rw = 86 + squash * 3 + breath * 0.9;
      const base = 87 + breath * 0.5;
      return `M 47 ${f(ty)} C ${f(45 + drag * 1.4)} ${f(tipY + 2)}, ${f(55 + drag * 2.6)} ${f(tipY - 2)}, ${f(tipX)} ${f(tipY + 3)} C ${f(tipX + 3)} ${f(tipY + 10)}, ${f(57 + drag * 1.2)} ${f(ty + 1)}, 56 ${f(ty + 2)} C 74 ${f(ty + 4)}, ${f(rw + 1)} 41, ${f(rw)} 61 C ${f(rw - 1)} 79, 73 ${f(base)}, 50 ${f(base + 1)} C 27 ${f(base)}, ${f(lw + 1)} 79, ${f(lw)} 61 C ${f(lw - 1)} 40, 29 ${f(ty + 2)}, 47 ${f(ty)} Z`;
    }
    case "pebble": {
      const ty = 17 + squash * 4.8 - breath * 1.3;
      const lw = 13 - squash * 3 - breath * 0.8;
      const rw = 88 + squash * 3 + breath * 0.8;
      const w = wave * 1.3;
      return `M ${f(38 + drag * 2)} ${f(ty)} C ${f(57 + drag * 1.6)} ${f(ty - 1)}, 78 24, ${f(rw - 2)} 44 C ${f(rw + 4)} 64, 82 ${f(85 - w)}, 59 ${f(87 - w * 0.5)} C 35 ${f(89 + w * 0.5)}, ${f(lw + 2)} 82, ${f(lw)} 60 C ${f(lw - 2)} 37, 21 ${f(ty + 2)}, ${f(38 + drag * 2)} ${f(ty)} Z`;
    }
    case "clover": {
      const ty = 21 + squash * 4.2 - breath * 1.2;
      const lw = 15 - squash * 2.8 - breath * 0.8;
      const rw = 85 + squash * 2.8 + breath * 0.8;
      const by = 84 + breath * 0.6;
      const w = wave * 1.3 + drag * 1.1;
      return `M 50 ${f(ty + 5)} C ${f(58 + drag)} ${f(ty - 8)}, 85 ${f(ty - 4)}, ${f(rw)} ${f(37 - drag)} C ${f(rw + 3)} 46, ${f(rw - 5)} 49, ${f(rw - 4)} 53 C ${f(rw + 4)} 61, ${f(rw + 1)} ${f(by + 2 - w)}, 66 ${f(by + 3 - w)} C 56 ${f(by + 3)}, 54 ${f(by - 4)}, 50 ${f(by - 4)} C 46 ${f(by - 4)}, 44 ${f(by + 3)}, 34 ${f(by + 3 + w)} C ${f(lw - 1)} ${f(by + 2 + w)}, ${f(lw - 4)} 61, ${f(lw + 4)} 53 C ${f(lw + 5)} 49, ${f(lw - 3)} 46, ${f(lw)} ${f(37 + drag)} C 15 ${f(ty - 4)}, ${f(42 + drag)} ${f(ty - 8)}, 50 ${f(ty + 5)} Z`;
    }
    case "ghost": {
      const ty = 15 + squash * 4.8 - breath * 1.4;
      const lw = 16 - squash * 2.8 - breath * 0.8;
      const rw = 84 + squash * 2.8 + breath * 0.8;
      const hem = 85.5;
      const dip = 76.5 + breath * 0.6;
      const w1 = wave * 2.2 + drag * 1.4;
      const w2 = Math.cos(wave * 1.6) * 1.8 - drag * 1.1;
      const hemShift = drag * 2.6;
      return `M ${f(50 + drag * 1.4)} ${f(ty)} C 71 ${f(ty)}, ${f(rw)} 28, ${f(rw)} 50 L ${f(rw + 1 - hemShift * 0.4)} ${f(hem - 6 - w1)} C ${f(rw + 1 - hemShift * 0.5)} ${f(hem + 2 - w1)}, ${f(76 - hemShift * 0.5)} ${f(hem + 3 - w1)}, ${f(70 - hemShift * 0.4)} ${f(dip)} C ${f(64 - hemShift * 0.3)} ${f(dip - 1)}, ${f(59 - hemShift * 0.2)} ${f(hem + 2 + w2)}, ${f(50 - hemShift * 0.2)} ${f(hem + 2 + w2)} C ${f(41 - hemShift * 0.2)} ${f(hem + 2 - w2)}, ${f(36 - hemShift * 0.3)} ${f(dip - 1)}, ${f(30 - hemShift * 0.4)} ${f(dip)} C ${f(24 - hemShift * 0.5)} ${f(hem + 3 + w1)}, ${f(lw - 1 - hemShift * 0.5)} ${f(hem + 2 + w1)}, ${f(lw - 1 - hemShift * 0.4)} ${f(hem - 6 + w1)} L ${f(lw)} 50 C ${f(lw)} 28, 29 ${f(ty)}, ${f(50 + drag * 1.4)} ${f(ty)} Z`;
    }
    case "star":
      return starPillowPath(breath, wave, squash, drag);
  }
}

// packages/web/src/identity/living-culture-props.ts
var LIVING_CULTURE_PROP_SLOTS = 12;
var INK = "var(--yg-text)";
var BRAND = "var(--yg-brand)";
var SUCCESS = "var(--yg-success-fill)";
var DANGER = "var(--yg-danger-fill)";
var SHUTTER_GLYPHS = ["\xB7", "+", "1", "0", "*", "="];
var SHUTTER_OFFSETS = [
  [-7, -5.5],
  [7, -5.5],
  [-7, 5.5],
  [7, 5.5]
];
var CODE_GLYPHS = ["1", "0", "+", "1", "0"];
var FIREWORK_ANGLES_DEG = [-165, -142, -118, -90, -62, -38, -15, 12];
var FIREWORK_COLORS = [BRAND, INK, SUCCESS, BRAND, INK, SUCCESS, BRAND, INK];
var FIREWORK_INNER = ["+", "\xB7", "*", "1", "+", "\xB7", "*", "0"];
var FIREWORK_PEAK = ["*", "+", "=", "*", "+", "=", "*", "+"];
var PRIMARY_RADII = [41, 49, 55];
var PRIMARY_SIZES = [2.4, 3, 2.2];
var PRIMARY_OPACITIES = [0.92, 0.94, 0.72];
var SHIMMER_INDICES = [0, 2, 3, 5, 6];
var SHIMMER_DROP = [2.5, 5.5, 8.5];
var SHIMMER_OPACITIES = [0.64, 0.42, 0.24];
var POKE_POINTS = [
  [16, 22, "+", INK],
  [34, 8, "\xB7", BRAND],
  [50, 4, "*", BRAND],
  [66, 8, "\xB7", INK],
  [84, 22, "+", INK]
];
function computeStaticPropSpecs(state, prop = null) {
  if (prop) return computeStaticSpecsForObject(prop);
  switch (state) {
    case "ready":
      return [];
    case "thinking":
      return [
        { glyph: "\xB7", cx: 75, cy: 29, r: 2.2, color: INK, opacity: 0.58 },
        { glyph: "+", cx: 83, cy: 19, r: 2.9, color: INK, opacity: 0.78 },
        { glyph: "0", cx: 93, cy: 8, r: 3.4, color: INK, opacity: 0.94 }
      ];
    case "working":
      return [
        { glyph: "+", cx: 8, cy: 28, r: 3.1, color: INK, opacity: 0.78 },
        { glyph: "*", cx: 82, cy: 11, r: 3.7, color: BRAND, opacity: 0.98 },
        { glyph: "1", cx: 92, cy: 28, r: 3.1, color: INK, opacity: 0.84 }
      ];
    case "waiting":
      return [
        { glyph: "*", cx: 86, cy: 14, r: 3.8, color: BRAND, opacity: 0.98 },
        { glyph: "\xB7", cx: 78, cy: 14, r: 2.2, color: INK, opacity: 0.7 }
      ];
    case "blocked":
      return [
        { glyph: "\xD7", cx: 10, cy: 23, r: 3.6, color: DANGER, opacity: 0.96 },
        { glyph: "\xD7", cx: 90, cy: 23, r: 3.6, color: DANGER, opacity: 0.96 }
      ];
    case "done":
      return [{ glyph: "=", cx: 86, cy: 14, r: 3.9, color: SUCCESS, opacity: 0.96 }];
  }
}
function computeStaticSpecsForObject(prop) {
  if (prop === "laptop") {
    return [{ glyph: "1", cx: 75, cy: 52, r: 2, color: INK, opacity: 0.56 }];
  }
  if (prop === "coffee") {
    return [{ glyph: "\xB7", cx: 80, cy: 61, r: 1.7, color: INK, opacity: 0.5 }];
  }
  if (prop === "bulb") {
    return [{ glyph: "+", cx: 84, cy: 2, r: 2, color: BRAND, opacity: 0.72 }];
  }
  return [];
}
var SHUTTER_EXPAND = [0.72, 1, 1.18];
var SHUTTER_RADII = [2, 2.25, 1.65];
var SHUTTER_OPACITIES = [0.88, 0.86, 0.44];
function buildShutterCurtainAt(anchor, localElapsed, tickSeed) {
  const step = Math.min(2, Math.floor(localElapsed / 0.062));
  const [ax, ay] = anchor;
  const expand = SHUTTER_EXPAND[step] ?? 1;
  const r = SHUTTER_RADII[step] ?? 2;
  const opacity = SHUTTER_OPACITIES[step] ?? 0.75;
  const out = [];
  for (let i = 0; i < SHUTTER_OFFSETS.length; i += 1) {
    const offset = SHUTTER_OFFSETS[i];
    if (!offset) continue;
    const glyph = step === 2 ? "\xB7" : SHUTTER_GLYPHS[(step * 2 + i + tickSeed) % SHUTTER_GLYPHS.length] ?? "+";
    out.push({
      glyph,
      cx: Number((ax + offset[0] * expand).toFixed(1)),
      cy: Number((ay + offset[1] * expand).toFixed(1)),
      r,
      color: step === 0 && i === 1 ? BRAND : INK,
      opacity
    });
  }
  return out;
}
function polarPoint(deg, radius, centerY = 47) {
  const rad = deg * Math.PI / 180;
  return [
    Number((50 + Math.cos(rad) * radius).toFixed(1)),
    Number((centerY + Math.sin(rad) * radius).toFixed(1))
  ];
}
function seedAngleJitter(phaseSeed) {
  return (Math.floor(phaseSeed * 19) % 13 - 6) * 0.9;
}
function computeDoneIgnition(elapsed, jitter) {
  const ring = elapsed < 0.075 ? 36 : 40;
  return [1, 3, 5, 7].map((idx, slotIdx) => {
    const [cx2, cy] = polarPoint((FIREWORK_ANGLES_DEG[idx] ?? -90) + jitter, ring, 50);
    return {
      glyph: slotIdx % 2 === 0 ? "\xB7" : "+",
      cx: cx2,
      cy,
      r: 2.7,
      color: FIREWORK_COLORS[idx] ?? BRAND,
      opacity: 0.9
    };
  });
}
function pickBurstGlyph(step, index) {
  if (step === 0) return FIREWORK_INNER[index] ?? "+";
  if (step === 1) return FIREWORK_PEAK[index] ?? "*";
  return index % 2 === 0 ? "*" : "\xB7";
}
function computeDonePrimaryBurst(elapsed, jitter) {
  const step = Math.min(2, Math.floor((elapsed - 0.15) / 0.41 * 3));
  const baseRadius = PRIMARY_RADII[step] ?? 52;
  const rSize = PRIMARY_SIZES[step] ?? 3.2;
  const opacity = PRIMARY_OPACITIES[step] ?? 0.9;
  const out = [];
  for (let i = 0; i < FIREWORK_ANGLES_DEG.length; i += 1) {
    const deg = (FIREWORK_ANGLES_DEG[i] ?? -90) + jitter;
    const [cx2, cy] = polarPoint(deg, baseRadius + i % 2 * 3.2, 45);
    out.push({
      glyph: pickBurstGlyph(step, i),
      cx: cx2,
      cy,
      r: rSize,
      color: FIREWORK_COLORS[i] ?? BRAND,
      opacity
    });
  }
  return out;
}
function pickShimmerGlyph(step, idx) {
  if (step === 0) return idx % 2 === 0 ? "+" : "\xB7";
  if (step === 1) return idx % 2 === 0 ? "\xB7" : "*";
  return "\xB7";
}
function computeDoneShimmerCascade(elapsed, jitter) {
  const step = Math.min(2, Math.floor((elapsed - 0.56) / 0.26 * 3));
  const dropY = SHIMMER_DROP[step] ?? 7;
  const opacity = SHIMMER_OPACITIES[step] ?? 0.56;
  const radius = 58 + step * 2.5;
  const rSize = step === 2 ? 2.1 : 2.6;
  const out = [];
  for (let idx = 0; idx < SHIMMER_INDICES.length; idx += 1) {
    const ray = SHIMMER_INDICES[idx] ?? 0;
    if (step === 2 && idx % 2 === 1) continue;
    const [cx2, cy] = polarPoint((FIREWORK_ANGLES_DEG[ray] ?? -90) + jitter, radius, 45);
    out.push({
      glyph: pickShimmerGlyph(step, idx),
      cx: cx2,
      cy: Number((cy + dropY).toFixed(1)),
      r: rSize,
      color: FIREWORK_COLORS[ray] ?? BRAND,
      opacity
    });
  }
  return out;
}
function computeLaptopSparks(nowMs, tickOffset) {
  const tick = Math.floor(nowMs / 240) + tickOffset;
  const phase = tick % 3;
  return [
    {
      glyph: CODE_GLYPHS[tick % CODE_GLYPHS.length] ?? "1",
      cx: 74.5 + (phase === 1 ? 1.5 : 0),
      cy: 54 - phase * 3.8,
      r: 2,
      color: phase === 1 ? BRAND : INK,
      opacity: phase === 2 ? 0.3 : 0.68
    }
  ];
}
function computeCoffeeSteam(nowMs, tickOffset) {
  const tick = Math.floor(nowMs / 420) + tickOffset;
  const p = tick % 3;
  return [
    {
      glyph: "\xB7",
      cx: 79.5 + (p === 1 ? 1.4 : 0),
      cy: 63 - p * 4.4,
      r: 1.7,
      color: INK,
      opacity: p === 2 ? 0.24 : 0.56
    }
  ];
}
function computeBulbSparks(nowMs, tickOffset) {
  const tick = Math.floor(nowMs / 380) + tickOffset;
  const aha = tick % 4 === 2;
  return [
    {
      glyph: aha ? "+" : "\xB7",
      cx: 84,
      cy: 1.8,
      r: aha ? 2.2 : 1.7,
      color: aha ? BRAND : INK,
      opacity: aha ? 0.85 : 0.48
    }
  ];
}
function computeAmbientSparksForObject(prop, nowMs, phaseSeed) {
  const tickOffset = Math.floor(phaseSeed * 7);
  if (prop === "laptop") return computeLaptopSparks(nowMs, tickOffset);
  if (prop === "coffee") return computeCoffeeSteam(nowMs, tickOffset);
  if (prop === "bulb") return computeBulbSparks(nowMs, tickOffset);
  return [];
}
function computeObjectMotion(prop, state, elapsed, t, phaseSeed) {
  if (!prop) return { opacity: 0, dx: 0, dy: 0, rot: 0, scale: 1 };
  const isDoneMedal = state === "done" && prop === "medal";
  const delay = isDoneMedal ? 0.78 + phaseSeed % 1 * 0.055 : 0;
  const local = elapsed - delay;
  if (local < 0.095) return { opacity: 0, dx: 0, dy: 0, rot: 0, scale: 0.86 };
  if (local < 0.185) {
    const pop = local < 0.14 ? 1.05 : 1.01;
    return { opacity: local < 0.14 ? 0.88 : 1, dx: 0, dy: 0, rot: 0, scale: pop };
  }
  return computeLiveObjectPose(prop, t, phaseSeed);
}
function computeLiveObjectPose(prop, t, phaseSeed) {
  switch (prop) {
    case "laptop": {
      const tap = Math.max(0, Math.sin(t * 9.5));
      return { opacity: 1, dx: 0, dy: tap * 0.9, rot: Math.sin(t * 4.7) * 1.6, scale: 1 };
    }
    case "magnifier":
      return {
        opacity: 1,
        dx: Math.sin(t * 2.3) * 5.2,
        dy: Math.cos(t * 2.3) * 2,
        rot: Math.sin(t * 2.3) * 8.5,
        scale: 1
      };
    case "wrench":
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 5.4) * 1.2,
        rot: Math.sin(t * 5.4) * 13,
        scale: 1
      };
    case "document":
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 2.2) * 1.4,
        rot: Math.sin(t * 1.6) * 2.8,
        scale: 1
      };
    case "bulb": {
      const pulse = Math.sin(t * 3.1) > 0.72 ? 1.07 : 1;
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 2.2) * 2.1,
        rot: Math.sin(t * 1.5) * 4,
        scale: pulse
      };
    }
    case "card": {
      const cycle = (t + phaseSeed * 0.35) % 2.6 / 2.6;
      const hop = cycle < 0.22 ? -Math.sin(cycle / 0.22 * Math.PI) * 3.8 : Math.sin(t * 2) * 1.2;
      return { opacity: 1, dx: 0, dy: hop, rot: cycle < 0.22 ? 4 : 0, scale: 1 };
    }
    case "coffee":
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 1.8) * 1.4,
        rot: Math.sin(t * 1.4) * 2.5,
        scale: 1
      };
    case "shield":
      return { opacity: 1, dx: 0, dy: 0, rot: 0, scale: 1 };
    case "medal":
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 2) * 1.5,
        rot: Math.sin(t * 1.5) * 2.5,
        scale: 1
      };
    case "heart": {
      const beat = Math.max(0, Math.sin(t * 3.6)) ** 4 * 0.13;
      return {
        opacity: 1,
        dx: 0,
        dy: Math.sin(t * 2.1) * 2,
        rot: Math.sin(t * 1.7) * 5,
        scale: 1 + beat
      };
    }
    case "bolt":
      return {
        opacity: 1,
        dx: Math.sin(t * 18) * 0.7,
        dy: Math.sin(t * 4.5) * 1.8,
        rot: Math.sin(t * 9) * 4.5,
        scale: 1.02 + Math.abs(Math.sin(t * 5)) * 0.06
      };
    case "zzz":
      return {
        opacity: 0.75 + Math.sin(t * 1.4) * 0.22,
        dx: Math.sin(t * 1.1) * 1.8,
        dy: -(t * 3.5 % 5.5),
        rot: Math.sin(t * 0.9) * 3,
        scale: 1
      };
  }
}
function computeDoneSequenceSpecs(prop, elapsed, nowMs, phaseSeed) {
  const stagger = phaseSeed % 1 * 0.055;
  const t = Math.max(0, elapsed - stagger);
  const jitter = seedAngleJitter(phaseSeed);
  if (t < 0.15) return computeDoneIgnition(t, jitter);
  if (t < 0.56) return computeDonePrimaryBurst(t, jitter);
  if (t < 0.8) return computeDoneShimmerCascade(t, jitter);
  if (prop && t < 1.04) {
    return buildShutterCurtainAt(PROP_ANCHOR_COORDS[prop], t - 0.8, Math.floor(phaseSeed * 7));
  }
  return prop ? computeAmbientSparksForObject(prop, nowMs, phaseSeed) : computeStaticPropSpecs("done", null);
}
function buildPokeSpark(point, step, spread) {
  const [px, py, glyph, color] = point;
  const dx = px > 50 ? spread : px < 50 ? -spread : 0;
  return {
    glyph: step === 2 ? "\xB7" : glyph,
    cx: px + dx,
    cy: py - spread * 0.75,
    r: step === 2 ? 2.1 : 3.2,
    color,
    opacity: step === 2 ? 0.52 : 0.94
  };
}
function computePropTransitionCurtain(prop, prevProp, elapsed, tickSeed) {
  const nextAnchor = PROP_ANCHOR_COORDS[prop];
  const enterCurtain = buildShutterCurtainAt(nextAnchor, elapsed, tickSeed);
  if (!prevProp || prevProp === prop || elapsed >= 0.12) return enterCurtain;
  const prevAnchor = PROP_ANCHOR_COORDS[prevProp];
  const dist = Math.hypot(nextAnchor[0] - prevAnchor[0], nextAnchor[1] - prevAnchor[1]);
  if (dist < 28) return enterCurtain;
  return [
    ...enterCurtain,
    { glyph: "\xB7", cx: prevAnchor[0] - 4, cy: prevAnchor[1], r: 1.7, color: INK, opacity: 0.55 },
    { glyph: "\xB7", cx: prevAnchor[0] + 4, cy: prevAnchor[1], r: 1.7, color: INK, opacity: 0.55 }
  ];
}
function selectBasePropSpecs(state, prop, prevProp, elapsed, nowMs, phaseSeed) {
  const tickSeed = Math.floor(phaseSeed * 7);
  if (state === "done" && (prop === "medal" || prop === null)) {
    return computeDoneSequenceSpecs(prop, elapsed, nowMs, phaseSeed);
  }
  if (!prop) {
    return prevProp && elapsed < 0.18 ? buildShutterCurtainAt(PROP_ANCHOR_COORDS[prevProp], elapsed, tickSeed) : [];
  }
  if (elapsed < 0.19) {
    return computePropTransitionCurtain(prop, prevProp, elapsed, tickSeed);
  }
  return computeAmbientSparksForObject(prop, nowMs, phaseSeed);
}
function computeAnimatedPropSpecs(state, prop, prevProp, elapsed, nowMs, phaseSeed, pokeElapsed) {
  const base = selectBasePropSpecs(state, prop, prevProp, elapsed, nowMs, phaseSeed);
  if (pokeElapsed === null || pokeElapsed >= 0.34 || base.length > 6) return base;
  const step = Math.min(2, Math.floor(pokeElapsed / 0.11));
  const spread = step === 0 ? 0 : step === 1 ? 4.2 : 7.2;
  const pokeSpecs = POKE_POINTS.map((point) => buildPokeSpark(point, step, spread));
  return [...base, ...pokeSpecs].slice(0, LIVING_CULTURE_PROP_SLOTS);
}
function queryPropSlots(svg) {
  const groups = Array.from(svg.querySelectorAll(".yg-lc-prop"));
  const slots = [];
  for (const group of groups) {
    const dot = group.querySelector(".yg-lc-prop-dot");
    const path = group.querySelector(".yg-lc-prop-path");
    const rect = group.querySelector(".yg-lc-prop-rect");
    if (dot && path && rect) slots.push({ group, dot, path, rect });
  }
  return slots;
}
function applySinglePropSlot(slot, spec) {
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
function applyPropSpecsToDom(slots, specs, cache) {
  for (let i = 0; i < slots.length; i += 1) {
    const slot = slots[i];
    if (!slot) continue;
    const spec = specs[i];
    const sig = spec ? `${spec.glyph}|${spec.cx}|${spec.cy}|${spec.r}|${spec.color}|${spec.opacity.toFixed(2)}` : "off";
    if (cache[i] === sig) continue;
    cache[i] = sig;
    applySinglePropSlot(slot, spec);
  }
}

// packages/web/src/identity/living-culture-engine.ts
function readyPose(t, lidL, lidR, buoyancy) {
  const glancePhase = t * 0.24 % 1;
  const glanceX = glancePhase > 0.72 && glancePhase < 0.84 ? 3.8 : glancePhase > 0.34 && glancePhase < 0.44 ? -3.4 : 0;
  return {
    tx: glanceX * 0.22,
    ty: Math.sin(t * 1.65) * 1.25 * buoyancy,
    trot: Math.sin(t * 0.9) * 1.4 + glanceX * 0.45,
    tsq: Math.sin(t * 1.65 - 0.6) * 0.04,
    tgx: glanceX,
    tgy: glanceX !== 0 ? -0.9 : 0,
    lidL,
    lidR,
    eyeScale: 1,
    breath: Math.sin(t * 1.65) * 0.7,
    wave: Math.sin(t * 1.35) * 0.55,
    eyeMode: "round"
  };
}
function workingPose(t, elapsed, lidL, lidR, elasticity) {
  const cycle = t * 0.45 % 1;
  const saccadeX = cycle < 0.22 ? -3.4 : cycle < 0.44 ? 1.8 : cycle < 0.66 ? 5.2 : cycle < 0.84 ? 3.8 : 0.6;
  const saccadeY = cycle >= 0.66 && cycle < 0.84 ? -1.4 : 2.8;
  const leanIn = elapsed < 0.18 ? 0.22 * (1 - elapsed / 0.18) : 0;
  const cadence = Math.max(0, Math.sin(t * 9.5));
  return {
    tx: saccadeX * 0.44,
    ty: cadence * 1.15 - 0.7 + leanIn * 6,
    trot: saccadeX * 0.55,
    tsq: (cadence * 0.13 + leanIn) * elasticity,
    tgx: saccadeX,
    tgy: saccadeY,
    lidL: lidL * (cycle < 0.66 ? 0.92 : 1),
    lidR,
    eyeScale: 1.02,
    breath: Math.sin(t * 3.4) * 0.9,
    wave: Math.sin(t * 5.2) * 1.25,
    eyeMode: "round"
  };
}
function thinkingPose(t, lidL, lidR, buoyancy) {
  const drift = Math.sin(t * 1.05);
  const nod = Math.sin(t * 2.1);
  return {
    tx: drift * 2.2 - 1,
    ty: (-2.5 + Math.sin(t * 1.75) * 1.8) * buoyancy,
    trot: -5.8 + drift * 2.4,
    tsq: -0.11 + nod * 0.06,
    tgx: 4.4 + drift * 1.6,
    tgy: -4.9 + Math.cos(t * 1.2) * 1,
    lidL: Math.min(lidL, 0.74),
    lidR: Math.min(lidR, 1.04),
    eyeScale: 1,
    breath: Math.sin(t * 1.55) * 0.75,
    wave: Math.sin(t * 2) * 0.85,
    eyeMode: "round"
  };
}
function waitingPose(t, phaseSeed, lidL, lidR, buoyancy) {
  const cycle = (t + phaseSeed * 0.35) % 2.6 / 2.6;
  let hopY = Math.sin(t * 1.9) * 1.1 * buoyancy;
  let hopSq = 0;
  let hopRot = Math.sin(t * 1.35) * 2.2;
  if (cycle < 0.06) {
    hopY = 2.6;
    hopSq = 0.22;
  } else if (cycle < 0.16) {
    const arc = Math.sin((cycle - 0.06) / 0.1 * Math.PI);
    hopY = -arc * 6.4 * buoyancy;
    hopSq = -arc * 0.2;
    hopRot = arc * 4.2;
  } else if (cycle < 0.24) {
    const arc = Math.sin((cycle - 0.16) / 0.08 * Math.PI);
    hopY = -arc * 3 * buoyancy;
    hopSq = -arc * 0.1;
    hopRot = -arc * 2.4;
  }
  return {
    tx: 0,
    ty: hopY,
    trot: hopRot,
    tsq: hopSq,
    tgx: 1.6 + Math.sin(t * 0.9) * 1.4,
    tgy: -1.8,
    lidL,
    lidR,
    eyeScale: 1.07,
    breath: Math.sin(t * 1.75) * 0.65,
    wave: Math.sin(t * 2.5) * 0.75,
    eyeMode: "round"
  };
}
function blockedPose(t, elapsed, elasticity) {
  const impact = elapsed < 0.14 ? 1 - elapsed / 0.14 : 0;
  const shake = elapsed < 0.52 ? Math.sin(elapsed * 30) * Math.exp(-elapsed * 5.2) * 5.4 : 0;
  return {
    tx: shake,
    ty: 3.6 + impact * 2.2,
    trot: -2.4 + shake * 0.85,
    tsq: (0.22 + impact * 0.16) * elasticity,
    tgx: 0,
    tgy: 2.6,
    lidL: 1,
    lidR: 1,
    eyeScale: 1.04,
    breath: Math.sin(t * 0.8) * 0.22,
    wave: 0,
    eyeMode: "cross"
  };
}
function doneArcMetrics(elapsed, buoyancy, elasticity) {
  if (elapsed < 0.15) {
    return { ty: 5.2, tsq: 0.42 * elasticity, trot: 0, lid: 0.14, eyeMode: "round" };
  }
  if (elapsed < 0.48) {
    const p = (elapsed - 0.15) / 0.33;
    const arc = Math.sin(p * Math.PI);
    return {
      ty: -arc * 13.8 * Math.min(1.18, buoyancy),
      tsq: -arc * 0.36 * elasticity,
      trot: Math.sin(p * Math.PI * 2) * 8.2,
      lid: 1,
      eyeMode: "smile"
    };
  }
  if (elapsed < 0.68) {
    const bounce = Math.sin((elapsed - 0.48) / 0.2 * Math.PI);
    return {
      ty: bounce * 3,
      tsq: bounce * 0.24 * elasticity,
      trot: -bounce * 3.2,
      lid: 1,
      eyeMode: "smile"
    };
  }
  if (elapsed < 0.9) {
    const mini = Math.sin((elapsed - 0.68) / 0.22 * Math.PI);
    return {
      ty: -mini * 4.4 * buoyancy,
      tsq: -mini * 0.14 * elasticity,
      trot: mini * 3.6,
      lid: 1,
      eyeMode: "smile"
    };
  }
  return null;
}
function donePose(t, elapsed, phaseSeed, buoyancy, elasticity) {
  const local = Math.max(0, elapsed - phaseSeed % 1 * 0.055);
  const beat = doneArcMetrics(local, buoyancy, elasticity);
  return {
    tx: 0,
    ty: beat ? beat.ty : Math.sin(t * 2.1) * 1.15 * buoyancy,
    trot: beat ? beat.trot : Math.sin(t * 1.45) * 2.4,
    tsq: beat ? beat.tsq : 0,
    tgx: 0,
    tgy: beat ? 0 : -1.1,
    lidL: beat ? beat.lid : 1,
    lidR: beat ? beat.lid : 1,
    eyeScale: beat?.eyeMode === "smile" ? 1.06 : 1,
    breath: Math.sin(t * 1.75) * 0.72,
    wave: Math.sin(t * 2.9) * 0.85,
    eyeMode: beat ? beat.eyeMode : "smile"
  };
}
function applyPropActing(target, prop, t) {
  if (!prop) return;
  if (prop === "heart") {
    target.eyeMode = "smile";
    target.trot = 4.2 + Math.sin(t * 2.1) * 2.8;
    target.ty = Math.sin(t * 2.2) * 1.6 - 1.2;
    target.eyeScale = 1.08;
    return;
  }
  if (prop === "bolt") {
    target.eyeMode = "round";
    target.eyeScale = 1.16;
    target.tsq = -0.18 + Math.sin(t * 14) * 0.05;
    target.ty = -3.4;
    target.tgy = -2.2;
    return;
  }
  if (prop === "zzz") {
    target.eyeMode = "sleep";
    target.tx = 0;
    target.ty = 2.4 + Math.sin(t * 0.95) * 1.2;
    target.trot = -3.2 + Math.sin(t * 0.75) * 1.6;
    target.tsq = 0.1 + Math.sin(t * 0.95) * 0.06;
    target.tgx = 0;
    target.tgy = 1.6;
    target.breath = Math.sin(t * 0.95) * 1.15;
    return;
  }
  if (prop === "coffee") {
    target.lidL = Math.min(target.lidL, 0.82);
    target.lidR = Math.min(target.lidR, 0.82);
    target.trot = Math.sin(t * 1.2) * 2.6;
    return;
  }
  if (prop === "magnifier") {
    target.tgx = 4.6 + Math.sin(t * 2.3) * 2.2;
    target.tgy = 2.4;
    target.trot = 3.8 + Math.sin(t * 2.3) * 2.5;
  }
}
function computePoseTarget(state, prop, culture, t, elapsed, lidL, lidR) {
  const { buoyancy, elasticity } = culture.physics;
  let target;
  switch (state) {
    case "ready":
      target = readyPose(t, lidL, lidR, buoyancy);
      break;
    case "working":
      target = workingPose(t, elapsed, lidL, lidR, elasticity);
      break;
    case "thinking":
      target = thinkingPose(t, lidL, lidR, buoyancy);
      break;
    case "waiting":
      target = waitingPose(t, culture.phaseSeed, lidL, lidR, buoyancy);
      break;
    case "blocked":
      target = blockedPose(t, elapsed, elasticity);
      break;
    case "done":
      target = donePose(t, elapsed, culture.phaseSeed, buoyancy, elasticity);
      break;
  }
  applyPropActing(target, prop, t);
  return target;
}
function applyGazeOverrides(target, state, prop, externalGaze, followPointer, svg) {
  if (state === "blocked" || state === "done" || prop === "zzz" || prop === "heart") return;
  if (externalGaze !== null) {
    target.tgx = externalGaze * 6.8;
    target.tgy = 4.2;
    target.trot = externalGaze * 5.8;
    target.tsq = -Math.abs(externalGaze) * 0.14;
    return;
  }
  if (!followPointer || !pointerState.active) return;
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0) return;
  const dx = pointerState.x - (rect.left + rect.width / 2);
  const dy = pointerState.y - (rect.top + rect.height / 2);
  const dist = Math.hypot(dx, dy) || 1;
  const pull = Math.min(1, dist / 220);
  target.tgx = target.tgx * 0.25 + dx / dist * pull * 5.6;
  target.tgy = target.tgy * 0.25 + dy / dist * pull * 3.8;
  target.trot += dx / dist * pull * 3.6;
}
var pointerState = { x: -1, y: -1, active: false };
var activeInstances = /* @__PURE__ */ new Set();
var rafHandle = 0;
var lastTimestamp = 0;
var globalListenersAttached = false;
function handlePointerMove(event) {
  pointerState.x = event.clientX;
  pointerState.y = event.clientY;
  pointerState.active = true;
}
function handlePointerLeave() {
  pointerState.active = false;
}
function handleVisibilityChange() {
  if (typeof document !== "undefined" && !document.hidden) wakeScheduler();
}
function attachGlobalListeners() {
  if (globalListenersAttached || typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerleave", handlePointerLeave);
  document.addEventListener("visibilitychange", handleVisibilityChange);
  globalListenersAttached = true;
}
function detachGlobalListenersIfIdle() {
  if (!globalListenersAttached || activeInstances.size > 0) return;
  if (typeof window !== "undefined") {
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerleave", handlePointerLeave);
  }
  if (typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  }
  globalListenersAttached = false;
}
function tickScheduler(now) {
  const dt = lastTimestamp ? Math.min(Math.max(0, (now - lastTimestamp) / 1e3), 0.04) : 0.016;
  lastTimestamp = now;
  let anyRunning = false;
  for (const instance of activeInstances) {
    if (instance.step(now, dt)) anyRunning = true;
  }
  if (anyRunning) {
    rafHandle = requestAnimationFrame(tickScheduler);
  } else {
    rafHandle = 0;
    lastTimestamp = 0;
  }
}
function wakeScheduler() {
  if (typeof requestAnimationFrame === "undefined") return;
  if (!rafHandle && activeInstances.size > 0) {
    rafHandle = requestAnimationFrame(tickScheduler);
  }
}
function stepAxis(axis, target, stiffness, damping, dt) {
  const force = -stiffness * (axis.x - target) - damping * axis.v;
  axis.v += force * dt;
  axis.x += axis.v * dt;
}
var STATIC_POSES = {
  ready: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, lidL: 1, lidR: 1, eyeMode: "round" },
  working: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, lidL: 1, lidR: 1, eyeMode: "round" },
  waiting: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, lidL: 1, lidR: 1, eyeMode: "round" },
  thinking: {
    bodyY: 0,
    rot: -4.5,
    sq: 0,
    gazeX: 3.5,
    gazeY: -4.2,
    lidL: 0.78,
    lidR: 1,
    eyeMode: "round"
  },
  blocked: { bodyY: 2.5, rot: 0, sq: 0.15, gazeX: 0, gazeY: 2, lidL: 1, lidR: 1, eyeMode: "cross" },
  done: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, lidL: 1, lidR: 1, eyeMode: "smile" }
};
function resolveStaticEyeMode(state, prop) {
  if (prop === "zzz") return "sleep";
  if (prop === "heart") return "smile";
  if (prop === "bolt") return "round";
  return STATIC_POSES[state].eyeMode;
}
function isDocumentHidden() {
  return typeof document !== "undefined" && document.hidden;
}
function applyObjectDomTransform(objNode, prop, frame) {
  if (!objNode) return;
  if (!prop || frame.opacity <= 0.01) {
    objNode.setAttribute("opacity", "0");
    return;
  }
  const [ax, ay] = PROP_ANCHOR_COORDS[prop];
  objNode.setAttribute("opacity", frame.opacity.toFixed(2));
  objNode.setAttribute(
    "transform",
    `translate(${(ax + frame.dx).toFixed(2)} ${(ay + frame.dy).toFixed(2)}) rotate(${frame.rot.toFixed(2)}) scale(${frame.scale.toFixed(3)}) translate(${(-ax).toFixed(2)} ${(-ay).toFixed(2)})`
  );
}
function bindLivingCulturePlayback(svg, culture, initial) {
  const bodyNode = svg.querySelector(".yg-lc-body");
  const contourNode = svg.querySelector(".yg-lc-contour");
  const eyeLeft = svg.querySelector(".yg-lc-eye-l");
  const eyeRight = svg.querySelector(".yg-lc-eye-r");
  const eyesRoot = svg.querySelector(".yg-lc-eyes");
  const shadowNode = svg.querySelector(".yg-lc-shadow");
  const objNode = svg.querySelector(".yg-lc-obj");
  if (!bodyNode || !contourNode || !eyeLeft || !eyeRight || !eyesRoot) return void 0;
  const body = bodyNode;
  const contour = contourNode;
  const leftEye = eyeLeft;
  const rightEye = eyeRight;
  const eyes = eyesRoot;
  const propSlots = queryPropSlots(svg);
  const propCache = Array.from({ length: propSlots.length }, () => "");
  const [ex, ey] = culture.eyeCenter;
  const { agility, shadowRx } = culture.physics;
  const halfSpacing = 8.75;
  const media = typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const sp = {
    bodyX: { x: 0, v: 0 },
    bodyY: { x: 0, v: 0 },
    rot: { x: 0, v: 0 },
    sq: { x: 0, v: 0 },
    gazeX: { x: 0, v: 0 },
    gazeY: { x: 0, v: 0 },
    lidL: { x: 1, v: 0 },
    lidR: { x: 1, v: 0 },
    eyeScale: { x: 1, v: 0 },
    secondary: { x: 0, v: 0 }
  };
  let curState = initial.state;
  let curProp = initial.prop;
  let prevProp = null;
  let animated = initial.animated;
  let trackCursor = initial.trackCursor;
  let externalGaze = initial.externalGaze;
  let hovered = false;
  let visible = true;
  let stateStart = typeof performance !== "undefined" ? performance.now() : 0;
  let pokeStart = null;
  let pokeDir = 1;
  let nextBlinkAt = stateStart + 1500 + culture.phaseSeed * 317 % 2300;
  let blinkStartAt = 0;
  let blinkEndAt = 0;
  function applyShadow() {
    if (!shadowNode) return;
    const lift = Math.max(-16, Math.min(8, sp.bodyY.x));
    const scale = Math.max(0.54, Math.min(1.24, 1 + lift * 0.028 + sp.sq.x * 0.34));
    const opacity = Math.max(0.035, Math.min(0.14, 0.095 + lift * 4e-3 + sp.sq.x * 0.04));
    shadowNode.setAttribute("cx", (50 + sp.bodyX.x * 0.55).toFixed(1));
    shadowNode.setAttribute("rx", (shadowRx * scale).toFixed(1));
    shadowNode.setAttribute("ry", (3.2 * Math.sqrt(scale)).toFixed(2));
    shadowNode.setAttribute("fill-opacity", opacity.toFixed(3));
  }
  function applyPose(breath, wave, eyeMode) {
    contour.setAttribute(
      "d",
      livingCultureContourPath(culture.form, breath, wave, sp.sq.x, sp.secondary.x)
    );
    const sx = 1 + sp.sq.x * 0.14;
    const sy = 1 / sx;
    body.setAttribute(
      "transform",
      `translate(50 56) translate(${sp.bodyX.x.toFixed(2)} ${sp.bodyY.x.toFixed(2)}) rotate(${sp.rot.x.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-50 -56)`
    );
    const esc = Math.max(0.86, Math.min(1.18, sp.eyeScale.x));
    const lidLY = Math.max(0.06, Math.min(1.18, sp.lidL.x)) * esc;
    const lidRY = Math.max(0.06, Math.min(1.18, sp.lidR.x)) * esc;
    const gx = sp.gazeX.x;
    const gy = sp.gazeY.x;
    leftEye.setAttribute(
      "transform",
      `translate(${(ex - halfSpacing + gx).toFixed(2)} ${(ey + gy).toFixed(2)}) scale(${esc.toFixed(3)} ${lidLY.toFixed(3)})`
    );
    rightEye.setAttribute(
      "transform",
      `translate(${(ex + halfSpacing + gx).toFixed(2)} ${(ey + gy).toFixed(2)}) scale(${esc.toFixed(3)} ${lidRY.toFixed(3)})`
    );
    eyes.dataset.eyeMode = eyeMode;
    applyShadow();
  }
  function applyStaticPose(state, prop) {
    const pose = STATIC_POSES[state];
    sp.bodyX.x = 0;
    sp.bodyY.x = pose.bodyY;
    sp.rot.x = pose.rot;
    sp.sq.x = pose.sq;
    sp.gazeX.x = pose.gazeX;
    sp.gazeY.x = pose.gazeY;
    sp.lidL.x = pose.lidL;
    sp.lidR.x = pose.lidR;
    sp.eyeScale.x = prop === "bolt" ? 1.14 : 1;
    sp.secondary.x = 0;
    applyPose(0, 0, resolveStaticEyeMode(state, prop));
    applyObjectDomTransform(objNode, prop, {
      opacity: prop ? 1 : 0,
      dx: 0,
      dy: 0,
      rot: 0,
      scale: 1
    });
    if (propSlots.length > 0) {
      applyPropSpecsToDom(propSlots, computeStaticPropSpecs(state, prop), propCache);
    }
  }
  function nextBlinkLids(now, t) {
    if (curState === "done" || curState === "blocked" || curProp === "zzz" || curProp === "heart") {
      return [1, 1];
    }
    if (now >= nextBlinkAt) {
      blinkStartAt = now;
      blinkEndAt = now + 130;
      const isDouble = Math.sin(t * 7.3) > 0.52;
      nextBlinkAt = now + (isDouble ? 245 : 2500 + (culture.phaseSeed * 137 + now * 0.3) % 2700);
    }
    if (now < blinkEndAt) {
      return [0.08, now >= blinkStartAt + 14 ? 0.08 : 0.45];
    }
    return [1, 1];
  }
  let lastStepAt = 0;
  let settledIdleMode = null;
  function setIdleBreath(mode) {
    if (mode) {
      if (svg.dataset.idleBreath !== mode) svg.dataset.idleBreath = mode;
    } else if ("idleBreath" in svg.dataset) {
      delete svg.dataset.idleBreath;
    }
    settledIdleMode = mode;
  }
  function axisSettled(axis, target, posEps, velEps) {
    return Math.abs(axis.x - target) <= posEps && Math.abs(axis.v) <= velEps;
  }
  function isSpringsAtPose(state, prop) {
    const pose = STATIC_POSES[state];
    const targetEyeScale = prop === "bolt" ? 1.14 : 1;
    return axisSettled(sp.bodyX, 0, 0.08, 0.08) && axisSettled(sp.bodyY, pose.bodyY, 0.08, 0.08) && axisSettled(sp.rot, pose.rot, 0.12, 0.12) && axisSettled(sp.sq, pose.sq, 0.015, 0.02) && axisSettled(sp.gazeX, pose.gazeX, 0.08, 0.08) && axisSettled(sp.gazeY, pose.gazeY, 0.08, 0.08) && axisSettled(sp.lidL, pose.lidL, 0.02, 0.04) && axisSettled(sp.lidR, pose.lidR, 0.02, 0.04) && axisSettled(sp.eyeScale, targetEyeScale, 0.02, 0.04) && axisSettled(sp.secondary, 0, 0.03, 0.04);
  }
  function calmIdleMode(now, elapsed) {
    if (hovered || trackCursor || externalGaze !== null || pokeStart !== null) return null;
    if (now < blinkEndAt) return null;
    if (curState === "ready" && curProp === null) return "calm";
    if (curState === "done" && (curProp === null || curProp === "medal") && elapsed > 1.8) {
      return "calm";
    }
    if (curState === "blocked" && curProp === null && elapsed > 0.95) return "subtle";
    return null;
  }
  function staticPoseTarget(state, prop) {
    const pose = STATIC_POSES[state];
    return {
      tx: 0,
      ty: pose.bodyY,
      trot: pose.rot,
      tsq: pose.sq,
      tgx: pose.gazeX,
      tgy: pose.gazeY,
      lidL: pose.lidL,
      lidR: pose.lidR,
      eyeScale: prop === "bolt" ? 1.14 : 1,
      breath: 0,
      wave: 0,
      eyeMode: resolveStaticEyeMode(state, prop)
    };
  }
  function advanceSprings(target, stepDt) {
    const k = agility;
    const damp = Math.sqrt(k);
    stepAxis(sp.bodyX, target.tx, 155 * k, 18 * damp, stepDt);
    stepAxis(sp.bodyY, target.ty, 190 * k, 18 * damp, stepDt);
    stepAxis(sp.rot, target.trot, 145 * k, 16.5 * damp, stepDt);
    stepAxis(sp.sq, target.tsq, 235 * k, 19.5 * damp, stepDt);
    stepAxis(sp.gazeX, target.tgx, 145, 17, stepDt);
    stepAxis(sp.gazeY, target.tgy, 145, 17, stepDt);
    stepAxis(sp.lidL, target.lidL, 500, 29, stepDt);
    stepAxis(sp.lidR, target.lidR, 500, 29, stepDt);
    stepAxis(sp.eyeScale, target.eyeScale, 240, 22, stepDt);
    const secTarget = Math.max(-1.2, Math.min(1.2, -sp.bodyX.v * 0.035 - sp.rot.v * 0.015));
    stepAxis(sp.secondary, secTarget, 85, 10.5, stepDt);
  }
  function syncPropsDom(now, elapsed, t, pokeElapsed) {
    if (objNode) {
      applyObjectDomTransform(
        objNode,
        curProp,
        computeObjectMotion(curProp, curState, elapsed, t, culture.phaseSeed)
      );
    }
    if (propSlots.length === 0) return;
    const specs = computeAnimatedPropSpecs(
      curState,
      curProp,
      prevProp,
      elapsed,
      now,
      culture.phaseSeed,
      pokeElapsed
    );
    applyPropSpecsToDom(propSlots, specs, propCache);
  }
  function resolveStepTarget(now, elapsed, t, idleMode) {
    if (idleMode !== null) return staticPoseTarget(curState, curProp);
    const [blinkL, blinkR] = nextBlinkLids(now, t);
    const activeTarget = computePoseTarget(curState, curProp, culture, t, elapsed, blinkL, blinkR);
    applyGazeOverrides(activeTarget, curState, curProp, externalGaze, trackCursor || hovered, svg);
    return activeTarget;
  }
  function settleToIdle(idleMode) {
    if (settledIdleMode !== idleMode) {
      applyStaticPose(curState, curProp);
      setIdleBreath(idleMode);
    }
    activeInstances.delete(instance);
    detachGlobalListenersIfIdle();
    lastStepAt = 0;
  }
  const instance = {
    step(now, dt) {
      if (!visible || isDocumentHidden() || isPlaybackPaused()) {
        setIdleBreath(null);
        return false;
      }
      const elapsed = Math.max(0, (now - stateStart) / 1e3);
      const pokeElapsed = pokeStart === null ? null : Math.max(0, (now - pokeStart) / 1e3);
      if (pokeElapsed !== null && pokeElapsed >= 0.36) pokeStart = null;
      const idleMode = calmIdleMode(now, elapsed);
      if (idleMode !== null && isSpringsAtPose(curState, curProp)) {
        settleToIdle(idleMode);
        return false;
      }
      setIdleBreath(null);
      const stepDt = lastStepAt > 0 ? Math.min(0.05, Math.max(dt, (now - lastStepAt) / 1e3)) : dt;
      lastStepAt = now;
      const t = (now + culture.phaseSeed * 1e3) / 1e3;
      const target = resolveStepTarget(now, elapsed, t, idleMode);
      advanceSprings(target, stepDt);
      applyPose(target.breath, target.wave, target.eyeMode);
      syncPropsDom(now, elapsed, t, pokeElapsed);
      return true;
    }
  };
  function wakeInstance() {
    if (!animated || media?.matches || !visible) return;
    activeInstances.add(instance);
    attachGlobalListeners();
    wakeScheduler();
  }
  function syncMembership() {
    if (animated && !media?.matches) {
      if (visible) wakeInstance();
      else {
        setIdleBreath(null);
        activeInstances.delete(instance);
        detachGlobalListenersIfIdle();
      }
    } else {
      setIdleBreath(null);
      activeInstances.delete(instance);
      detachGlobalListenersIfIdle();
    }
  }
  const onReducedMotionChange = () => {
    if (media?.matches) {
      setIdleBreath(null);
      applyStaticPose(curState, curProp);
    }
    syncMembership();
  };
  media?.addEventListener("change", onReducedMotionChange);
  const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
    visible = entry ? entry.isIntersecting : true;
    if (!visible) {
      setIdleBreath(null);
      activeInstances.delete(instance);
      detachGlobalListenersIfIdle();
    } else if (animated && !media?.matches) {
      wakeInstance();
    }
  });
  observer?.observe(svg);
  if (!animated || media?.matches) {
    setIdleBreath(null);
    applyStaticPose(curState, curProp);
  }
  syncMembership();
  function isPlaybackPaused() {
    return !animated || Boolean(media?.matches);
  }
  function applyTransition(nextState, nextProp) {
    setIdleBreath(null);
    prevProp = curProp;
    curState = nextState;
    curProp = nextProp;
    stateStart = typeof performance !== "undefined" ? performance.now() : 0;
    sp.sq.v += nextState === "done" ? 3.8 : 2.3;
  }
  return {
    update(next) {
      const changed = next.state !== curState || next.prop !== curProp;
      const wasAnimated = animated;
      animated = next.animated;
      trackCursor = next.trackCursor;
      externalGaze = next.externalGaze;
      if (changed) applyTransition(next.state, next.prop);
      if (isPlaybackPaused() && (changed || wasAnimated)) {
        setIdleBreath(null);
        applyStaticPose(curState, curProp);
      }
      syncMembership();
    },
    poke(strength = 1) {
      if (isPlaybackPaused()) return;
      setIdleBreath(null);
      pokeDir = -pokeDir;
      sp.sq.v += 4.2 * strength;
      sp.bodyY.v -= 26 * strength;
      sp.rot.v += pokeDir * 48 * strength;
      sp.eyeScale.v += 2.6 * strength;
      sp.secondary.v -= pokeDir * 6.5 * strength;
      pokeStart = typeof performance !== "undefined" ? performance.now() : 0;
      wakeInstance();
    },
    setHovered(flag) {
      hovered = flag;
      if (flag && !isPlaybackPaused()) {
        setIdleBreath(null);
        sp.sq.v += 1.8;
        sp.eyeScale.v += 0.9;
        wakeInstance();
      }
    },
    dispose() {
      setIdleBreath(null);
      observer?.disconnect();
      media?.removeEventListener("change", onReducedMotionChange);
      activeInstances.delete(instance);
      detachGlobalListenersIfIdle();
    }
  };
}

// packages/web/src/identity/living-culture.tsx
import { useLayoutEffect, useMemo, useRef } from "react";
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var PROP_SLOT_INDICES = Array.from(
  { length: LIVING_CULTURE_PROP_SLOTS },
  (_, i) => i
);
function PropDotNode({
  spec,
  geo
}) {
  const active = Boolean(spec && geo?.kind === "dot");
  return /* @__PURE__ */ jsx2(
    "circle",
    {
      className: "yg-lc-prop-dot",
      cx: active && spec ? spec.cx : 0,
      cy: active && spec ? spec.cy : 0,
      r: active && geo?.r ? geo.r : 1.8,
      fill: active && spec ? spec.color : "none",
      stroke: "none",
      opacity: active ? "1" : "0"
    }
  );
}
function PropPathNode({
  spec,
  geo
}) {
  const active = Boolean(spec && geo?.kind === "path");
  return /* @__PURE__ */ jsx2(
    "path",
    {
      className: "yg-lc-prop-path",
      d: active && geo?.d ? geo.d : "",
      fill: "none",
      stroke: active && spec ? spec.color : "none",
      strokeWidth: active && geo?.strokeWidth ? geo.strokeWidth : 1.8,
      strokeLinecap: "butt",
      opacity: active ? "1" : "0"
    }
  );
}
function PropRectNode({
  spec,
  geo
}) {
  if (!spec || geo?.kind !== "rect") {
    return /* @__PURE__ */ jsx2(
      "rect",
      {
        className: "yg-lc-prop-rect",
        x: 0,
        y: 0,
        width: 3.6,
        height: 5,
        rx: 1.6,
        fill: "none",
        stroke: "none",
        strokeWidth: 1.55,
        opacity: "0"
      }
    );
  }
  return /* @__PURE__ */ jsx2(
    "rect",
    {
      className: "yg-lc-prop-rect",
      x: geo.rectX ?? 0,
      y: geo.rectY ?? 0,
      width: geo.rectW ?? 3.6,
      height: geo.rectH ?? 5,
      rx: geo.rectRx ?? 1.6,
      fill: "none",
      stroke: spec.color,
      strokeWidth: geo.strokeWidth ?? 1.55,
      opacity: "1"
    }
  );
}
function renderInitialPropSlot(index, spec) {
  const geo = spec ? describeOpticalOperator(spec.glyph, spec.cx, spec.cy, spec.r) : null;
  return /* @__PURE__ */ jsxs2(
    "g",
    {
      className: "yg-lc-prop",
      "data-slot": index,
      opacity: spec ? spec.opacity.toFixed(2) : "0",
      children: [
        /* @__PURE__ */ jsx2(PropDotNode, { spec, geo }),
        /* @__PURE__ */ jsx2(PropPathNode, { spec, geo }),
        /* @__PURE__ */ jsx2(PropRectNode, { spec, geo })
      ]
    },
    index
  );
}
function LivingCultureAvatar({
  seed = "culture-01",
  form,
  pigment,
  state = "ready",
  prop = "auto",
  size = 56,
  animated = true,
  showProps,
  trackCursor = false,
  externalGaze = null,
  label,
  className
}) {
  const culture = useMemo(
    () => resolveLivingCulture(seed, { form, pigment }),
    [seed, form, pigment]
  );
  const propsEnabled = showProps ?? size >= 32;
  const resolvedProp = propsEnabled ? resolveLivingCultureProp(state, prop) : null;
  const initialPropSpecs = propsEnabled ? computeStaticPropSpecs(state, resolvedProp) : [];
  const svgRef = useRef(null);
  const controllerRef = useRef(void 0);
  const latestRef = useRef({ state, prop: resolvedProp, animated, trackCursor, externalGaze });
  latestRef.current = { state, prop: resolvedProp, animated, trackCursor, externalGaze };
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (!propsEnabled && svg.dataset.props !== "none") return;
    const ctrl = bindLivingCulturePlayback(svg, culture, { ...latestRef.current, animated });
    controllerRef.current = ctrl;
    return () => {
      ctrl?.dispose();
      controllerRef.current = void 0;
    };
  }, [culture, propsEnabled, animated]);
  useLayoutEffect(() => {
    controllerRef.current?.update({
      state,
      prop: resolvedProp,
      animated,
      trackCursor,
      externalGaze
    });
  }, [state, resolvedProp, animated, trackCursor, externalGaze]);
  const [ex, ey] = culture.eyeCenter;
  const halfSpacing = 8.75;
  const decorative = label === "";
  const initialEyeMode = resolveStaticEyeMode(state, resolvedProp);
  const initialPath = livingCultureContourPath(culture.form, 0, 0, state === "blocked" ? 0.15 : 0);
  const breathDuration = 5.2 + culture.phaseSeed % 1.6;
  const breathDelay = -(culture.phaseSeed * 1.73 % breathDuration);
  const blinkDuration = 6.4 + culture.phaseSeed * 2.1 % 3.2;
  const blinkDelay = -(culture.phaseSeed * 3.1 % blinkDuration);
  const idleVars = cssVars({
    "--yg-lc-breath-duration": `${breathDuration.toFixed(2)}s`,
    "--yg-lc-breath-delay": `${breathDelay.toFixed(2)}s`,
    "--yg-lc-blink-duration": `${blinkDuration.toFixed(2)}s`,
    "--yg-lc-blink-delay": `${blinkDelay.toFixed(2)}s`
  });
  return /* @__PURE__ */ jsxs2(
    "svg",
    {
      ref: svgRef,
      width: size,
      height: size,
      viewBox: "0 0 100 100",
      className: cx("yg-living-culture yg-agent-avatar", className),
      style: idleVars,
      "data-form": culture.form,
      "data-pigment": culture.pigment,
      "data-state": state,
      "data-prop": resolvedProp ?? "none",
      "data-props": propsEnabled ? "optical" : "none",
      role: decorative ? void 0 : "img",
      "aria-hidden": decorative || void 0,
      "aria-label": decorative ? void 0 : label ?? `${seed} \xB7 ${LIVING_CULTURE_STATE_LABELS[state]}`,
      onPointerEnter: () => controllerRef.current?.setHovered(true),
      onPointerLeave: () => controllerRef.current?.setHovered(false),
      onPointerDown: () => controllerRef.current?.poke(1),
      children: [
        propsEnabled && /* @__PURE__ */ jsx2(
          "ellipse",
          {
            className: "yg-lc-shadow",
            cx: 50,
            cy: 93.5,
            rx: culture.physics.shadowRx,
            ry: 3.2,
            fill: "var(--yg-text)",
            fillOpacity: "0.095"
          }
        ),
        /* @__PURE__ */ jsx2("g", { className: "yg-lc-idle", children: /* @__PURE__ */ jsxs2("g", { className: "yg-lc-body", children: [
          /* @__PURE__ */ jsx2(
            "path",
            {
              className: "yg-lc-contour",
              d: initialPath,
              fill: LIVING_CULTURE_PIGMENT_VARS[culture.pigment]
            }
          ),
          /* @__PURE__ */ jsxs2(
            "g",
            {
              className: "yg-lc-eyes yg-eyes",
              "data-gaze": state,
              "data-eye-mode": initialEyeMode,
              "data-static": "true",
              fill: "var(--boa-color-neutral-850)",
              stroke: "var(--boa-color-neutral-850)",
              children: [
                /* @__PURE__ */ jsxs2("g", { className: "yg-lc-eye-l", transform: `translate(${ex - halfSpacing} ${ey})`, children: [
                  /* @__PURE__ */ jsx2("circle", { className: "yg-lc-dot", r: "3.55", stroke: "none" }),
                  /* @__PURE__ */ jsx2(
                    "path",
                    {
                      className: "yg-lc-smile",
                      d: "M -4.2 1.2 Q 0 -3.6 4.2 1.2",
                      fill: "none",
                      strokeWidth: "2.1",
                      strokeLinecap: "round"
                    }
                  ),
                  /* @__PURE__ */ jsx2(
                    "path",
                    {
                      className: "yg-lc-sleep",
                      d: "M -3.9 -0.6 Q 0 3.3 3.9 -0.6",
                      fill: "none",
                      strokeWidth: "2.0",
                      strokeLinecap: "round"
                    }
                  ),
                  /* @__PURE__ */ jsx2(
                    "path",
                    {
                      className: "yg-lc-cross",
                      d: "M -3.1 -3.1 L 3.1 3.1 M 3.1 -3.1 L -3.1 3.1",
                      fill: "none",
                      strokeWidth: "1.9",
                      strokeLinecap: "round"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs2("g", { className: "yg-lc-eye-r", transform: `translate(${ex + halfSpacing} ${ey})`, children: [
                  /* @__PURE__ */ jsx2("circle", { className: "yg-lc-dot", r: "3.55", stroke: "none" }),
                  /* @__PURE__ */ jsx2(
                    "path",
                    {
                      className: "yg-lc-smile",
                      d: "M -4.2 1.2 Q 0 -3.6 4.2 1.2",
                      fill: "none",
                      strokeWidth: "2.1",
                      strokeLinecap: "round"
                    }
                  ),
                  /* @__PURE__ */ jsx2(
                    "path",
                    {
                      className: "yg-lc-sleep",
                      d: "M -3.9 -0.6 Q 0 3.3 3.9 -0.6",
                      fill: "none",
                      strokeWidth: "2.0",
                      strokeLinecap: "round"
                    }
                  ),
                  /* @__PURE__ */ jsx2(
                    "path",
                    {
                      className: "yg-lc-cross",
                      d: "M -3.1 -3.1 L 3.1 3.1 M 3.1 -3.1 L -3.1 3.1",
                      fill: "none",
                      strokeWidth: "1.9",
                      strokeLinecap: "round"
                    }
                  )
                ] })
              ]
            }
          )
        ] }) }),
        propsEnabled && /* @__PURE__ */ jsx2(LivingCulturePropObject, { prop: resolvedProp, visible: Boolean(resolvedProp) }),
        propsEnabled && /* @__PURE__ */ jsx2("g", { className: "yg-lc-props", children: (animated ? PROP_SLOT_INDICES : initialPropSpecs.map((_, idx) => idx)).map(
          (slotIdx) => renderInitialPropSlot(slotIdx, initialPropSpecs[slotIdx])
        ) })
      ]
    }
  );
}

export {
  LIVING_CULTURE_PROPS,
  LIVING_CULTURE_PROP_LABELS,
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  resolveLivingCulture,
  LivingCultureAvatar
};
