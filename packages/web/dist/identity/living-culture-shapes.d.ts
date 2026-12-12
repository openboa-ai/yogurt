export type LivingCultureForm = "arch" | "pear" | "dome" | "drop" | "mound" | "puff" | "cloud" | "sprout" | "pebble" | "clover" | "ghost" | "star";
export type LivingCulturePigment = "sage" | "ochre" | "coral" | "teal" | "violet" | "rose" | "sky" | "moss";
export type LivingCultureState = "ready" | "thinking" | "working" | "waiting" | "blocked" | "done";
export declare const LIVING_CULTURE_FORMS: readonly LivingCultureForm[];
export declare const LIVING_CULTURE_PIGMENTS: readonly LivingCulturePigment[];
export declare const LIVING_CULTURE_PIGMENT_VARS: Record<LivingCulturePigment, string>;
export declare const LIVING_CULTURE_EYE_CENTERS: Record<LivingCultureForm, readonly [number, number]>;
export interface FormPhysicsProfile {
    /** Spring stiffness multiplier (higher = snappier/lighter; lower = heavier/plush). */
    readonly agility: number;
    /** Natural hover buoyancy (higher for cloud, ghost, star; lower for mound, pebble). */
    readonly buoyancy: number;
    /** Squash/stretch elasticity factor. */
    readonly elasticity: number;
    /** Ground contact shadow base horizontal radius in viewBox units. */
    readonly shadowRx: number;
}
export declare const LIVING_CULTURE_PHYSICS: Record<LivingCultureForm, FormPhysicsProfile>;
export declare const LIVING_CULTURE_STATE_LABELS: Record<LivingCultureState, string>;
export interface ResolvedLivingCulture {
    readonly form: LivingCultureForm;
    readonly pigment: LivingCulturePigment;
    readonly eyeCenter: readonly [number, number];
    readonly physics: FormPhysicsProfile;
    readonly phaseSeed: number;
}
export declare function resolveLivingCulture(seed: string, overrides?: {
    form?: LivingCultureForm;
    pigment?: LivingCulturePigment;
}): ResolvedLivingCulture;
export declare function livingCultureContourPath(form: LivingCultureForm, breath: number, wave: number, squash: number, secondary?: number): string;
