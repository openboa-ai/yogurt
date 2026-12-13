interface Point {
    x: number;
    y: number;
    row: number;
}
interface Link {
    id: string;
    from: string;
    to: string;
    active?: boolean;
}
declare function field(width: number, ids: readonly string[], minimum: number): {
    points: Map<string, Point>;
    width: number;
    height: number;
    size: number;
};
export declare function usePulseField(ids: readonly string[]): {
    points: Map<string, Point>;
    width: number;
    height: number;
    size: number;
    ref: import("react").RefObject<HTMLDivElement | null>;
};
export declare function PulseLinks({ layout, edges, focusId, }: {
    layout: ReturnType<typeof field>;
    edges: readonly Link[];
    focusId: string | null;
}): import("react/jsx-runtime").JSX.Element;
export {};
