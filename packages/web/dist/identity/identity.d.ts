import { type ReactNode } from "react";
import { type AgentColor, type AgentVariant } from "./agent-family-data.js";
import { agentPresenceLabels } from "./agent-motion-data.js";
import { agents, marks } from "./art-data.js";
export type Project = keyof typeof marks;
export type OpenBoaMarkFace = "organic" | "geometric";
export declare function OpenBoaMark({ face, label, size, }: {
    face?: OpenBoaMarkFace;
    label?: string;
    size?: number;
}): import("react/jsx-runtime").JSX.Element;
export declare function getAgentFamily(): {
    colors: {
        readonly "slate.300": "#79B3D6";
        readonly "slate.400": "#5C9BC2";
        readonly "blue.300": "#9DBAD4";
        readonly "blue.400": "#7FA6CC";
        readonly "indigo.300": "#A6B4F7";
        readonly "violet.200": "#D0C4DC";
        readonly "violet.300": "#B6A1CC";
        readonly "purple.400": "#B28CE0";
        readonly "magenta.300": "#D49CBD";
        readonly "rose.300": "#D79EB0";
        readonly "rose.400": "#BE94A7";
        readonly "red.400": "#D48088";
        readonly "terracotta.200": "#E6BDB3";
        readonly "terracotta.300": "#D58673";
        readonly "orange.400": "#E1A35F";
        readonly "earth.300": "#C5B59F";
        readonly "ochre.200": "#DFD1B5";
        readonly "ochre.300": "#DCBF88";
        readonly "yellow.300": "#E0CE89";
        readonly "lime.300": "#BED68F";
        readonly "sage.300": "#96B092";
        readonly "sage.400": "#8EA284";
        readonly "teal.200": "#B6D4D2";
        readonly "teal.300": "#82B8B3";
        readonly "green.400": "#70BE7F";
        readonly "cyan.300": "#7DCDDC";
    };
    shapes: {
        readonly kai: {
            readonly name: "Kai";
            readonly color: "sage.300";
            readonly center: readonly [51, 50];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 1, 1];
        };
        readonly sol: {
            readonly name: "Sol";
            readonly color: "terracotta.300";
            readonly center: readonly [50, 49];
            readonly motion: "sol";
            readonly fit: readonly [1, 1, 1, 1, 1];
        };
        readonly "wide-oval": {
            readonly name: "Wide oval";
            readonly color: "slate.400";
            readonly center: readonly [50, 53];
            readonly motion: "kai";
            readonly fit: readonly [0.72, 1, 0.9, 1, 1];
        };
        readonly "low-dome": {
            readonly name: "Low dome";
            readonly color: "violet.300";
            readonly center: readonly [50, 60];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 1, 0.9];
        };
        readonly "round-triangle": {
            readonly name: "Round triangle";
            readonly color: "ochre.300";
            readonly center: readonly [50, 59];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 0.83, 1];
        };
        readonly "tall-capsule": {
            readonly name: "Tall capsule";
            readonly color: "teal.300";
            readonly center: readonly [50, 52];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 0.66, 1];
        };
        readonly "round-diamond": {
            readonly name: "Round diamond";
            readonly color: "rose.300";
            readonly center: readonly [50, 54];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 0.86, 1];
        };
        readonly "wide-base": {
            readonly name: "Wide base";
            readonly color: "earth.300";
            readonly center: readonly [50, 56];
            readonly motion: "kai";
            readonly fit: readonly [0.91, 1, 1, 1, 1];
        };
        readonly "wide-crown": {
            readonly name: "Wide crown";
            readonly color: "sage.400";
            readonly center: readonly [50, 48];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 1, 0.87];
        };
        readonly "tilted-oval": {
            readonly name: "Tilted oval";
            readonly color: "terracotta.200";
            readonly center: readonly [50, 55];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 0.86, 1, 1];
        };
        readonly drop: {
            readonly name: "Drop";
            readonly color: "teal.200";
            readonly center: readonly [51, 61];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 0.8, 0.86];
        };
        readonly "round-star": {
            readonly name: "Round star";
            readonly color: "ochre.200";
            readonly center: readonly [50, 54];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 0.78, 0.9];
        };
        readonly bean: {
            readonly name: "Bean";
            readonly color: "rose.400";
            readonly center: readonly [47, 55];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 0.85, 1];
        };
        readonly "round-pentagon": {
            readonly name: "Round pentagon";
            readonly color: "slate.300";
            readonly center: readonly [50, 55];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 1, 0.92];
        };
        readonly "round-heart": {
            readonly name: "Round heart";
            readonly color: "violet.200";
            readonly center: readonly [50, 50];
            readonly motion: "kai";
            readonly fit: readonly [1, 1, 1, 0.9, 0.9];
        };
    };
    variants: Readonly<Record<AgentVariant, {
        shape: import("./agent-family-data.js").AgentShape;
        notch: import("./agent-family-data.js").AgentNotch;
        path: string;
    }>>;
};
export type { AgentColor, AgentVariant };
export declare function ProjectMark({ project, label, size, }: {
    project: Project;
    label?: string;
    size?: number;
}): import("react/jsx-runtime").JSX.Element;
export type GazeState = keyof typeof agentPresenceLabels;
export declare function Gaze({ state, animated, x, y, }: {
    state?: GazeState;
    animated?: boolean;
    x?: number;
    y?: number;
}): import("react/jsx-runtime").JSX.Element;
export declare function AgentAvatar({ agent, state, animated, size, label, color, }: {
    agent: keyof typeof agents | AgentVariant;
    state?: GazeState;
    animated?: boolean;
    size?: number;
    label?: string;
    color?: AgentColor;
}): import("react/jsx-runtime").JSX.Element;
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
