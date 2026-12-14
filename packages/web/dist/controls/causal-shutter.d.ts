import { type ReactNode } from "react";
export type CausalShutterMode = "optical" | "dither" | "bayer";
export interface CausalShutterProps {
    /** Optical and dither reveal content. Bayer fills reflect deliberate hold progress. */
    mode?: CausalShutterMode;
    /** Increment or change this key to fire a single bounded causal canvas sweep. */
    triggerKey?: string | number;
    /** Normalized progress (0..1) for mode="bayer". At 0 the canvas stays unmounted and quiet. */
    progress?: number;
    /** Opt in only for decorative lettering. Keep labels, values and instructions stable. */
    decodeText?: boolean;
    /** Mark a shutter that owns its own live region (`role="log"` / `role="status"`). */
    ownLiveRegion?: boolean;
    children?: ReactNode;
    className?: string;
}
export declare function CausalShutter({ mode, triggerKey, progress, decodeText, ownLiveRegion, children, className, }: CausalShutterProps): import("react/jsx-runtime").JSX.Element;
