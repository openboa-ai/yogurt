import { type ReactNode } from "react";
export { MentionPicker } from "./motion-inputs.js";
export interface DraftAttachment {
    id: string;
    name: string;
    detail?: string;
    progress?: number;
}
export interface ComposerTool {
    id: string;
    label: string;
    disabled?: boolean;
}
export type ComposerRunState = "idle" | "running" | "paused" | "waiting";
export interface ComposerContextChip {
    id: string;
    label: string;
    tone?: "neutral" | "brand" | "accent" | "warning";
    tokens?: number;
    stale?: boolean;
    onRemove?: () => void;
    onInspect?: () => void;
}
/**
 * Legacy prompt/chat composer kept for `@openboa/yogurt@2.0` compatibility.
 * @deprecated Prefer task-scoped `WorkDirection`, `CommandBar`, and `ApprovalFolio` for agent steering.
 */
export declare function Composer({ value, onValueChange, onSend, attachments, onRemoveAttachment, onAddAttachment, tools, onTool, pending, onStop, runState, onSteer, onPause, onResume, onFork, onTakeover, label, placeholder, toolLabel, sendTone, error, companion, header, contextChips, shortcutHint, mentionPeople, }: {
    value: string;
    onValueChange: (value: string) => void;
    onSend: (message: {
        text: string;
        attachmentIds: string[];
    }) => void;
    attachments?: readonly DraftAttachment[];
    onRemoveAttachment?: (id: string) => void;
    onAddAttachment?: () => void;
    tools?: readonly ComposerTool[];
    onTool?: (id: string) => void;
    pending?: boolean;
    onStop?: () => void;
    runState?: ComposerRunState;
    onSteer?: (guidance: string) => void;
    onPause?: () => void;
    onResume?: () => void;
    onFork?: () => void;
    onTakeover?: () => void;
    label?: string;
    placeholder?: string;
    toolLabel?: string;
    sendTone?: "brand" | "neutral";
    error?: string;
    companion?: ReactNode;
    header?: ReactNode;
    contextChips?: readonly ComposerContextChip[];
    shortcutHint?: string;
    mentionPeople?: readonly {
        id: string;
        label: string;
    }[];
}): import("react/jsx-runtime").JSX.Element;
export type VoiceState = "idle" | "recording" | "review" | "unavailable";
export declare function VoiceControl({ state, duration, preview, onStart, onStop, onSend, onDiscard, }: {
    state: VoiceState;
    duration?: string;
    preview?: ReactNode;
    onStart?: () => void;
    onStop?: () => void;
    onSend?: () => void;
    onDiscard?: () => void;
}): import("react/jsx-runtime").JSX.Element;
