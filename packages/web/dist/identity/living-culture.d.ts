import { LIVING_CULTURE_FORMS, LIVING_CULTURE_PIGMENTS, type LivingCultureForm, type LivingCulturePigment, type LivingCultureState, type ResolvedLivingCulture, resolveLivingCulture } from "./living-culture-engine.js";
import { LIVING_CULTURE_PROP_LABELS, LIVING_CULTURE_PROPS, type LivingCultureProp, type LivingCulturePropInput } from "./living-culture-objects.js";
export { LIVING_CULTURE_FORMS, LIVING_CULTURE_PIGMENTS, LIVING_CULTURE_PROP_LABELS, LIVING_CULTURE_PROPS, type LivingCultureForm, type LivingCulturePigment, type LivingCultureProp, type LivingCulturePropInput, type LivingCultureState, type ResolvedLivingCulture, resolveLivingCulture, };
export interface LivingCultureAvatarProps {
    /** Deterministic host identifier mapped across the 12x8 composable culture matrix (never hardcoded character names). */
    seed?: string;
    /** Optional explicit organic silhouette override. */
    form?: LivingCultureForm;
    /** Optional explicit mineral pigment override. */
    pigment?: LivingCulturePigment;
    /** Observed causal runtime state. */
    state?: LivingCultureState;
    /** Situational or emotional solid mini-object ("auto" follows state, "none" hides solid objects, or choose from 12 props). */
    prop?: LivingCulturePropInput;
    /** Pixel width and height (square 100x100 coordinate space). */
    size?: number;
    /** Enable 120fps soft-body physics, gaze choreography, and optical peripheral shutters (honors prefers-reduced-motion). */
    animated?: boolean;
    /** Render pure-vector optical peripheral props and solid mini-objects (defaults to true when size >= 32). */
    showProps?: boolean;
    /** Allow eyes to organically glance toward the live pointer when hovered or focused. */
    trackCursor?: boolean;
    /** Optional normalized external gaze target (-1..1), e.g. from CalibratedVernier drag. */
    externalGaze?: number | null;
    /** Accessible label. Pass empty string "" for purely decorative contexts. */
    label?: string;
    className?: string;
}
export declare function LivingCultureAvatar({ seed, form, pigment, state, prop, size, animated, showProps, trackCursor, externalGaze, label, className, }: LivingCultureAvatarProps): import("react/jsx-runtime").JSX.Element;
