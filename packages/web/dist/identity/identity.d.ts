import type { agentPresenceLabels } from "./agent-motion-data.js";
import type { marks } from "./art-data.js";
import { type LivingCultureForm, type LivingCulturePigment, type LivingCulturePropInput } from "./living-culture.js";
import { type DualFace } from "./optical-marks.js";
export type Project = keyof typeof marks;
export type OpenBoaMarkFace = DualFace;
export type AgentColor = LivingCulturePigment;
export type AgentVariant = LivingCultureForm | `${LivingCultureForm}-${LivingCulturePigment}` | (string & {});
export { LIVING_CULTURE_FORMS, LIVING_CULTURE_PIGMENTS, LIVING_CULTURE_PROP_LABELS, LIVING_CULTURE_PROPS, LivingCultureAvatar, type LivingCultureAvatarProps, type LivingCultureForm, type LivingCulturePigment, type LivingCultureProp, type LivingCulturePropInput, type LivingCultureState, type ResolvedLivingCulture, resolveLivingCulture, } from "./living-culture.js";
export { OpenBoaLockup, OpenBoaWordmark } from "./openboa-signature.js";
export { type DualFace, SERVICE_OPTICAL_CELLS, type ServiceProject } from "./optical-marks.js";
export declare function OpenBoaMark({ face, sweepNonce, entrySweep, entryDelayMs, label, size, }: {
    face?: OpenBoaMarkFace;
    sweepNonce?: number;
    entrySweep?: boolean;
    entryDelayMs?: number;
    label?: string;
    size?: number;
}): import("react/jsx-runtime").JSX.Element;
export interface AgentFamilyCombination {
    readonly id: `${LivingCultureForm}-${LivingCulturePigment}`;
    readonly form: LivingCultureForm;
    readonly pigment: LivingCulturePigment;
}
export interface AgentFamily {
    readonly forms: readonly LivingCultureForm[];
    readonly pigments: readonly LivingCulturePigment[];
    readonly combinations: readonly AgentFamilyCombination[];
}
export declare function getAgentFamily(): AgentFamily;
export declare function ProjectMark({ project, face, sweepNonce, entrySweep, entryDelayMs, label, size, }: {
    project: Project;
    face?: DualFace;
    sweepNonce?: number;
    entrySweep?: boolean;
    entryDelayMs?: number;
    label?: string;
    size?: number;
}): import("react/jsx-runtime").JSX.Element;
export type GazeState = keyof typeof agentPresenceLabels;
export interface AgentAvatarProps {
    /** Deterministic seed or shorthand (`"arch"`, `"pear-ochre"`, `"planner-01"`). */
    agent?: AgentVariant;
    /** Optional explicit seed override. */
    seed?: string;
    /** Explicit organic living-culture silhouette. */
    form?: LivingCultureForm;
    /** Explicit mineral pigment fill. */
    pigment?: LivingCulturePigment;
    /** Alias for pigment. */
    color?: AgentColor;
    state?: GazeState;
    prop?: LivingCulturePropInput;
    animated?: boolean;
    showProps?: boolean;
    size?: number;
    trackCursor?: boolean;
    externalGaze?: number | null;
    label?: string;
    className?: string;
}
export declare function AgentAvatar({ agent, seed, form, pigment, color, state, prop, animated, showProps, size, trackCursor, externalGaze, label, className, }: AgentAvatarProps): import("react/jsx-runtime").JSX.Element;
export declare function Activity({ state, agent, }: {
    state: "ready" | "working" | "interrupted" | "done";
    agent: string;
}): import("react/jsx-runtime").JSX.Element;
