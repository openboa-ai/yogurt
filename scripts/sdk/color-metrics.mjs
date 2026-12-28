import assert from "node:assert/strict";

export function colorMetrics(palette) {
  function parseHex(key) {
    const [family, step] = key.split(".");
    const hex = palette[family]?.[step];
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
    return (
      0.2126 * srgbChannelToLin(r) + 0.7152 * srgbChannelToLin(g) + 0.0722 * srgbChannelToLin(b)
    );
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

  return { parseHex, resolveColorSpec, luma, cieLstar, contrast };
}
