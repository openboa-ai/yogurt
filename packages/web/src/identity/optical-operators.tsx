import type { OPTICAL_SWEEP_GLYPHS } from "./optical-marks.js";

export type OpticalOperatorGlyph = (typeof OPTICAL_SWEEP_GLYPHS)[number];

export interface OpticalOperatorSpec {
  readonly kind: "dot" | "path" | "rect";
  readonly d?: string;
  readonly r?: number;
  readonly strokeWidth?: number;
  readonly rectX?: number;
  readonly rectY?: number;
  readonly rectW?: number;
  readonly rectH?: number;
  readonly rectRx?: number;
}

function f(value: number): string {
  return value.toFixed(2);
}

export function describeOpticalOperator(
  glyph: OpticalOperatorGlyph,
  cx: number,
  cy: number,
  r = 2.65,
): OpticalOperatorSpec {
  const scale = r / 2.65;
  switch (glyph) {
    case "·":
      return { kind: "dot", r: Number((1.9 * scale).toFixed(2)) };
    case "+":
      return {
        kind: "path",
        d: `M${f(cx - r)} ${f(cy)}H${f(cx + r)}M${f(cx)} ${f(cy - r)}V${f(cy + r)}`,
        strokeWidth: Number((1.85 * scale).toFixed(2)),
      };
    case "−":
      return {
        kind: "path",
        d: `M${f(cx - r)} ${f(cy)}H${f(cx + r)}`,
        strokeWidth: Number((1.85 * scale).toFixed(2)),
      };
    case "=": {
      const gap = 1.3 * scale;
      return {
        kind: "path",
        d: `M${f(cx - r)} ${f(cy - gap)}H${f(cx + r)}M${f(cx - r)} ${f(cy + gap)}H${f(cx + r)}`,
        strokeWidth: Number((1.5 * scale).toFixed(2)),
      };
    }
    case "×": {
      const d = r * 0.76;
      return {
        kind: "path",
        d: `M${f(cx - d)} ${f(cy - d)}L${f(cx + d)} ${f(cy + d)}M${f(cx + d)} ${f(cy - d)}L${f(cx - d)} ${f(cy + d)}`,
        strokeWidth: Number((1.85 * scale).toFixed(2)),
      };
    }
    case "*": {
      const dx = r * 0.86;
      const dy = r * 0.5;
      return {
        kind: "path",
        d: `M${f(cx)} ${f(cy - r)}V${f(cy + r)}M${f(cx - dx)} ${f(cy - dy)}L${f(cx + dx)} ${f(cy + dy)}M${f(cx + dx)} ${f(cy - dy)}L${f(cx - dx)} ${f(cy + dy)}`,
        strokeWidth: Number((1.45 * scale).toFixed(2)),
      };
    }
    case "1":
      return {
        kind: "path",
        d: `M${f(cx - 1.0 * scale)} ${f(cy - r + 1.0 * scale)}L${f(cx)} ${f(cy - r)}V${f(cy + r)}M${f(cx - 1.55 * scale)} ${f(cy + r)}H${f(cx + 1.55 * scale)}`,
        strokeWidth: Number((1.55 * scale).toFixed(2)),
      };
    case "0": {
      const w = Number((3.6 * scale).toFixed(2));
      const h = Number((5.0 * scale).toFixed(2));
      return {
        kind: "rect",
        rectX: Number((cx - w / 2).toFixed(2)),
        rectY: Number((cy - h / 2).toFixed(2)),
        rectW: w,
        rectH: h,
        rectRx: Number((1.6 * scale).toFixed(2)),
        strokeWidth: Number((1.55 * scale).toFixed(2)),
      };
    }
  }
}

export function renderOpticalOperator(
  glyph: OpticalOperatorGlyph,
  cx: number,
  cy: number,
  color: string,
  opacity: number,
  r = 2.65,
  keyOverride?: string,
) {
  const key = keyOverride ?? `${cx}-${cy}-${glyph}`;
  const spec = describeOpticalOperator(glyph, cx, cy, r);
  if (spec.kind === "dot") {
    return <circle key={key} cx={cx} cy={cy} r={spec.r} fill={color} fillOpacity={opacity} />;
  }
  if (spec.kind === "rect") {
    return (
      <rect
        key={key}
        x={spec.rectX}
        y={spec.rectY}
        width={spec.rectW}
        height={spec.rectH}
        rx={spec.rectRx}
        fill="none"
        stroke={color}
        strokeOpacity={opacity}
        strokeWidth={spec.strokeWidth}
      />
    );
  }
  return (
    <path
      key={key}
      d={spec.d}
      fill="none"
      stroke={color}
      strokeOpacity={opacity}
      strokeWidth={spec.strokeWidth}
      strokeLinecap="butt"
    />
  );
}
