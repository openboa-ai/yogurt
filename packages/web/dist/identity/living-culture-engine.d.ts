import { type LivingCultureProp } from "./living-culture-objects.js";
import { type FormPhysicsProfile, LIVING_CULTURE_EYE_CENTERS, LIVING_CULTURE_FORMS, LIVING_CULTURE_PHYSICS, LIVING_CULTURE_PIGMENT_VARS, LIVING_CULTURE_PIGMENTS, LIVING_CULTURE_STATE_LABELS, type LivingCultureForm, type LivingCulturePigment, type LivingCultureState, livingCultureContourPath, type ResolvedLivingCulture, resolveLivingCulture } from "./living-culture-shapes.js";
export { type FormPhysicsProfile, LIVING_CULTURE_EYE_CENTERS, LIVING_CULTURE_FORMS, LIVING_CULTURE_PHYSICS, LIVING_CULTURE_PIGMENT_VARS, LIVING_CULTURE_PIGMENTS, LIVING_CULTURE_STATE_LABELS, type LivingCultureForm, type LivingCulturePigment, type LivingCultureState, livingCultureContourPath, type ResolvedLivingCulture, resolveLivingCulture, };
export type EyeMode = "round" | "smile" | "cross" | "sleep";
export interface LivingCultureController {
    update(options: {
        state: LivingCultureState;
        prop: LivingCultureProp | null;
        animated: boolean;
        trackCursor: boolean;
        externalGaze: number | null;
    }): void;
    poke(strength?: number): void;
    setHovered(hovered: boolean): void;
    dispose(): void;
}
export declare function resolveStaticEyeMode(state: LivingCultureState, prop: LivingCultureProp | null): EyeMode;
export declare function bindLivingCulturePlayback(svg: SVGSVGElement, culture: ResolvedLivingCulture, initial: {
    state: LivingCultureState;
    prop: LivingCultureProp | null;
    animated: boolean;
    trackCursor: boolean;
    externalGaze: number | null;
}): LivingCultureController | undefined;
