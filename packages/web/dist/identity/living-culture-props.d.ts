import { type OpticalOperatorGlyph } from "../foundation/optical.js";
import { type LivingCultureProp } from "./living-culture-objects.js";
import type { LivingCultureState } from "./living-culture-shapes.js";
export declare const LIVING_CULTURE_PROP_SLOTS = 12;
export interface OpticalPropSlotSpec {
    readonly glyph: OpticalOperatorGlyph;
    readonly cx: number;
    readonly cy: number;
    readonly r: number;
    readonly color: string;
    readonly opacity: number;
}
export interface ObjectMotionFrame {
    readonly opacity: number;
    readonly dx: number;
    readonly dy: number;
    readonly rot: number;
    readonly scale: number;
}
export declare function computeStaticPropSpecs(state: LivingCultureState, prop?: LivingCultureProp | null): readonly OpticalPropSlotSpec[];
export declare function computeObjectMotion(prop: LivingCultureProp | null, state: LivingCultureState, elapsed: number, t: number, phaseSeed: number): ObjectMotionFrame;
export declare function computeAnimatedPropSpecs(state: LivingCultureState, prop: LivingCultureProp | null, prevProp: LivingCultureProp | null, elapsed: number, nowMs: number, phaseSeed: number, pokeElapsed: number | null): readonly OpticalPropSlotSpec[];
export interface OpticalPropSlotNodes {
    readonly group: SVGGElement;
    readonly dot: SVGCircleElement;
    readonly path: SVGPathElement;
    readonly rect: SVGRectElement;
}
export declare function queryPropSlots(svg: SVGSVGElement): readonly OpticalPropSlotNodes[];
export declare function applyPropSpecsToDom(slots: readonly OpticalPropSlotNodes[], specs: readonly OpticalPropSlotSpec[], cache: string[]): void;
