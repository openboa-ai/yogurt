import { type ReactNode } from "react";
import { type DualFace, type OpticalCell, type ServiceOrganicSpec } from "./optical-marks.js";
export declare function renderOpticalCell(cell: OpticalCell): import("react/jsx-runtime").JSX.Element;
export declare function ServiceOrganicLayers({ spec, cutoutMaskId, }: {
    spec: ServiceOrganicSpec;
    cutoutMaskId: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function ServiceSilhouetteMask({ spec }: {
    spec: ServiceOrganicSpec;
}): import("react/jsx-runtime").JSX.Element;
interface SweepState {
    readonly from: DualFace;
    readonly to: DualFace;
    readonly progress: number;
}
export interface DualFaceSweepOptions {
    readonly entrySweep?: boolean;
    readonly entryDelayMs?: number;
    readonly targetRef?: {
        readonly current: SVGSVGElement | null;
    };
}
export declare function useDualFaceSweep(face: DualFace, sweepNonce?: number, options?: DualFaceSweepOptions): SweepState | null;
export declare function DualFaceSweepGroup({ face, sweep, organic, geometric, silhouetteMask, }: {
    face: DualFace;
    sweep: SweepState | null;
    organic: ReactNode;
    geometric: ReactNode;
    silhouetteMask: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export {};
