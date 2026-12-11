import { LIVING_CULTURE_FORMS, LIVING_CULTURE_PIGMENTS, type LivingCultureForm, type LivingCulturePigment, type LivingCultureState, type ResolvedLivingCulture, resolveLivingCulture } from "./living-culture-engine.js";
export { LIVING_CULTURE_FORMS, LIVING_CULTURE_PIGMENTS, type LivingCultureForm, type LivingCulturePigment, type LivingCultureState, type ResolvedLivingCulture, resolveLivingCulture, };
export interface LivingCultureAvatarProps {
    /** Deterministic host identifier mapped across the 6x6 composable culture matrix (never hardcoded character names). */
    seed?: string;
    /** Optional explicit organic silhouette override. */
    form?: LivingCultureForm;
    /** Optional explicit mineral pigment override. */
    pigment?: LivingCulturePigment;
    /** Observed causal runtime state. */
    state?: LivingCultureState;
    /** Pixel width and height (square 100x100 coordinate space). */
    size?: number;
    /** Enable 120fps soft-body physics and gaze choreography (automatically honors prefers-reduced-motion). */
    animated?: boolean;
    /** Allow eyes to organically glance toward the live pointer when hovered or focused. */
    trackCursor?: boolean;
    /** Optional normalized external gaze target (-1..1), e.g. from CalibratedVernier drag. */
    externalGaze?: number | null;
    /** Accessible label. Pass empty string "" for purely decorative contexts. */
    label?: string;
    className?: string;
}
export declare function LivingCultureAvatar({ seed, form, pigment, state, size, animated, trackCursor, externalGaze, label, className, }: LivingCultureAvatarProps): import("react/jsx-runtime").JSX.Element;
