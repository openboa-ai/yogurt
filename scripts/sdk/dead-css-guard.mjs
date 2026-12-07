import assert from "node:assert/strict";

export const PURGED_CSS_PATTERN =
  /\.yg-carousel-|\.yg-count\b|\.yg-quantity(?:-|\b)|@keyframes\s+yg-quantity-|--yg-quantity-/;

export function assertNoPurgedCss(file, css) {
  assert(
    !PURGED_CSS_PATTERN.test(css),
    `design/styles/${file} contains dead CSS from purged Carousel/Count/Quantity`,
  );
}
