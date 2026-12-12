export declare const BAYER_4X4: readonly (readonly number[])[];
export declare const OPTICAL_SWEEP_MS = 270;
export declare const DITHER_SWEEP_MS = 280;
export type CanvasSweepKind = "optical" | "dither";
export interface CanvasSweepOptions {
    readonly hostEl?: HTMLElement | null;
    readonly contentEl?: HTMLElement | null;
    readonly decodeText?: boolean;
}
export declare function prefersReducedMotion(): boolean;
export declare function isNodeRtl(node: Element | null): boolean;
export declare function resolveCanvasTokenColor(node: Element, tokenName: string): string;
export declare function clearCanvas(canvas: HTMLCanvasElement | null): void;
export declare function paintBayerFill(canvas: HTMLCanvasElement | null, progress: number, colorToken?: string): void;
export declare function runCanvasSweep(canvas: HTMLCanvasElement, kind: CanvasSweepKind, onDone: () => void, options?: CanvasSweepOptions): () => void;
export interface ViewportShutterOptions {
    readonly direction?: "ltr" | "rtl";
    readonly durationMs?: number;
}
export declare function runViewportShutter(commit: () => void, options?: ViewportShutterOptions): void;
