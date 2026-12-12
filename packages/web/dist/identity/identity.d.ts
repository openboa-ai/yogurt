import { type ReactNode } from "react";
import type { agentPresenceLabels } from "./agent-motion-data.js";
import type { marks } from "./art-data.js";
import { type LivingCultureForm, type LivingCulturePigment, type LivingCulturePropInput } from "./living-culture.js";
import { type DualFace } from "./optical-marks.js";
export type Project = keyof typeof marks;
export type OpenBoaMarkFace = DualFace;
export type AgentColor = LivingCulturePigment;
export type AgentVariant = LivingCultureForm | `${LivingCultureForm}-${LivingCulturePigment}` | string;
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
export declare function getAgentFamily(): {
    forms: readonly LivingCultureForm[];
    pigments: readonly LivingCulturePigment[];
    combinations: {
        id: "drop-coral" | "drop-teal" | "drop-violet" | "drop-sage" | "drop-ochre" | "drop-rose" | "drop-sky" | "drop-moss" | "arch-coral" | "arch-teal" | "arch-violet" | "arch-sage" | "arch-ochre" | "arch-rose" | "arch-sky" | "arch-moss" | "pear-coral" | "pear-teal" | "pear-violet" | "pear-sage" | "pear-ochre" | "pear-rose" | "pear-sky" | "pear-moss" | "dome-coral" | "dome-teal" | "dome-violet" | "dome-sage" | "dome-ochre" | "dome-rose" | "dome-sky" | "dome-moss" | "mound-coral" | "mound-teal" | "mound-violet" | "mound-sage" | "mound-ochre" | "mound-rose" | "mound-sky" | "mound-moss" | "puff-coral" | "puff-teal" | "puff-violet" | "puff-sage" | "puff-ochre" | "puff-rose" | "puff-sky" | "puff-moss" | "cloud-coral" | "cloud-teal" | "cloud-violet" | "cloud-sage" | "cloud-ochre" | "cloud-rose" | "cloud-sky" | "cloud-moss" | "sprout-coral" | "sprout-teal" | "sprout-violet" | "sprout-sage" | "sprout-ochre" | "sprout-rose" | "sprout-sky" | "sprout-moss" | "pebble-coral" | "pebble-teal" | "pebble-violet" | "pebble-sage" | "pebble-ochre" | "pebble-rose" | "pebble-sky" | "pebble-moss" | "clover-coral" | "clover-teal" | "clover-violet" | "clover-sage" | "clover-ochre" | "clover-rose" | "clover-sky" | "clover-moss" | "ghost-coral" | "ghost-teal" | "ghost-violet" | "ghost-sage" | "ghost-ochre" | "ghost-rose" | "ghost-sky" | "ghost-moss" | "star-coral" | "star-teal" | "star-violet" | "star-sage" | "star-ochre" | "star-rose" | "star-sky" | "star-moss";
        form: LivingCultureForm;
        pigment: LivingCulturePigment;
    }[];
};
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
export declare function Message({ speaker, children, avatar, time, dateTime, variant, actions, }: {
    speaker: string;
    children: ReactNode;
    avatar?: ReactNode;
    time?: string;
    dateTime?: string;
    variant?: "sent" | "received";
    actions?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function ReadingAnchor({ onClick, children, }: {
    onClick: () => void;
    children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function Transcript({ label, children, revision, readingAnchor, }: {
    label: string;
    children: ReactNode;
    revision: string | number;
    readingAnchor?: "always" | "when-away";
}): import("react/jsx-runtime").JSX.Element;
