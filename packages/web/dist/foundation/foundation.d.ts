import type { ComponentProps, CSSProperties, HTMLAttributes, ReactElement, ReactNode } from "react";
import { type IconName } from "./icons.js";
export type { IconName };
export type Appearance = "auto" | "light" | "dark";
export type Material = "neutral" | "paper" | "mist";
export type Density = "compact" | "default" | "comfortable" | "regular" | "spacious";
export type Contrast = "standard" | "high";
export type MarketConvention = "western" | "kr";
export type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "accent";
export type Size = "compact" | "regular" | "touch";
export type ControlSize = Size | "comfortable" | "spacious";
export type SurfaceElevation = "groove" | "recessed" | "ground" | "raised" | "thumb" | "outlined";
export interface Option {
    id: string;
    label: string;
    disabled?: boolean;
    description?: string;
}
type Box = HTMLAttributes<HTMLDivElement>;
export declare function cx(...values: (string | undefined | false)[]): string;
export type CssVars = Record<`--${string}`, string | number | undefined>;
export declare function cssVars(vars: CssVars, base?: CSSProperties): CSSProperties;
export { runViewportShutter, type ViewportShutterOptions, } from "./bayer-shutter.js";
export { advanceSprings, playSprings, SPRING_PRESETS, type Spring, type SpringPresetName, snap, spring, springPreset, } from "./spring-motion.js";
export declare function Yogurt({ appearance, material, density, contrast, marketConvention, className, ...props }: Box & {
    appearance?: Appearance;
    material?: Material;
    density?: Density;
    contrast?: Contrast;
    marketConvention?: MarketConvention;
}): import("react/jsx-runtime").JSX.Element;
type TextProps = ((ComponentProps<"span"> & {
    as?: "span";
}) | (ComponentProps<"p"> & {
    as: "p";
}) | (ComponentProps<"code"> & {
    as: "code";
})) & {
    variant?: "body" | "reading" | "help" | "meta" | "cap" | "label";
    mono?: boolean;
    tabular?: boolean;
};
export declare function Text({ as, variant, mono, tabular, className, ...props }: TextProps): ReactElement;
export declare function Heading({ level, className, ...props }: HTMLAttributes<HTMLHeadingElement> & {
    level?: 1 | 2 | 3 | 4 | 5 | 6;
}): ReactElement;
type GapStep = 2 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 32 | 40 | 48 | 64;
type Layout = Box & {
    gap?: GapStep;
};
export declare function Stack({ gap, align, className, style, ...props }: Layout & {
    align?: "stretch" | "start" | "center" | "end";
}): import("react/jsx-runtime").JSX.Element;
export declare function Inline({ gap, align, justify, wrap, className, style, ...props }: Layout & {
    align?: "start" | "center" | "end" | "baseline" | "stretch";
    justify?: "start" | "center" | "end" | "between";
    wrap?: boolean;
}): import("react/jsx-runtime").JSX.Element;
export declare function Grid({ gap, className, style, ...props }: Layout): import("react/jsx-runtime").JSX.Element;
export declare function Surface({ density, variant, elevation, className, ...props }: Box & {
    density?: Density;
    variant?: "surface" | "raised" | "canvas" | "outlined" | "recessed" | "groove";
    elevation?: SurfaceElevation;
}): import("react/jsx-runtime").JSX.Element;
export declare function Divider({ orientation, className, }?: {
    orientation?: "horizontal" | "vertical";
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function ScrollArea({ label, className, children, ...props }: Box & {
    label: string;
}): import("react/jsx-runtime").JSX.Element;
export type IconSize = 14 | 16 | 20 | 24;
export declare function Icon({ name, label, size, className, }: {
    name: IconName;
    label?: string;
    size?: IconSize;
    className?: string;
}): ReactElement;
export type Content = {
    children: ReactNode;
};
