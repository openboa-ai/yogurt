import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateTokens } from "../tokens/generate.mjs";
import { assertNoPurgedCss } from "./dead-css-guard.mjs";

const root = new URL("../..", import.meta.url);
process.chdir(fileURLToPath(root));
for (const required of [
  "packages/web/dist/index.js",
  "packages/web/dist/agent-kit.js",
  "packages/web/dist/THIRD-PARTY-NOTICES.txt",
]) {
  assert.ok(
    existsSync(required),
    `Missing built SDK under packages/web/dist (${required}); run "npm run build" before "npm run check:ui".`,
  );
}
generateTokens({ check: true });
const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const manifest = json("catalog/brand.json"),
  base = json(manifest.sources.primitives),
  ui = json(manifest.sources.roles),
  catalog = json(manifest.sources.components),
  terms = json(manifest.sources.words).terms;
const brandTokens = readFileSync("design/styles/tokens.css", "utf8");
const webTokens = readFileSync("design/styles/ui-tokens.css", "utf8");

// 0. Typography metrics, integer floor, CJK & JetBrains Mono
const { lineHeightScale, lineHeightRoles, tracking, trackingRoles = {} } = ui.typeMetrics;
assert.equal(lineHeightScale, 1.25);
assert(Number.isFinite(tracking), "tracking must be finite");
assert(webTokens.includes(`--yg-type-tracking: ${tracking}em;`));
assert(
  base.type.monoFamily.startsWith('"JetBrains Mono"'),
  "monoFamily must prioritize JetBrains Mono",
);
assert(
  typeof base.type.cjkFamily === "string" && base.type.cjkFamily.includes("Pretendard"),
  "cjkFamily must configure Pretendard CJK fallback",
);
assert(
  brandTokens.includes("unicode-range:") && brandTokens.includes("U+AC00-D7A3"),
  "tokens.css must emit Korean unicode-range metric-matched @font-face",
);
assert(
  brandTokens.includes("size-adjust:"),
  "tokens.css must emit size-adjust for CJK optical height alignment",
);
for (const [role, [sizeKey, weightKey]] of Object.entries(ui.types)) {
  const size = base.type.size[sizeKey];
  const lineHeightRole = lineHeightRoles[role];
  if (lineHeightRole) assert(Object.hasOwn(base.type.lineHeight, lineHeightRole), role);
  const lineHeight = lineHeightRole ? base.type.lineHeight[lineHeightRole] : size * lineHeightScale;
  const weight = base.type.roleWeight[weightKey] ?? base.type.weight[weightKey];
  const trackingKey = trackingRoles[role] ?? "body";
  assert(
    Number.isSafeInteger(size) && size >= 11 && lineHeight >= size,
    `${role} size=${size} line=${lineHeight}`,
  );
  assert(["ui", "body", "heading", "value"].includes(weightKey), role);
  assert(Object.hasOwn(base.type.tracking, trackingKey), role);
  assert(webTokens.includes(`--yg-type-${role}-size: ${size / 16}rem;`), role);
  assert(webTokens.includes(`--yg-type-${role}-line: ${lineHeight / 16}rem;`), role);
  assert(webTokens.includes(`--yg-tracking-${role}: var(--boa-tracking-${trackingKey});`), role);
  assert(
    webTokens.includes(
      `--yg-font-${role}: ${weight} var(--yg-type-${role}-size)/var(--yg-type-${role}-line) var(--boa-font-family);`,
    ),
    role,
  );
}
for (const monoKey of ["mono-xs", "mono-sm", "mono-md", "mono-lg"]) {
  assert(
    webTokens.includes(`--yg-font-${monoKey}:`),
    `missing composite mono token --yg-font-${monoKey}`,
  );
}
for (const axis of [
  '[data-density="compact"]',
  '[data-density="comfortable"]',
  '[data-contrast="high"]',
  '[data-market-convention="kr"]',
]) {
  assert(webTokens.includes(axis), `ui-tokens.css missing axis selector ${axis}`);
}
for (const [name, profile] of Object.entries(ui.motionProfiles ?? {})) {
  assert(Number.isSafeInteger(profile.duration) && profile.duration > 0, name);
  assert(Object.hasOwn(ui.easing, profile.fallback), name);
  assert(
    Array.isArray(profile.samples) &&
      profile.samples.length >= 2 &&
      profile.samples.every(Number.isFinite),
    name,
  );
  assert(
    webTokens.includes(`--yg-motion-${name}: ${profile.duration}ms var(--yg-${profile.fallback});`),
    name,
  );
  assert(
    webTokens.includes(
      `--yg-motion-${name}: ${profile.duration}ms linear(${profile.samples.join(", ")});`,
    ),
    name,
  );
}
for (const path of [
  ...Object.values(manifest.sources),
  ...["symbol", "geometric", "lockup", "wordmark"].map((k) => manifest.signature[k]),
])
  assert(existsSync(path), path);

function parseHex(key) {
  const [family, step] = key.split(".");
  const hex = base.color[family]?.[step];
  assert.match(hex ?? "", /^#[\da-f]{6}$/i, key);
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
}
function resolveColorSpec(spec) {
  if (typeof spec === "string") {
    const [r, g, b] = parseHex(spec);
    return { r, g, b, alpha: 1 };
  }
  assert(
    spec &&
      typeof spec === "object" &&
      typeof spec.token === "string" &&
      typeof spec.alpha === "number",
    String(spec),
  );
  const [r, g, b] = parseHex(spec.token);
  return { r, g, b, alpha: spec.alpha };
}
function srgbChannelToLin(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}
function lumaFromRgb(r, g, b) {
  return 0.2126 * srgbChannelToLin(r) + 0.7152 * srgbChannelToLin(g) + 0.0722 * srgbChannelToLin(b);
}
function luma(spec) {
  const { r, g, b, alpha } = resolveColorSpec(spec);
  assert.equal(alpha, 1, "expected opaque color for standalone luma");
  return lumaFromRgb(r, g, b);
}
function cieLstar(spec) {
  const y = luma(spec);
  return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
}
function contrast(fgSpec, bgSpec) {
  const fg = resolveColorSpec(fgSpec);
  const bg = resolveColorSpec(bgSpec);
  assert.equal(bg.alpha, 1, "expected opaque background color");
  const r = fg.r * fg.alpha + bg.r * (1 - fg.alpha);
  const g = fg.g * fg.alpha + bg.g * (1 - fg.alpha);
  const b = fg.b * fg.alpha + bg.b * (1 - fg.alpha);
  const x = lumaFromRgb(r, g, b),
    y = lumaFromRgb(bg.r, bg.g, bg.b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

assert(!Object.hasOwn(base.color, "gray-green"), "legacy gray-green ramp must be removed");
assert(!Object.hasOwn(base.color, "coral"), "legacy coral ramp must be replaced by terracotta");

// 1. A single grayscale ramp and eighteen chromatic families
const EXPECTED_CHROMATIC_FAMILIES = [
  "slate",
  "blue",
  "indigo",
  "violet",
  "purple",
  "magenta",
  "rose",
  "red",
  "terracotta",
  "orange",
  "ochre",
  "yellow",
  "lime",
  "green",
  "sage",
  "teal",
  "cyan",
  "earth",
];
const EXPECTED_NEUTRAL_STEPS = [
  "0",
  "50",
  "75",
  "100",
  "150",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "750",
  "800",
  "850",
  "900",
  "950",
];
const EXPECTED_CHROMATIC_STEPS = [
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
  "950",
];

assert.deepEqual(
  Object.keys(base.color),
  ["neutral", "canvas", ...EXPECTED_CHROMATIC_FAMILIES],
  "the palette contains a canvas pair, one numbered scale for ink and depth and eighteen color families",
);
assert.deepEqual(Object.keys(base.color.neutral), EXPECTED_NEUTRAL_STEPS);
assert.deepEqual(Object.keys(base.color.canvas), ["0", "950"]);
assert(!Object.hasOwn(ui, "materials"), "appearance alone determines the canvas");
assert.deepEqual(ui.roles.canvas.map(parseHex), [
  [252, 252, 252],
  [18, 18, 18],
]);
for (const family of EXPECTED_CHROMATIC_FAMILIES) {
  const keys = Object.keys(base.color[family]).sort((a, b) => Number(a) - Number(b));
  assert.deepEqual(
    keys,
    EXPECTED_CHROMATIC_STEPS,
    `chromatic family ${family} must share exact 11 uniform steps`,
  );
  for (const step of keys) {
    assert(
      keys.includes(String(1000 - Number(step))),
      `color family ${family} step ${step} must have palindromic twin ${1000 - Number(step)}`,
    );
  }
}

// 2. Yogurt 2.0 (Flat Matte Atelier) Matte Orange (#E27D31), Matte Kiln Red (#C24740), Matte Charcoal (#1A1A18), Zero #FFFFFF/#000000 & Unified Day/Night Fills
for (const [family, steps] of Object.entries(base.color)) {
  for (const [step, hex] of Object.entries(steps)) {
    const up = hex.toUpperCase();
    assert.notEqual(up, "#FFFFFF", `${family}.${step} must never use pure glare #FFFFFF`);
    assert.notEqual(up, "#000000", `${family}.${step} must never use pure void #000000`);
  }
}
assert.equal(
  base.color.orange["500"],
  "#E27D31",
  "Unified Day/Night Matte Orange primary #E27D31 must live at orange.500",
);
assert.equal(
  base.color.orange["600"],
  "#CC6A22",
  "Matte Orange hover/press #CC6A22 must live at orange.600",
);
assert.equal(
  base.color.orange["700"],
  "#994A10",
  "Day AA inline Matte Orange ink #994A10 must live at orange.700",
);
assert.equal(
  base.color.red["500"],
  "#C24740",
  "Unified Day/Night Matte Kiln Red danger fill #C24740 must live at red.500",
);
assert.equal(
  base.color.sage["600"],
  "#537957",
  "Unified Day/Night Matte Botanical Sage success fill #537957 must live at sage.600",
);
assert.equal(
  base.color.ochre["500"],
  "#C69A48",
  "Unified Day/Night Matte Signal Ochre warning fill #C69A48 must live at ochre.500",
);
assert.equal(
  base.color.neutral["0"],
  "#F7F7F5",
  "Matte porcelain peak white #F7F7F5 (non-#FFFFFF) must live at neutral.0",
);
assert.equal(base.color.neutral["100"], "#ECECE9", "Dark ink #ECECE9 must live at neutral.100");
assert.equal(
  base.color.neutral["850"],
  "#1A1A18",
  "Dark raised surface and primary ink #1A1A18 must live at neutral.850",
);
assert.equal(
  base.color.terracotta["600"],
  "#A14635",
  "canonical Light mineral coral terracotta.600",
);
assert.equal(
  base.color.terracotta["300"],
  "#D58673",
  "canonical Dark mineral coral terracotta.300",
);
for (const [role, expectedToken] of [
  ["brand", "orange.500"],
  ["action", "orange.500"],
  ["signal-brand", "orange.500"],
  ["danger-fill", "red.500"],
  ["success-fill", "sage.600"],
  ["warning-fill", "ochre.500"],
  ["accent-fill", "terracotta.300"],
]) {
  assert.deepEqual(
    ui.roles[role],
    [expectedToken, expectedToken],
    `--yg-${role} must stay identical single matte hex (${expectedToken}) across Day and Night`,
  );
}
assert.deepEqual(
  ui.roles["focus-ring"],
  ["neutral.850", "neutral.100"],
  "--yg-focus-ring must remain strictly pure achromatic neutral ink (zero colored focus rings)",
);
for (const inkRole of ["on-brand", "on-action", "on-warning-fill", "on-accent-fill"]) {
  assert.deepEqual(
    ui.roles[inkRole],
    ["neutral.850", "neutral.850"],
    `--yg-${inkRole} must lock to Matte Charcoal ink (#1A1A18) across Day and Night`,
  );
}
for (const inkRole of ["on-danger-fill", "on-success-fill"]) {
  assert.deepEqual(
    ui.roles[inkRole],
    ["neutral.0", "neutral.0"],
    `--yg-${inkRole} must lock to Matte Porcelain white (#F7F7F5) across Day and Night`,
  );
}
assert.deepEqual(
  ui.roles["brand-ink"],
  ["orange.700", "orange.500"],
  "--yg-brand-ink must adapt for AA inline text (#994A10 Day / #E27D31 Night)",
);
assert.deepEqual(
  ui.roles.accent,
  ["terracotta.600", "terracotta.300"],
  "canonical Light/Dark mineral coral accent",
);
for (const borderRole of [
  "brand-border",
  "action-border",
  "accent-border",
  "danger-border",
  "success-border",
  "warning-border",
]) {
  for (const spec of ui.roles[borderRole]) {
    const token = typeof spec === "string" ? spec : spec.token;
    assert(
      token.startsWith("neutral."),
      `${borderRole} must remain pure achromatic neutral (zero colored borders, got ${token})`,
    );
  }
}

// 3. Strict Luminance Monotonicity across all families
for (const hue of Object.keys(base.color)) {
  const steps = Object.keys(base.color[hue])
    .map(Number)
    .sort((a, b) => a - b);
  for (let i = 1; i < steps.length; i++) {
    assert(
      luma(`${hue}.${steps[i]}`) < luma(`${hue}.${steps[i - 1]}`),
      `palette monotonicity failed: ${hue}.${steps[i - 1]} -> ${hue}.${steps[i]}`,
    );
  }
}

// 4. Mathematical Integer Grid Guards for Space, Radius, Control & Typography
assert.deepEqual(
  Object.values(base.space),
  [2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64],
  "space scale must adhere strictly to the 2/4px grid",
);
for (const [k, v] of Object.entries(base.space)) {
  assert(
    Number.isSafeInteger(v) && String(v) === k,
    `space.${k} must be an integer matching its key`,
  );
}
for (const [k, v] of Object.entries(base.radius)) {
  assert(Number.isSafeInteger(v), `radius.${k} must be an integer`);
  if (k === "round") assert.equal(v, 999, "radius.round must be 999");
  else assert([4, 6, 8].includes(v), `radius.${k} (${v}) must be on the corner scale [4, 6, 8]`);
}
// The painted selection and its track share a center, as do menu rows and their panel.
const { radius, space } = base;
const dimension = (key) => {
  const [group, step] = ui.geometry[ui.geometryAliases[key] ?? key].split(".");
  return base[group][step];
};
assert.equal(radius.panel - dimension("tab-pill-padding"), radius.control);
assert.equal(radius.menu - dimension("inset-layer"), radius.small);
assert.equal(
  dimension("segment-track-radius") - dimension("segment-track-padding"),
  dimension("segment-option-radius"),
);
for (const role of [
  "button-radius",
  "button-compact-radius",
  "field-featured-radius",
  "otp-slot-radius",
]) {
  assert.equal(dimension(role), radius.control, role);
}
for (const density of [{}, ...Object.values(ui.densities)]) {
  const roles = { ...ui.geometry, ...density };
  for (const [key, value] of Object.entries(density)) {
    assert(!key.includes("radius") && !key.includes("corner"), key);
    if (key.startsWith("gap-") || key.startsWith("inset-")) assert(value.startsWith("space."), key);
  }
  const gaps = ["tight", "control", "peer", "panel", "section"].map(
    (key) => space[roles[`gap-${key}`].split(".")[1]],
  );
  const [tight, control, peer, panel, section] = gaps;
  assert(
    tight < control && control <= peer && peer < panel && panel < section,
    `Spacing order: ${gaps}`,
  );
  for (const name of Object.keys(ui.geometryAliases)) assert(!Object.hasOwn(roles, name), name);
  for (const name of ["gap-stack", "gap-inline", "gap-row", "list-row-gap"])
    assert.equal(ui.geometryAliases[name], "gap-peer", name);
}
assert.deepEqual(base.control, { compact: 32, regular: 44, glyph: 16 });
for (const size of ["compact", "regular"]) {
  const key = `control-${size}`;
  assert.equal(ui.geometry[key], `control.${size}`);
  const faceKey = size === "compact" ? "control-compact-face-height" : "control-face-height";
  const face = typeof ui.geometry[faceKey] === "number" ? ui.geometry[faceKey] : dimension(faceKey);
  const inset = (base.control[size] - face) / 2;
  assert(inset > 0 && inset % 2 === 0, `${size} face must center on the spacing grid`);
  assert.equal(face, size === "compact" ? 20 : 28);
  for (const density of Object.values(ui.densities)) assert(!Object.hasOwn(density, faceKey));
  for (const density of Object.values(ui.densities)) assert(!Object.hasOwn(density, key));
}
for (const [k, v] of Object.entries(base.control)) {
  assert(Number.isSafeInteger(v) && v % 2 === 0, `control.${k} (${v}) must be an even integer`);
  if (k === "glyph") assert.equal(v, 16, "control.glyph must be 16");
  else
    assert(
      [24, 28, 32, 36, 44].includes(v),
      `control.${k} (${v}) must be on the 4px control grid [24, 28, 32, 36, 44]`,
    );
}
for (const [k, v] of Object.entries(base.type.size)) {
  assert(Number.isSafeInteger(v) && v >= 11, `type.size.${k} (${v}) must be an integer >= 11`);
}
for (const [k, v] of Object.entries(base.type.lineHeight)) {
  assert(Number.isSafeInteger(v), `type.lineHeight.${k} (${v}) must be a clean integer`);
}

// 5. Shadow & Optical Cue Gates (mode-aware dark shadows + 1px specular lip)
assert(ui.shadowColors && typeof ui.shadowColors === "object", "ui.json must define shadowColors");
for (const key of ["shadow-key", "shadow-ambient", "shadow-lip", "shadow-recess", "shadow-thumb"]) {
  const pair = ui.shadowColors[key];
  assert(
    Array.isArray(pair) && pair.length === 2,
    `shadowColors.${key} must be a [light, dark] pair`,
  );
  assert(
    webTokens.includes(`--yg-${key}: light-dark(`),
    `ui-tokens.css must emit light-dark() for --yg-${key}`,
  );
}
for (const key of ["shadow-key", "shadow-ambient"]) {
  const darkColor = ui.shadowColors[key][1];
  const m = darkColor.match(/rgba\(\s*\d+,\s*\d+,\s*\d+,\s*([0-9.]+)\s*\)/);
  assert(
    m && Number(m[1]) >= 0.35,
    `Dark mode ${key} must have visible shadow alpha >= 0.35 (got ${darkColor})`,
  );
}

// 6. Bidirectional Overhead-Light Z-Axis Physics, Alias Parity & WCAG Contrast Matrix
let pairs = 0;
{
  const { roles } = ui;
  for (const pair of Object.values(roles)) pair.forEach(resolveColorSpec);

  // Grouping and editing follow different pairs of depth steps across appearances.
  assert.deepEqual(roles["group-surface"], [roles["z-ground"][0], roles["z-raised"][1]]);
  assert.deepEqual(roles["edit-surface"], [roles["z-ground"][0], roles["z-thumb"][1]]);

  // Unified alias parity (zero split-brain)
  for (const [alias, canonical] of [
    ["backdrop", "z-groove"],
    ["surface-inspector", "z-recessed"],
    ["surface-list", "z-recessed"],
    ["input-surface", "z-recessed"],
    ["field", "z-recessed"],
    ["surface", "z-raised"],
    ["raised", "z-raised"],
    ["state-selected", "z-thumb"],
    ["elevated", "z-overlay"],
    ["popover", "z-overlay"],
  ]) {
    assert.deepEqual(
      roles[alias],
      roles[canonical],
      `${alias} must match canonical Z-role ${canonical}`,
    );
  }

  // Bidirectional Light staircase: z-groove < z-recessed < z-ground < z-raised < z-thumb (== z-overlay)
  const lightChain = ["z-groove", "z-recessed", "z-ground", "z-raised", "z-thumb"];
  for (let i = 1; i < lightChain.length; i++) {
    const prevL = cieLstar(roles[lightChain[i - 1]][0]);
    const currL = cieLstar(roles[lightChain[i]][0]);
    const dL = currL - prevL;
    assert(
      dL >= 1.4 && dL <= 4.5,
      `Light ΔL* out of uniform range [1.4, 4.5]: ${lightChain[i - 1]}(${prevL.toFixed(2)}) -> ${lightChain[i]}(${currL.toFixed(2)}) ΔL*=${dL.toFixed(2)}`,
    );
  }
  assert.equal(
    roles["z-overlay"][0],
    roles["z-thumb"][0],
    `Light z-overlay must sit at the lightest thumb`,
  );

  // Bidirectional Dark staircase: z-groove < z-recessed < z-ground < z-raised < z-thumb < z-overlay
  const darkChain = ["z-groove", "z-recessed", "z-ground", "z-raised", "z-thumb", "z-overlay"];
  for (let i = 1; i < darkChain.length; i++) {
    const prevL = cieLstar(roles[darkChain[i - 1]][1]);
    const currL = cieLstar(roles[darkChain[i]][1]);
    const dL = currL - prevL;
    assert(
      dL >= 1.8 && dL <= 4.5,
      `Dark ΔL* out of uniform range [1.8, 4.5]: ${darkChain[i - 1]}(${prevL.toFixed(2)}) -> ${darkChain[i]}(${currL.toFixed(2)}) ΔL*=${dL.toFixed(2)}`,
    );
  }

  // A uniformly spaced depth scale can still drift too far from the page.
  for (const [mode, chain, limit] of [
    [0, lightChain, 6.7],
    [1, darkChain, 9],
  ]) {
    const page = cieLstar(roles.canvas[mode]);
    for (const step of chain) {
      const distance = Math.abs(cieLstar(roles[step][mode]) - page);
      assert(
        distance <= limit,
        `${step} is ${distance.toFixed(2)} L* from the canvas (max ${limit})`,
      );
    }
  }

  // Disabled surface must stay distinct from both z-ground and z-raised in Light & Dark
  for (let i = 0; i < 2; i++) {
    assert.notEqual(
      roles["state-disabled-bg"][i],
      roles["z-ground"][i],
      `${i === 0 ? "Light" : "Dark"} state-disabled-bg must not collide with z-ground`,
    );
    assert.notEqual(
      roles["state-disabled-bg"][i],
      roles["z-raised"][i],
      `${i === 0 ? "Light" : "Dark"} state-disabled-bg must not collide with z-raised`,
    );
  }

  // Unified Matte Orange (#E27D31) + Matte Charcoal Ink (#1A1A18) contrast invariants
  assert(
    contrast(roles["on-brand"][0], roles.brand[0]) >= 5.5,
    `Day on-brand (#1A1A18) vs Matte Orange (#E27D31) must pass AA+ >= 5.5`,
  );
  assert(
    contrast(roles["on-brand"][1], roles.brand[1]) >= 5.5,
    `Night on-brand (#1A1A18) vs Matte Orange (#E27D31) must pass AA+ >= 5.5`,
  );
  assert(
    contrast(roles["brand-ink"][0], roles["z-ground"][0]) >= 4.5,
    `Day brand-ink (#994A10) vs z-ground must pass AA >= 4.5`,
  );
  assert(
    contrast(roles["brand-ink"][0], roles["z-raised"][0]) >= 4.5,
    `Day brand-ink (#994A10) vs z-raised must pass AA >= 4.5`,
  );
  assert(
    contrast(roles.brand[1], roles["z-ground"][1]) >= 4.5,
    `Night Matte Orange vs z-ground must pass AA >= 4.5`,
  );
  assert(
    contrast(roles.brand[1], roles["z-raised"][1]) >= 4.5,
    `Night Matte Orange vs z-raised must pass AA >= 4.5`,
  );

  // WCAG AA Text (>= 4.5:1) across ALL Z-surfaces + signals + charts + deltas
  for (const [fg, bg] of [
    ["text", "z-groove"],
    ["text", "z-recessed"],
    ["text", "canvas"],
    ["text", "z-ground"],
    ["text", "z-raised"],
    ["text", "z-thumb"],
    ["text", "z-overlay"],
    ["text", "hover"],
    ["muted", "z-groove"],
    ["muted", "z-recessed"],
    ["muted", "canvas"],
    ["muted", "z-ground"],
    ["muted", "z-raised"],
    ["muted", "z-thumb"],
    ["muted", "z-overlay"],
    ["muted", "hover"],
    ["text-subtle", "z-groove"],
    ["text-subtle", "z-recessed"],
    ["text-subtle", "canvas"],
    ["text-subtle", "z-ground"],
    ["text-subtle", "z-raised"],
    ["text-subtle", "z-thumb"],
    ["text-subtle", "z-overlay"],
    ["on-inverse", "inverse"],
    ["on-inverse", "inverse-hover"],
    ["on-inverse", "inverse-press"],
    ["on-brand", "brand"],
    ["on-brand", "brand-press"],
    ["on-brand", "brand-hover"],
    ["brand-ink", "brand-soft"],
    ["brand-ink", "brand-soft-hover"],
    ["brand-ink", "canvas"],
    ["brand-ink", "z-ground"],
    ["brand-ink", "z-raised"],
    ["on-action", "action"],
    ["on-action", "action-press"],
    ["on-action", "action-hover"],
    ["action-ink", "action-soft"],
    ["action-ink", "action-soft-hover"],
    ["action-ink", "canvas"],
    ["action-ink", "z-ground"],
    ["action-ink", "z-raised"],
    ["on-accent", "accent"],
    ["on-accent", "accent-hover"],
    ["on-accent", "accent-press"],
    ["accent", "accent-soft"],
    ["accent", "accent-soft-hover"],
    ["accent", "canvas"],
    ["accent", "z-ground"],
    ["accent", "z-raised"],
    ["on-danger", "danger"],
    ["on-danger", "danger-hover"],
    ["on-danger", "danger-press"],
    ["on-danger-fill", "danger-fill"],
    ["on-danger-fill", "danger-fill-hover"],
    ["on-danger-fill", "danger-fill-press"],
    ["danger", "danger-soft"],
    ["danger", "danger-soft-hover"],
    ["danger", "canvas"],
    ["danger", "z-ground"],
    ["danger", "z-raised"],
    ["on-success", "success"],
    ["on-success-fill", "success-fill"],
    ["on-success-fill", "success-fill-hover"],
    ["success", "success-soft"],
    ["success", "success-soft-hover"],
    ["success", "canvas"],
    ["success", "z-ground"],
    ["success", "z-raised"],
    ["on-warning", "warning"],
    ["on-warning-fill", "warning-fill"],
    ["on-warning-fill", "warning-fill-hover"],
    ["on-accent-fill", "accent-fill"],
    ["warning", "warning-soft"],
    ["warning", "warning-soft-hover"],
    ["warning", "canvas"],
    ["warning", "z-ground"],
    ["warning", "z-raised"],
    ["on-signal-positive", "signal-positive"],
    ["signal-positive", "signal-positive-soft"],
    ["signal-warning", "canvas"],
    ["signal-warning", "z-ground"],
    ["signal-warning", "z-raised"],
    ["signal-limit", "canvas"],
    ["signal-limit", "z-ground"],
    ["signal-limit", "z-raised"],
    ["signal-rating", "canvas"],
    ["signal-rating", "z-ground"],
    ["delta-up", "canvas"],
    ["delta-up", "z-ground"],
    ["delta-up", "z-raised"],
    ["delta-down", "canvas"],
    ["delta-down", "z-ground"],
    ["delta-down", "z-raised"],
    ["delta-flat", "canvas"],
    ["delta-flat", "z-ground"],
    ["delta-flat", "z-raised"],
    ["chart-1", "canvas"],
    ["chart-1", "z-ground"],
    ["chart-2", "canvas"],
    ["chart-2", "z-ground"],
    ["chart-3", "canvas"],
    ["chart-3", "z-ground"],
    ["chart-4", "canvas"],
    ["chart-4", "z-ground"],
    ["chart-5", "canvas"],
    ["chart-5", "z-ground"],
    ["chart-6", "canvas"],
    ["chart-6", "z-ground"],
    ["chart-7", "canvas"],
    ["chart-7", "z-ground"],
    ["chart-8", "canvas"],
    ["chart-8", "z-ground"],
    ["chart-1", "z-raised"],
    ["chart-2", "z-raised"],
    ["chart-3", "z-raised"],
    ["chart-4", "z-raised"],
    ["chart-5", "z-raised"],
    ["chart-6", "z-raised"],
    ["chart-7", "z-raised"],
    ["chart-8", "z-raised"],
  ]) {
    for (let i = 0; i < 2; i++) {
      const ratio = contrast(roles[fg][i], roles[bg][i]);
      assert(
        ratio >= 4.5,
        [
          fg,
          bg,
          i === 0 ? "light" : "dark",
          ratio.toFixed(2),
          JSON.stringify(roles[fg]),
          JSON.stringify(roles[bg]),
        ].join(" "),
      );
      pairs++;
    }
  }

  // Non-text UI boundaries & focus rings (>= 3.0:1)
  for (const [fg, bg] of [
    ["border-control", "canvas"],
    ["border-control", "z-ground"],
    ["border-control", "z-recessed"],
    ["border-control", "z-raised"],
    ["border-indicator", "z-groove"],
    ["border-indicator", "z-recessed"],
    ["border-indicator", "canvas"],
    ["border-indicator", "z-ground"],
    ["border-indicator", "z-raised"],
    ["border-indicator", "hover"],
    ["border-strong", "z-recessed"],
    ["border-strong", "canvas"],
    ["border-strong", "z-ground"],
    ["border-strong", "z-raised"],
    ["border-strong", "hover"],
    ["focus-ring", "canvas"],
    ["focus-ring", "z-ground"],
    ["focus-ring", "z-raised"],
    ["focus-ring", "z-recessed"],
    ["off", "canvas"],
    ["off", "z-ground"],
    ["off", "z-raised"],
    ["thumb", "off"],
  ]) {
    for (let i = 0; i < 2; i++) {
      const ratio = contrast(roles[fg][i], roles[bg][i]);
      assert(
        ratio >= 3,
        [
          "non-text",
          fg,
          bg,
          i === 0 ? "light" : "dark",
          ratio.toFixed(2),
          JSON.stringify(roles[fg]),
          JSON.stringify(roles[bg]),
        ].join(" "),
      );
      pairs++;
    }
  }
}

// 7. Design Stylesheet Discipline: @layer, 0 gradients, 0 undefined --boa-*, whitelist radii, 11px floor, keep-all, PRM
const styleFiles = readdirSync("design/styles").filter((f) => f.endsWith(".css"));
const definedBoaVars = new Set();
const styleContents = styleFiles.map((file) => {
  const css = readFileSync(`design/styles/${file}`, "utf8");
  for (const m of css.matchAll(/(--boa-[a-z0-9-]+)\s*:/gi)) definedBoaVars.add(m[1]);
  return [file, css];
});
// An unresolved custom property discards the whole background or motion declaration.
const guideRoles = new Set(
  styleContents.flatMap(([, css]) =>
    Array.from(css.matchAll(/(--yg-[a-z0-9-]+)\s*:/gi), (match) => match[1]),
  ),
);
for (const file of readdirSync("apps/guide", { recursive: true }).filter((name) =>
  name.endsWith(".css"),
)) {
  const css = readFileSync(path.join("apps/guide", file), "utf8");
  for (const [, role] of css.matchAll(
    /var\((--yg-(?:motion-[\w-]+|[\w-]+-surface|control-(?:regular|compact)|size-[\w-]+))\)/g,
  )) {
    assert(guideRoles.has(role), `apps/guide/${file} references undefined ${role}`);
  }
}
const ALLOWED_RADII = new Set([
  "0",
  "0px",
  "2px",
  "3px",
  "4px",
  "6px",
  "8px",
  "999px",
  "50%",
  "100%",
  "inherit",
]);
for (const [file, css] of styleContents) {
  assert(css.includes("@layer"), `design/styles/${file} must declare @layer`);
  assert(
    !/(?:linear|radial|conic)-gradient\s*\(/i.test(css),
    `design/styles/${file} must not use CSS gradients`,
  );
  assert(
    !/filter\s*:\s*(?:blur|grayscale)\(/i.test(css),
    `design/styles/${file} must not use forbidden blur() or grayscale() filters`,
  );
  assert(
    !/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\*\s*\{/.test(css),
    `design/styles/${file} must not declare an unscoped global * reduced-motion override`,
  );
  assert(
    !/border(?:-[a-z-]+)?\s*:[^;]*var\(--yg-(?:brand|danger|warning|success|action|accent)\)/.test(
      css,
    ),
    `design/styles/${file} must not use chromatic borders (0% colored borders)`,
  );
  for (const banned of [
    "yg-status-pulse",
    "yg-task-ruler",
    "yg-glyph-orbit-spin",
    "yg-relay-travel",
    "yg-mesh-photon-glide",
    "yg-streaming-pulse",
  ]) {
    assert(
      !css.includes(banned),
      `design/styles/${file} must not retain infinite ambient animation ${banned}`,
    );
  }
  assert(
    !/(?:gray-green|--boa-field|--boa-ink|#f2f2ed|--radix-popper)/i.test(css),
    `design/styles/${file} contains removed legacy token`,
  );
  for (const m of css.matchAll(/var\(\s*(--boa-[a-z0-9-]+)\b/gi)) {
    assert(definedBoaVars.has(m[1]), `design/styles/${file} references undefined token ${m[1]}`);
  }
  assert(
    !/overflow-wrap:\s*anywhere/i.test(css),
    `design/styles/${file} must use overflow-wrap: break-word, not anywhere`,
  );
  if (file.startsWith("ui") || file === "core.css" || file === "agent-kit.css") {
    assert(
      !/cv0[234]|ss01/i.test(css),
      `design/styles/${file} must not declare unsupported OpenType feature tags`,
    );
    assertNoPurgedCss(file, css);
    for (const m of css.matchAll(/([^{}]*(?::disabled|\[data-disabled\])[^{}]*)\{([^}]*)\}/gi)) {
      const body = m[2];
      assert(
        !/opacity:\s*0?\.[1-9]/i.test(body),
        `design/styles/${file} uses opacity haze on disabled control: ${m[1].trim()}`,
      );
    }
    for (const m of css.matchAll(/font-size:\s*([0-9.]+)px/gi)) {
      const px = Number(m[1]);
      assert(
        Number.isInteger(px) && px >= 11,
        `design/styles/${file} has sub-11px or fractional font-size: ${m[0]}`,
      );
    }
    for (const m of css.matchAll(/border-radius:\s*([^;}]+)(?:;|})/gi)) {
      const val = m[1].trim();
      if (
        !val ||
        val.includes("var(") ||
        val.includes("calc(") ||
        val.includes("min(") ||
        val.includes("max(")
      )
        continue;
      for (const token of val.split(/\s+/)) {
        if (token === "/") continue;
        assert(
          ALLOWED_RADII.has(token),
          `design/styles/${file} contains off-scale border-radius: ${val}`,
        );
      }
    }
    if (
      file !== "ui.css" &&
      file !== "ui-tokens.css" &&
      file !== "core.css" &&
      file !== "agent-kit.css"
    ) {
      if (/@keyframes|transition:/i.test(css)) {
        assert(
          css.includes("prefers-reduced-motion"),
          `design/styles/${file} animates without a prefers-reduced-motion guard`,
        );
      }
    }
  }
}
assert(
  !readFileSync("design/styles/ui-core.css", "utf8").includes('.yg-button[data-tone="accent"]'),
  "Button must not expose Terracotta accent filled tone",
);
const inlineStyleSheet = (file, seen = new Set()) => {
  const normalized = path.posix.normalize(file);
  assert(!seen.has(normalized), `Cyclic CSS @import detected at design/styles/${normalized}`);
  const nextSeen = new Set(seen);
  nextSeen.add(normalized);
  const dir = path.posix.dirname(normalized);
  return readFileSync(`design/styles/${normalized}`, "utf8").replace(
    /^@import\s+"\.\/([^"]+)";$/gm,
    (_, imported) =>
      inlineStyleSheet(dir === "." ? imported : path.posix.join(dir, imported), nextSeen),
  );
};
const coreBundleCss = inlineStyleSheet("core.css");
assert(
  coreBundleCss.includes(".yg-viewport-shutter"),
  "Tier-2 core.css must include .yg-viewport-shutter for standalone runViewportShutter",
);
assert(
  coreBundleCss.includes("html[data-yg-viewport-wipe]::view-transition-new(root)"),
  "Tier-2 core.css must include viewport dot-wipe view-transition rules",
);
for (const agentKitSelector of [
  ".yg-composer",
  ".yg-command-bar",
  ".yg-mention-surface",
  ".yg-streaming-reply",
  ".yg-streaming-status",
  ".yg-tool-step",
  ".yg-run-control-state",
  ".yg-runtime-preview",
  ".yg-artifact-preview",
  ".yg-run-inspector-layout",
  ".yg-agent-row",
  ".yg-workspace-row-body",
  ".yg-fleet-run-item",
  ".yg-diff-file",
  ".yg-activity-island",
  ".yg-agent-mesh",
  ".yg-trajectory",
  ".yg-approval-folio",
]) {
  assert(
    !coreBundleCss.includes(agentKitSelector),
    `Tier-2 core.css must remain free of Tier-3 Agent-Kit selector ${agentKitSelector}`,
  );
}
for (const entry of readdirSync("packages/web/src", { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx"))) continue;
  const rel = `${entry.parentPath}/${entry.name}`;
  assert(
    !readFileSync(rel, "utf8").includes("feGaussianBlur"),
    `${rel} must not render forbidden SVG <feGaussianBlur>`,
  );
}

// 8. 2-Tier Component Catalog, Agent-Kit Export & Registry Parity
assert.equal(new Set(terms.map((t) => t.id)).size, terms.length);
assert.equal(new Set(catalog.map((e) => e.id)).size, catalog.length);
const componentById = new Map(catalog.map((entry) => [entry.id, entry]));
const componentIds = new Set(componentById.keys());
const VALID_Z_ROLES = new Set([
  "z-groove",
  "z-recessed",
  "z-ground",
  "z-raised",
  "z-thumb",
  "z-overlay",
  "ambient",
]);
for (const entry of catalog) {
  assert(
    entry.tier === "core" || entry.tier === "agent-kit",
    `component ${entry.id} missing valid tier`,
  );
  assert(
    entry.status === "stable" || entry.status === "deprecated",
    `component ${entry.id} must have status="stable" or "deprecated"`,
  );
  if (entry.status === "deprecated") {
    assert(
      Array.isArray(entry.replacedBy) &&
        entry.replacedBy.length > 0 &&
        new Set(entry.replacedBy).size === entry.replacedBy.length &&
        entry.replacedBy.every(
          (target) =>
            typeof target === "string" &&
            target !== entry.id &&
            componentById.get(target)?.status === "stable",
        ),
      `deprecated component ${entry.id} must declare unique non-empty replacedBy targeting stable catalog IDs`,
    );
  } else {
    assert.equal(
      entry.replacedBy,
      undefined,
      `stable component ${entry.id} must not declare replacedBy`,
    );
  }
  assert(VALID_Z_ROLES.has(entry.zRole), `component ${entry.id} has invalid zRole=${entry.zRole}`);
  assert.equal(
    entry.densitySupport,
    true,
    `component ${entry.id} must declare densitySupport=true`,
  );
  const sdk = await import(new URL(`packages/web/dist/entries/${entry.id}.js`, root).href);
  assert(Object.hasOwn(sdk, entry.name), `${entry.id} must export ${entry.name}`);
  assert(entry.guidance, `${entry.id} needs product guidance`);
  const { useWhen, combineWith, avoid, verify, check } = entry.guidance;
  assert(
    typeof check === "string" && check.trim() && check !== useWhen,
    `${entry.id} needs a task check`,
  );
  assert(typeof useWhen === "string" && useWhen.trim(), entry.id);
  assert(typeof avoid === "string" && avoid.trim(), entry.id);
  assert(
    Array.isArray(combineWith) &&
      combineWith.every((id) => componentIds.has(id) && id !== entry.id),
    entry.id,
  );
  assert(
    Array.isArray(verify) &&
      verify.length > 0 &&
      verify.every((state) => typeof state === "string" && state.trim()),
    entry.id,
  );
}

const exportedAgentKit = await import(new URL("packages/web/dist/agent-kit.js", root).href);
for (const entry of catalog.filter((e) => e.tier === "agent-kit")) {
  assert.equal(
    typeof exportedAgentKit[entry.name],
    "function",
    `@openboa/yogurt/agent-kit missing ${entry.name}`,
  );
}

const blocks = json("catalog/blocks.json");
const motion = json("catalog/motion.json");
assert.deepEqual(
  motion.map(({ id }) => id),
  [...catalog, ...blocks].map(({ id }) => id),
);
const motionRoles = new Set([
  "Still",
  "Press",
  "Field",
  "Selection",
  "Layer",
  "Direct",
  "Outcome",
  "Presence",
  "Composition",
]);
for (const entry of motion) {
  assert(entry.treatment.trim().length > 0, entry.id);
  assert(motionRoles.has(entry.role), entry.id);
  assert.deepEqual(Object.keys(entry).sort(), ["id", "role", "treatment"]);
}
for (const block of blocks) {
  assert(!componentIds.has(block.id), block.id);
  for (const id of [...block.components]) assert(componentIds.has(id), id);
  const entry = json(`registry/${block.id}.json`);
  assert.equal(entry.type, "registry:block");
  assert.equal(
    entry.files[0].content,
    readFileSync(`packages/recipes/${block.id}/web.tsx`, "utf8"),
  );
}
for (const { id, name, exports = [] } of catalog) {
  assert(existsSync(`packages/web/dist/entries/${id}.js`));
  assert(existsSync(`packages/web/dist/entries/${id}.d.ts`));
  assert(json(`registry/${id}.json`).files[0].content.includes(`@openboa/yogurt/${id}`));
  const entry = await import(new URL(`packages/web/dist/entries/${id}.js`, root).href);
  assert.equal(typeof entry[name], "function", `${id} / ${name}`);
  for (const symbol of exports)
    assert.ok(
      typeof entry[symbol] === "function" || Array.isArray(entry[symbol]),
      `${id} / ${symbol} expected function or array, got ${typeof entry[symbol]}`,
    );
}
const oversizedDeclarations = [];
let declarationCount = 0;
for (const rel of readdirSync("packages/web/dist", { recursive: true })) {
  const file = String(rel);
  if (!file.endsWith(".d.ts")) continue;
  declarationCount += 1;
  const size = Buffer.byteLength(
    readFileSync(path.join("packages/web/dist", file), "utf8"),
    "utf8",
  );
  if (size > 4096) oversizedDeclarations.push(`${file} (${size} B)`);
}
assert.ok(declarationCount > 0, "Expected generated .d.ts files under packages/web/dist");
assert.deepEqual(
  oversizedDeclarations,
  [],
  `Generated declarations exceed resolve-sdk 4096-byte budget: ${oversizedDeclarations.join(", ")}`,
);
const noticesTxt = readFileSync("packages/web/dist/THIRD-PARTY-NOTICES.txt", "utf8");
assert(
  !noticesTxt.includes("@openai/apps-sdk-ui"),
  "Built bundle must not include @openai/apps-sdk-ui",
);
assert(!noticesTxt.includes("react-day-picker"), "Built bundle must not include react-day-picker");
assert(
  !readFileSync("packages/web/src/controls/feedback.tsx", "utf8").includes("@openai/apps-sdk-ui"),
  "Badge must not depend on @openai/apps-sdk-ui",
);
console.log(
  catalog.length +
    " React components (" +
    catalog.filter((c) => c.tier === "core").length +
    " core, " +
    catalog.filter((c) => c.tier === "agent-kit").length +
    " agent-kit), " +
    blocks.length +
    " editable blocks, " +
    pairs +
    " appearance contrast checks and " +
    terms.length +
    " vocabulary entries passed.",
);
