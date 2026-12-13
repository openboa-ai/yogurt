import { type ReactNode } from "react";
/**
 * Legacy conversation message row kept for `@openboa/yogurt@2.0` compatibility.
 * @deprecated Prefer task-scoped `ExecutionTimeline`, `WorkEvent`, and `Receipt` patterns for agent work.
 */
export declare function Message({ speaker, children, avatar, time, dateTime, variant, actions, }: {
    speaker: string;
    children: ReactNode;
    avatar?: ReactNode;
    time?: string;
    dateTime?: string;
    variant?: "sent" | "received";
    actions?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/**
 * Jump-to-latest control paired with legacy `Transcript`.
 * @deprecated Prefer structured `ExecutionTimeline` and `ScrollArea` for run observation.
 */
export declare function ReadingAnchor({ onClick, children, }: {
    onClick: () => void;
    children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/**
 * Legacy scrolling conversation transcript kept for `@openboa/yogurt@2.0` compatibility.
 * @deprecated Prefer `ExecutionTimeline`, `QuantizedLedger`, and `ArtifactLibrary` for inspectable agent outputs.
 */
export declare function Transcript({ label, children, revision, readingAnchor, }: {
    label: string;
    children: ReactNode;
    revision: string | number;
    readingAnchor?: "always" | "when-away";
}): import("react/jsx-runtime").JSX.Element;
