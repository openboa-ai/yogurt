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
export declare function describeOpticalOperator(glyph: OpticalOperatorGlyph, cx: number, cy: number, r?: number): OpticalOperatorSpec;
export declare function renderOpticalOperator(glyph: OpticalOperatorGlyph, cx: number, cy: number, color: string, opacity: number, r?: number, keyOverride?: string): import("react/jsx-runtime").JSX.Element;
