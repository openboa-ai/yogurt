export type RovingOrientation = "horizontal" | "vertical" | "both";

export interface RovingOptions {
  readonly orientation?: RovingOrientation;
  readonly rtl?: boolean;
  readonly loop?: boolean;
}

function rovingKeyDelta(key: string, orientation: RovingOrientation, rtl: boolean): number | null {
  const dir = rtl ? -1 : 1;
  if (key === "ArrowRight") return orientation === "vertical" ? null : dir;
  if (key === "ArrowLeft") return orientation === "vertical" ? null : -dir;
  if (key === "ArrowDown") return orientation === "horizontal" ? null : 1;
  if (key === "ArrowUp") return orientation === "horizontal" ? null : -1;
  return null;
}

export function resolveRovingIndex(
  key: string,
  index: number,
  length: number,
  options: RovingOptions = {},
): number | undefined {
  if (length <= 0) return undefined;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;

  const { orientation = "both", rtl = false, loop = true } = options;
  const delta = rovingKeyDelta(key, orientation, rtl);
  if (delta === null) return undefined;
  if (loop) return (((index + delta) % length) + length) % length;
  return Math.max(0, Math.min(length - 1, index + delta));
}
