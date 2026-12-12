import { describeOpticalOperator, type OpticalOperatorGlyph } from "../foundation/optical.js";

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
