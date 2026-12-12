import type { LivingCultureState } from "./living-culture-shapes.js";
export type LivingCultureProp = "laptop" | "magnifier" | "wrench" | "document" | "bulb" | "card" | "coffee" | "shield" | "medal" | "heart" | "bolt" | "zzz";
export type LivingCulturePropInput = LivingCultureProp | "auto" | "none";
export declare const LIVING_CULTURE_PROPS: readonly LivingCultureProp[];
export declare const LIVING_CULTURE_PROP_LABELS: Record<LivingCultureProp, string>;
export declare const PROP_ANCHOR_COORDS: Record<LivingCultureProp, readonly [number, number]>;
export declare function resolveLivingCultureProp(state: LivingCultureState, prop?: LivingCulturePropInput): LivingCultureProp | null;
export declare function LivingCulturePropObject({ prop, visible, }: {
    prop: LivingCultureProp | null;
    visible: boolean;
}): import("react/jsx-runtime").JSX.Element;
