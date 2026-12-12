import { type DualFace } from "./optical-marks.js";
export declare function OpenBoaOrganicLayers({ maskId }: {
    maskId: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function OpenBoaGeometricLayers(): import("react/jsx-runtime").JSX.Element;
export declare function OpenBoaSilhouetteMask(): import("react/jsx-runtime").JSX.Element;
export declare function OpenBoaWordmark({ width, height, label, }: {
    width?: number;
    height?: number;
    label?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function OpenBoaLockup({ width, height, face, sweepNonce, entrySweep, entryDelayMs, label, }: {
    width?: number;
    height?: number;
    face?: DualFace;
    sweepNonce?: number;
    entrySweep?: boolean;
    entryDelayMs?: number;
    label?: string;
}): import("react/jsx-runtime").JSX.Element;
