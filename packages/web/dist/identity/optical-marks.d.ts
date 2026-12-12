export type DualFace = "organic" | "geometric";
export type ServiceProject = "yogurt" | "sourdough" | "meatball" | "coffee";
export type OpticalPrimitiveKind = "dot" | "plus" | "minus" | "equals" | "cross";
export interface OpticalCell {
    readonly cx: number;
    readonly cy: number;
    readonly kind: OpticalPrimitiveKind;
    readonly r: number;
    readonly opacity: number;
}
export interface ServiceOrganicLayer {
    readonly name: string;
    readonly colorVar: string;
    readonly path: string;
    readonly strokeWidth?: number;
    readonly strokeLinecap?: "round" | "butt" | "square";
}
export interface ServiceOrganicSpec {
    readonly layers: readonly ServiceOrganicLayer[];
    readonly cutouts?: readonly string[];
}
export declare const OPTICAL_SWEEP_GLYPHS: readonly ["·", "+", "−", "=", "×", "*", "1", "0"];
export declare const OPENBOA_GEOMETRIC_BEADS: readonly (readonly [number, number, number, number])[];
export declare function gridCoord(index: number): number;
export declare const SERVICE_OPTICAL_CELLS: Record<ServiceProject, readonly OpticalCell[]>;
export declare const SERVICE_ORGANIC_SPECS: Record<ServiceProject, ServiceOrganicSpec>;
