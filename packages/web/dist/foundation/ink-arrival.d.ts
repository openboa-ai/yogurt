import { type ReactNode } from "react";
import { sampleSurfaces } from "./bayer-shutter.js";
export declare function watchInkActivity(content: HTMLElement, stop: () => void): () => void;
type Surfaces = ReturnType<typeof sampleSurfaces>;
export type PanelPaints = Surfaces["paints"];
/** Use the existing content box. The sweep never replaces or decodes its children. */
export declare function InkArrival({ active, inline, expansionOnly, skipInitial, ownLiveRegion, triggerKey, panelPaints, className, children, }: {
    active: boolean;
    inline?: boolean;
    expansionOnly?: boolean;
    skipInitial?: boolean;
    ownLiveRegion?: boolean;
    triggerKey?: string;
    panelPaints?: {
        current: PanelPaints;
    };
    className?: string;
    children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export {};
