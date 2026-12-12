import { type ReactNode } from "react";
import type { agentPresenceLabels } from "./agent-motion-data.js";
import { marks } from "./art-data.js";
import { type LivingCultureForm, type LivingCulturePigment } from "./living-culture.js";
export type Project = keyof typeof marks;
export type OpenBoaMarkFace = "organic" | "geometric";
export type AgentColor = LivingCulturePigment;
export type AgentVariant = LivingCultureForm | `${LivingCultureForm}-${LivingCulturePigment}` | string;
export { LIVING_CULTURE_FORMS, LIVING_CULTURE_PIGMENTS, LivingCultureAvatar, type LivingCultureAvatarProps, type LivingCultureForm, type LivingCulturePigment, type LivingCultureState, type ResolvedLivingCulture, resolveLivingCulture, } from "./living-culture.js";
export declare function OpenBoaMark({ face, label, size, }: {
    face?: OpenBoaMarkFace;
    label?: string;
    size?: number;
}): import("react/jsx-runtime").JSX.Element;
export declare function getAgentFamily(): {
    forms: readonly LivingCultureForm[];
    pigments: readonly LivingCulturePigment[];
    combinations: {
        id: "drop-coral" | "drop-teal" | "drop-violet" | "drop-sage" | "drop-ochre" | "drop-rose" | "arch-coral" | "arch-teal" | "arch-violet" | "arch-sage" | "arch-ochre" | "arch-rose" | "pear-coral" | "pear-teal" | "pear-violet" | "pear-sage" | "pear-ochre" | "pear-rose" | "dome-coral" | "dome-teal" | "dome-violet" | "dome-sage" | "dome-ochre" | "dome-rose" | "mound-coral" | "mound-teal" | "mound-violet" | "mound-sage" | "mound-ochre" | "mound-rose" | "puff-coral" | "puff-teal" | "puff-violet" | "puff-sage" | "puff-ochre" | "puff-rose";
        form: LivingCultureForm;
        pigment: LivingCulturePigment;
    }[];
};
export declare function ProjectMark({ project, label, size, }: {
    project: Project;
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
    animated?: boolean;
    size?: number;
    trackCursor?: boolean;
    externalGaze?: number | null;
    label?: string;
    className?: string;
}
export declare function AgentAvatar({ agent, seed, form, pigment, color, state, animated, size, trackCursor, externalGaze, label, className, }: AgentAvatarProps): import("react/jsx-runtime").JSX.Element;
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
