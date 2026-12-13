import { bayerThreshold } from "../../packages/web/src/foundation/bayer.ts";

// A compact stationary band remains for reduced motion and older mask engines.
function bayerBand() {
  let path = "";
  for (let x = 0; x < 16; x++) {
    const coverage = 1 - Math.abs((x + 0.5) / 8 - 1);
    for (let y = 0; y < 4; y++) {
      if (bayerThreshold(y, x) < coverage) path += `M${x} ${y}h1v1h-1Z`;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 4" preserveAspectRatio="xMinYMin meet"><path d="${path}" shape-rendering="crispEdges"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// Stack nested subsets of the same cells. Each half-wave owns its dots
// exclusively, so adjacent clusters exchange ink without sliding or flashing.
const lineLevels = 8;
function skeletonLine() {
  let path = "";
  for (let level = 0; level < lineLevels; level++) {
    const peak = 0.4 - (0.32 * level) / (lineLevels - 1);
    for (let x = 0; x < 64; x++) {
      for (let y = 0; y < 4; y++) {
        const density = peak * Math.cos((2 * Math.PI * (x + 0.5)) / 64 - 0.2 * y);
        if (bayerThreshold(y, x) < density) {
          path += `M${x} ${4 * level + y}h1v1h-1Z`;
        }
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 ${4 * lineLevels}" preserveAspectRatio="xMinYMin meet"><path d="${path}" shape-rendering="crispEdges"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// Four phases share a fixed screen-space lattice. A passing crest adds
// cells quickly and releases them over a longer trail in reading order.
function pendingWave() {
  let path = "";
  for (let phase = 0; phase < 4; phase++) {
    for (let x = 0; x < 32; x++) {
      const coverage = Math.min(((x + 0.5) / 24) ** 2, (31.5 - x) / 8);
      for (let row = 0; row < 4; row++) {
        if (bayerThreshold(row, x + phase) < coverage) {
          path += `M${x} ${4 * phase + row}h1v1h-1Z`;
        }
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 16" preserveAspectRatio="xMinYMin meet"><path d="${path}" shape-rendering="crispEdges"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// Uneven cuts preserve the full 4×4 order on a two-cell-high bar. Equal
// quarters collapse to a repeating 2×2 checker. The last layer is solid.
function bayerMasks(role, cell) {
  const size = 4 * cell;
  const cuts = [2, 5, 8, 11, 14];
  const paths = cuts.map(() => "");
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const rank = cuts.findIndex((cut) => bayerThreshold(y, x) < cut / 16);
      if (rank < 0) continue;
      paths[rank] += `M${x * cell} ${y * cell}h${cell}v${cell}h-${cell}Z`;
    }
  }
  const layers = paths.map((path, index) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg"><pattern id="p" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><path d="${path}" shape-rendering="crispEdges"/></pattern><rect width="100%" height="100%" fill="url(#p)"/></svg>`;
    return `    --yg-${role}-rank-${index}: url("data:image/svg+xml,${encodeURIComponent(svg)}");`;
  });
  const list = paths.map((_, i) => `var(--yg-${role}-rank-${i})`).join(", ");
  return [...layers, `    --yg-${role}-ranks: ${list};`];
}

function webTokens(ui, types, palette, brand) {
  const { lineHeightScale, tracking } = ui.typeMetrics;
  const variable = (p) => `var(--boa-color-${p.replace(".", "-")})`;
  const hexToRgba = (hex, alpha) => {
    const r = Number.parseInt(hex.slice(1, 3), 16);
    const g = Number.parseInt(hex.slice(3, 5), 16);
    const b = Number.parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };
  const roleValue = (spec) => {
    if (typeof spec === "string") {
      palette(spec);
      return variable(spec);
    }
    if (
      spec &&
      typeof spec === "object" &&
      typeof spec.token === "string" &&
      typeof spec.alpha === "number"
    ) {
      const hex = palette(spec.token);
      return hexToRgba(hex, spec.alpha);
    }
    throw Error(`Invalid role color spec ${JSON.stringify(spec)}`);
  };
  function roleRules(roles) {
    return Object.entries(roles).map(
      ([key, pair]) => `    --yg-${key}: light-dark(${pair.map(roleValue).join(", ")});`,
    );
  }
  function geometryRules(entries) {
    return Object.entries(entries).map(
      ([k, v]) =>
        "    --yg-" +
        k +
        ": " +
        (typeof v === "number" ? `${v}px` : `var(--boa-${v.replace(".", "-")})`) +
        ";",
    );
  }

  const css = [
    "/* Generated from design/tokens/brand.json and design/tokens/ui.json. */",
    "@layer theme.yg {",
    "  :root, .yg-root {",
    ...roleRules(ui.roles),
    ...geometryRules(ui.geometry),
    `    --yg-bayer-band: ${bayerBand()};`,
    `    --yg-line-levels: ${lineLevels};`,
    `    --yg-bayer-line: ${skeletonLine()};`,
    `    --yg-pending-wave: ${pendingWave()};`,
    ...bayerMasks("detail", ui.motionCell.detail),
    ...bayerMasks("control", ui.motionCell.control),
  ];

  for (const k of Object.keys(brand.layer ?? {})) {
    css.push(`    --yg-layer-${k}: var(--boa-layer-${k});`);
  }
  for (const [k, v] of Object.entries(ui.opacity)) {
    css.push(`    --yg-${k}: ${v}%;`);
  }
  for (const [role, size] of Object.entries(ui.motionCell)) {
    if (!Number.isSafeInteger(size) || size < 1) throw Error(`Invalid motion cell ${role}`);
    css.push(`    --yg-cell-${role}: ${size}px;`);
  }
  for (const [k, v] of Object.entries(ui.motion)) {
    css.push(`    --yg-${k}: ${v}ms;`);
  }
  for (const [role, curve] of Object.entries(ui.easing)) {
    css.push(`    --yg-${role}: ${curve};`);
  }
  for (const [role, profile] of Object.entries(ui.motionProfiles ?? {})) {
    if (
      !Number.isSafeInteger(profile.duration) ||
      profile.duration <= 0 ||
      !Object.hasOwn(ui.easing, profile.fallback) ||
      !Array.isArray(profile.samples) ||
      profile.samples.length < 2 ||
      profile.samples.some((value) => !Number.isFinite(value))
    ) {
      throw Error(`Invalid motion profile ${role}`);
    }
    css.push(`    --yg-motion-${role}: ${profile.duration}ms var(--yg-${profile.fallback});`);
  }
  for (const [name, pair] of Object.entries(ui.shadowColors ?? {})) {
    if (!Array.isArray(pair) || pair.length !== 2) {
      throw Error(`Invalid shadow color pair ${name}`);
    }
    css.push(`    --yg-${name}: light-dark(${pair[0]}, ${pair[1]});`);
  }
  for (const [name, layers] of Object.entries(ui.elevation)) {
    const shadows = layers.map((layer) => {
      if (typeof layer === "string") return layer;
      const [y, blur, opacity] = layer;
      return (
        "0 " +
        y +
        "px " +
        blur +
        "px color-mix(in srgb, " +
        variable("neutral.950") +
        " " +
        opacity +
        "%, transparent)"
      );
    });
    css.push(`    --yg-${name}-shadow: ${shadows.join(", ")};`);
  }
  for (const [name, value] of Object.entries(ui.optical ?? {})) {
    css.push(`    --yg-optical-${name}: ${value};`);
  }
  css.push("    --yg-card-border-width: 0px;");
  css.push(`    --yg-type-leading: ${lineHeightScale};`, `    --yg-type-tracking: ${tracking}em;`);
  for (const { role, size, lineHeight, weight, trackingKey } of types) {
    css.push(
      `    --yg-type-${role}-size: ${size / 16}rem;`,
      `    --yg-type-${role}-line: ${lineHeight / 16}rem;`,
      `    --yg-tracking-${role}: var(--boa-tracking-${trackingKey});`,
      `    --yg-font-${role}: ${weight} var(--yg-type-${role}-size)/var(--yg-type-${role}-line) var(--boa-font-family);`,
    );
  }
  for (const [role, [size, lineHeight, weight]] of Object.entries(ui.monoTypes ?? {})) {
    css.push(
      `    --yg-type-${role}-size: ${size / 16}rem;`,
      `    --yg-type-${role}-line: ${lineHeight / 16}rem;`,
      `    --yg-font-${role}: ${weight} var(--yg-type-${role}-size)/var(--yg-type-${role}-line) var(--boa-font-mono);`,
    );
  }
  css.push("  }");

  css.push("  @supports (animation-timing-function: linear(0, 1)) {", "    :root, .yg-root {");
  for (const [role, profile] of Object.entries(ui.motionProfiles ?? {})) {
    css.push(
      `      --yg-motion-${role}: ${profile.duration}ms linear(${profile.samples.join(", ")});`,
    );
  }
  // Mirror the holds around each tenth of the travel. Both curves move
  // immediately so frequent measurements cannot restart a stationary step.
  for (const [name, offset] of [
    ["lead", -7],
    ["follow", 2],
  ]) {
    const stops = Array.from({ length: 9 }, (_, i) => {
      const start = (i + 1) * 10 + offset;
      return `${(i + 1) / 10} ${start}% ${start + 5}%`;
    });
    css.push(`      --yg-progress-${name}: linear(0, ${stops.join(", ")}, 1);`);
  }
  css.push("    }", "  }");

  for (const [m, roles] of Object.entries(ui.materials ?? {})) {
    css.push(
      `  :root[data-material="${m}"], .yg-root[data-material="${m}"] {`,
      ...roleRules(roles),
      "  }",
    );
  }

  for (const [density, overrides] of Object.entries(ui.densities ?? {})) {
    const selector =
      density === "comfortable"
        ? ':root[data-density="comfortable"], .yg-root[data-density="comfortable"], :root[data-density="spacious"], .yg-root[data-density="spacious"]'
        : `:root[data-density="${density}"], .yg-root[data-density="${density}"]`;
    css.push(`  ${selector} {`, ...geometryRules(overrides), "  }");
  }

  for (const [convention, roles] of Object.entries(ui.marketConventions ?? {})) {
    css.push(
      `  :root[data-market-convention="${convention}"],`,
      `  .yg-root[data-market-convention="${convention}"],`,
      `  [data-market-convention="${convention}"] {`,
      ...roleRules(roles),
      "  }",
    );
  }

  if (ui.contrast?.high) {
    const remapContrast = (material) =>
      Object.fromEntries(
        Object.entries(ui.contrast.high).map(([k, pair]) => [
          k,
          pair.map((spec) =>
            typeof spec === "object" && spec.token.startsWith("neutral.")
              ? { ...spec, token: spec.token.replace(/^neutral\./, `${material}.`) }
              : spec,
          ),
        ]),
      );
    css.push(
      '  :root[data-contrast="high"], .yg-root[data-contrast="high"] {',
      ...roleRules(ui.contrast.high),
      "    --yg-card-border-width: 1px;",
      "  }",
    );
    for (const m of Object.keys(ui.materials ?? {})) {
      css.push(
        `  :root[data-material="${m}"][data-contrast="high"], .yg-root[data-material="${m}"][data-contrast="high"] {`,
        ...roleRules(remapContrast(m)),
        "    --yg-card-border-width: 1px;",
        "  }",
      );
    }
    css.push(
      "  @media (prefers-contrast: more) {",
      "    :root, .yg-root {",
      ...roleRules(ui.contrast.high).map((line) => `  ${line}`),
      "      --yg-card-border-width: 1px;",
      "    }",
    );
    for (const m of Object.keys(ui.materials ?? {})) {
      css.push(
        `    :root[data-material="${m}"], .yg-root[data-material="${m}"] {`,
        ...roleRules(remapContrast(m)).map((line) => `  ${line}`),
        "      --yg-card-border-width: 1px;",
        "    }",
      );
    }
    css.push("  }");
  }

  css.push("}");
  return `${css.join("\n")}\n`;
}

export function uiTokens(brand, ui) {
  const find = (obj, path) => path.split(".").reduce((value, key) => value?.[key], obj);
  function palette(path) {
    const color = find(brand.color, path);
    if (!color) throw Error(`Unknown palette reference ${path}`);
    return color;
  }
  const { lineHeightScale, lineHeightRoles, trackingRoles = {} } = ui.typeMetrics;
  const types = Object.entries(ui.types).map(([role, [sizeKey, weightKey]]) => ({
    role,
    size: brand.type.size[sizeKey],
    lineHeight:
      brand.type.lineHeight[lineHeightRoles[role]] ?? brand.type.size[sizeKey] * lineHeightScale,
    weight: brand.type.roleWeight[weightKey] ?? brand.type.weight[weightKey],
    trackingKey: trackingRoles[role] ?? "body",
  }));
  return webTokens(ui, types, palette, brand);
}
