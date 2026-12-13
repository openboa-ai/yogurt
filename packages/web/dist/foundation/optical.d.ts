import { SWEEP_DURATION_MS } from "./motion-cells.js";
export { SWEEP_DURATION_MS };
export declare const QUANTIZE_STEPS = 20;
export declare const SWEEP_STEP_MS: number;
export declare const OPTICAL_SWEEP_GLYPHS: readonly ["·", "+", "−", "=", "×", "*", "1", "0"];
export type OpticalOperatorGlyph = (typeof OPTICAL_SWEEP_GLYPHS)[number];
export type OpticalOperatorSpec = {
    readonly kind: "dot";
    readonly r: number;
} | {
    readonly kind: "path";
    readonly d: string;
    readonly strokeWidth: number;
} | {
    readonly kind: "rect";
    readonly rectX: number;
    readonly rectY: number;
    readonly rectW: number;
    readonly rectH: number;
    readonly rectRx: number;
    readonly strokeWidth: number;
};
export declare function describeOpticalOperator(glyph: OpticalOperatorGlyph, cx: number, cy: number, r?: number): OpticalOperatorSpec;
