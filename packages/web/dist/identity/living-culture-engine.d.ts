export type LivingCultureForm = "arch" | "pear" | "dome" | "drop" | "mound" | "puff";
export type LivingCulturePigment = "sage" | "ochre" | "coral" | "teal" | "violet" | "rose";
export type LivingCultureState = "ready" | "thinking" | "working" | "waiting" | "blocked" | "done";
export declare const LIVING_CULTURE_FORMS: readonly LivingCultureForm[];
export declare const LIVING_CULTURE_PIGMENTS: readonly LivingCulturePigment[];
export declare const LIVING_CULTURE_PIGMENT_VARS: Record<LivingCulturePigment, string>;
export declare const LIVING_CULTURE_EYE_CENTERS: Record<LivingCultureForm, readonly [number, number]>;
export declare const LIVING_CULTURE_STATE_LABELS: Record<LivingCultureState, string>;
export interface ResolvedLivingCulture {
    readonly form: LivingCultureForm;
    readonly pigment: LivingCulturePigment;
    readonly eyeCenter: readonly [number, number];
    readonly phaseSeed: number;
}
export declare function resolveLivingCulture(seed: string, overrides?: {
    form?: LivingCultureForm;
    pigment?: LivingCulturePigment;
}): ResolvedLivingCulture;
export declare function livingCultureContourPath(form: LivingCultureForm, breath: number, wave: number, squash: number): string;
export interface LivingCultureController {
    update(options: {
        state: LivingCultureState;
        animated: boolean;
        trackCursor: boolean;
        externalGaze: number | null;
    }): void;
    poke(strength?: number): void;
    setHovered(hovered: boolean): void;
    dispose(): void;
}
export declare function bindLivingCulturePlayback(svg: SVGSVGElement, culture: ResolvedLivingCulture, initial: {
    state: LivingCultureState;
    animated: boolean;
    trackCursor: boolean;
    externalGaze: number | null;
}): LivingCultureController | undefined;
