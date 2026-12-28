import assert from "node:assert/strict";
import { dimension as readDimension } from "../tokens/dimension.mjs";
export function checkMetrics({ base, ui, brandTokens, webTokens }) {
  // Typography metrics, integer floor, CJK & JetBrains Mono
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
    const lineHeight = lineHeightRole
      ? base.type.lineHeight[lineHeightRole]
      : size * lineHeightScale;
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
  for (const axis of ['[data-contrast="high"]', '[data-market-convention="kr"]']) {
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
      webTokens.includes(
        `--yg-motion-${name}: ${profile.duration}ms var(--yg-${profile.fallback});`,
      ),
      name,
    );
    assert(
      webTokens.includes(
        `--yg-motion-${name}: ${profile.duration}ms linear(${profile.samples.join(", ")});`,
      ),
      name,
    );
  }
  // Mathematical Integer Grid Guards for Space, Radius, Control & Typography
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
  const dimension = (key) => readDimension(base, ui.geometry, key);
  assert.equal(dimension("radius-panel") - dimension("track-inset"), dimension("radius-control"));
  assert.equal(dimension("radius-menu") - dimension("inset-layer"), dimension("radius-small"));
  assert.equal(
    dimension("item-tight") + 2 * dimension("track-inset"),
    dimension("control-regular"),
  );
  assert(!Object.hasOwn(ui, "densities"));
  assert(!Object.hasOwn(ui, "geometryAliases"));
  assert(!webTokens.includes("[data-density"));
  assert.deepEqual(
    ["tight", "control", "peer", "panel", "section"].map((key) => dimension(`gap-${key}`)),
    [2, 4, 6, 8, 12],
  );
  assert.equal(dimension("inset-regular"), 8);
  assert.deepEqual(base.control, { regular: 28, glyph: 16 });
  assert.equal(ui.geometry["control-regular"], "control.regular");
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

  // Shadow & Optical Cue Gates (mode-aware dark shadows + 1px specular lip)
  assert(
    ui.shadowColors && typeof ui.shadowColors === "object",
    "ui.json must define shadowColors",
  );
  for (const key of [
    "shadow-key",
    "shadow-ambient",
    "shadow-lip",
    "shadow-recess",
    "shadow-thumb",
  ]) {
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
}
