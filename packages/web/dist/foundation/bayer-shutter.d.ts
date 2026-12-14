export type CanvasSweepKind = "optical" | "dither";
interface Paint {
    readonly color: string;
    readonly image: string;
}
interface SurfaceChange {
    readonly element: Element;
    readonly from: Paint;
    readonly to: Paint;
}
export interface CanvasSweepOptions {
    readonly hostEl?: HTMLElement | null;
    readonly contentEl?: HTMLElement | null;
    readonly changedSurfaces?: readonly SurfaceChange[];
    readonly decodeText?: boolean;
}
export declare function prefersReducedMotion(): boolean;
export declare function isNodeRtl(node: Element | null): boolean;
export declare function resolveCanvasTokenColor(node: Element, tokenName: string): string;
export declare const SHUTTER_HOST_ATTR = "data-yg-shutter";
export declare const INK_OWNED_LIVE_ATTR = "data-yg-live-ink";
export declare function isInsideActiveShutter(node: Element | null | undefined): boolean;
export declare function isInsideOpticalPanelShutter(node: Element | null | undefined): boolean;
export declare function clearCanvas(canvas: HTMLCanvasElement | null): void;
export declare function sampleSurfaces(host: HTMLElement, previous: ReadonlyMap<string, Paint>): {
    paints: Map<string, Paint>;
    changed: SurfaceChange[];
};
export declare function paintBayerFill(canvas: HTMLCanvasElement | null, progress: number, colorToken?: string): void;
export declare function runCanvasSweep(canvas: HTMLCanvasElement, kind: CanvasSweepKind, onDone: () => void, options?: CanvasSweepOptions): () => void;
export interface ViewportShutterOptions {
    readonly direction?: "ltr" | "rtl";
    readonly durationMs?: number;
}
export declare function runViewportShutter(commit: () => void, options?: ViewportShutterOptions): void;
export {};
