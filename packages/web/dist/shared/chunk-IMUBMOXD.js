"use client";

// packages/web/src/foundation/roving.ts
function rovingKeyDelta(key, orientation, rtl) {
  const dir = rtl ? -1 : 1;
  if (key === "ArrowRight") return orientation === "vertical" ? null : dir;
  if (key === "ArrowLeft") return orientation === "vertical" ? null : -dir;
  if (key === "ArrowDown") return orientation === "horizontal" ? null : 1;
  if (key === "ArrowUp") return orientation === "horizontal" ? null : -1;
  return null;
}
function resolveRovingIndex(key, index, length, options = {}) {
  if (length <= 0) return void 0;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  const { orientation = "both", rtl = false, loop = true } = options;
  const delta = rovingKeyDelta(key, orientation, rtl);
  if (delta === null) return void 0;
  if (loop) return ((index + delta) % length + length) % length;
  return Math.max(0, Math.min(length - 1, index + delta));
}

export {
  resolveRovingIndex
};
