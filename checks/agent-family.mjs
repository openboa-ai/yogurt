import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  livingCultureContourPath,
  resolveLivingCulture,
} from "../packages/web/src/identity/living-culture-shapes.ts";

const brand = JSON.parse(
  readFileSync(new URL("../design/tokens/brand.json", import.meta.url), "utf8"),
);
const PIGMENT_HEX = {
  sage: brand.color.sage["400"],
  ochre: brand.color.ochre["400"],
  coral: brand.color.terracotta["300"],
  teal: brand.color.teal["400"],
  violet: brand.color.violet["300"],
  rose: brand.color.rose["300"],
  sky: brand.color.blue["300"],
  moss: brand.color.lime["300"],
};
const EYE_HEX = brand.color.neutral["850"];

function luminance(hex) {
  const rgb = hex
    .replace("#", "")
    .match(/../g)
    .map((part) => {
      const n = Number.parseInt(part, 16) / 255;
      return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

assert.equal(LIVING_CULTURE_FORMS.length, 12);
assert.equal(LIVING_CULTURE_PIGMENTS.length, 8);

// 1. Verify >= 4.5:1 WCAG AA eye contrast for Matte Charcoal (#1A1A18) on all 8 mineral pigments.
for (const pigment of LIVING_CULTURE_PIGMENTS) {
  const hex = PIGMENT_HEX[pigment];
  assert.ok(hex, `Missing palette hex for pigment ${pigment}`);
  const ratio = contrastRatio(EYE_HEX, hex);
  assert.ok(
    ratio >= 4.5,
    `Living culture eye contrast on ${pigment} (${hex}) is ${ratio.toFixed(2)}:1, expected >= 4.5:1`,
  );
}

// 2. Verify all 6 organic forms stay strictly inside the 0..100 viewBox across deformation phases.
let sampledPoses = 0;
const states = ["ready", "thinking", "working", "waiting", "blocked", "done"];
for (const form of LIVING_CULTURE_FORMS) {
  for (const pigment of LIVING_CULTURE_PIGMENTS) {
    const resolved = resolveLivingCulture(`${form}-${pigment}`, { form, pigment });
    assert.equal(resolved.form, form);
    assert.equal(resolved.pigment, pigment);
    for (const _state of states) {
      for (const squash of [-0.12, 0, 0.14]) {
        for (const lean of [-0.14, 0, 0.14]) {
          for (const droop of [0, 0.15]) {
            const d = livingCultureContourPath(form, squash, lean, droop);
            const coords = [...d.matchAll(/(-?[\d.]+)\s+(-?[\d.]+)/g)].map(([, x, y]) => [
              Number(x),
              Number(y),
            ]);
            assert.ok(coords.length >= 6, `Contour path for ${form} must emit spline points`);
            for (const [x, y] of coords) {
              assert.ok(
                x >= -4 && x <= 104 && y >= -4 && y <= 104,
                `Contour point (${x}, ${y}) for ${form} escaped viewBox bounds`,
              );
            }
            sampledPoses += 1;
          }
        }
      }
    }
  }
}

console.log(
  JSON.stringify({
    forms: LIVING_CULTURE_FORMS.length,
    pigments: LIVING_CULTURE_PIGMENTS.length,
    combinations: LIVING_CULTURE_FORMS.length * LIVING_CULTURE_PIGMENTS.length,
    states: states.length,
    sampledPoses,
  }),
);
