import { type AgentColor, type AgentVariant, type GazeState } from "../identity/identity.js";
export declare function AgentNodeMark({ agent, color, state, size, animated, isBoard, label, }: {
    agent?: AgentVariant;
    color?: AgentColor;
    state?: GazeState;
    size?: number;
    animated?: boolean;
    isBoard?: boolean;
    label?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function StackedLinks<Edge extends {
    id: string;
    from: string;
    to: string;
    kind: string;
}>({ ids, edges, edgeClass, focused, highlight, }: {
    ids: readonly string[];
    edges: readonly Edge[];
    edgeClass: string;
    focused: boolean;
    highlight: (edge: Edge) => boolean;
}): import("react/jsx-runtime").JSX.Element | null;
