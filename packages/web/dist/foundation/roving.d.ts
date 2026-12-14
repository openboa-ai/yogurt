export type RovingOrientation = "horizontal" | "vertical" | "both";
export interface RovingOptions {
    readonly orientation?: RovingOrientation;
    readonly rtl?: boolean;
    readonly loop?: boolean;
}
export declare function resolveRovingIndex(key: string, index: number, length: number, options?: RovingOptions): number | undefined;
