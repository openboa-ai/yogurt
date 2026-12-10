import type { ReactNode } from "react";
import { type Tone } from "../foundation/foundation.js";
export interface ActivityIslandProps {
    label: string;
    summary: string;
    children: ReactNode;
    compact?: boolean;
    tone?: Exclude<Tone, "accent">;
    pulse?: boolean;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    side?: "top" | "bottom";
    align?: "start" | "center" | "end";
    className?: string;
}
export declare function ActivityIsland({ label, summary, children, compact, tone, pulse, open, defaultOpen, onOpenChange, side, align, className, }: ActivityIslandProps): import("react/jsx-runtime").JSX.Element;
