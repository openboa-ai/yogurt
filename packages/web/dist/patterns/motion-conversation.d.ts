import { type ReactNode } from "react";
export type StreamingReplyStatus = "streaming" | "complete" | "partial" | "interrupted";
export interface StreamingReplyProps {
    value: string;
    active?: boolean;
    /** "plain" = compact animated token box; "markdown" = full-width structured Markdown + steps host. */
    format?: "plain" | "markdown";
    fullWidth?: boolean;
    steps?: ReactNode;
    status?: StreamingReplyStatus;
    provenance?: {
        source: string;
        asOf?: string;
    };
    onResume?: () => void;
    className?: string;
}
/**
 * Legacy streaming reply block kept for `@openboa/yogurt@2.0` compatibility.
 * @deprecated Prefer `ExecutionTimeline`, `MarkdownView`, and `Receipt` for observable agent output.
 */
export declare function StreamingReply({ value, active, format, fullWidth, steps, status, provenance, onResume, className, }: StreamingReplyProps): import("react/jsx-runtime").JSX.Element;
