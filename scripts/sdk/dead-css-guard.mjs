import assert from "node:assert/strict";

export const PURGED_CSS_PATTERN =
  /\.yg-carousel-|\.yg-count\b|\.yg-quantity(?:-|\b)|@keyframes\s+yg-quantity-|--yg-quantity-|\.yg-thinking(?:-|\b)|\.yg-agent-glyph(?:-|\b)|\.yg-spring-(?:edit|window|caret|glyph)|\.yg-toast-stack(?:-|\b)|\.yg-comparison-(?:track|segment|legend|item)|\.yg-keypad\b|\.yg-rating(?:-|\b)|\.yg-stepper\b|\.yg-flyout\b|\.yg-eye\b/;

export function assertNoPurgedCss(file, css) {
  assert(
    !PURGED_CSS_PATTERN.test(css),
    `design/styles/${file} contains dead CSS from purged legacy components`,
  );
}
