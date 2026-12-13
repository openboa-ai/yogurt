import { type ReactNode } from "react";
declare const eventKinds: {
    task: {
        label: string;
        icon: "check";
    };
    handoff: {
        label: string;
        icon: "arrow";
    };
    artifact: {
        label: string;
        icon: "copy";
    };
    review: {
        label: string;
        icon: "info";
    };
    voice: {
        label: string;
        icon: "info";
    };
    routine: {
        label: string;
        icon: "clock";
    };
};
declare const eventStates: {
    running: {
        label: string;
        tone: "neutral";
    };
    ready: {
        label: string;
        tone: "success";
    };
    waiting: {
        label: string;
        tone: "warning";
    };
    failed: {
        label: string;
        tone: "danger";
    };
    done: {
        label: string;
        tone: "neutral";
    };
};
export interface WorkEventRecord {
    id: string;
    kind: keyof typeof eventKinds;
    title: string;
    detail?: string;
    time?: string;
    dateTime?: string;
    /** A trace reference for a log entry without a timestamp. */
    reference?: string;
    state?: keyof typeof eventStates;
}
interface WorkEventProps {
    event: WorkEventRecord;
    variant?: "log";
    actor?: {
        readonly name: string;
        readonly avatar?: ReactNode;
    };
    onOpen?: (id: string) => void;
    inlineMeta?: ReactNode;
    actions?: ReactNode;
    hideStateBadge?: boolean;
}
/** Use log rows for attributed changes. Hosts supply identity, time and available actions. */
export declare function WorkEvent(props: WorkEventProps): import("react/jsx-runtime").JSX.Element;
declare const routineStates: {
    scheduled: {
        label: string;
        tone: "success";
    };
    paused: {
        label: string;
        tone: "neutral";
    };
    running: {
        label: string;
        tone: "neutral";
    };
    failed: {
        label: string;
        tone: "danger";
    };
};
export interface RoutineRecord {
    id: string;
    title: string;
    cadence: string;
    state: keyof typeof routineStates;
    nextRun?: string;
    lastRun?: string;
    canRun?: boolean;
}
export declare function RoutineRow({ routine, onInspect, onEdit, onRun, }: {
    routine: RoutineRecord;
    onInspect?: (id: string) => void;
    onEdit?: (id: string) => void;
    onRun?: (id: string) => void;
}): import("react/jsx-runtime").JSX.Element;
export {};
