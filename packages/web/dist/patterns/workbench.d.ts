import { type DiffRiskTier } from "../foundation/risk-tier.js";
export type DiffLineKind = "ctx" | "add" | "del" | "hunk";
export interface ParsedDiffLine {
    kind: DiffLineKind;
    oldNum: number | null;
    newNum: number | null;
    text: string;
}
export interface ParsedDiffFile {
    id: string;
    oldPath: string;
    newPath: string;
    displayPath: string;
    status: "modified" | "added" | "deleted" | "renamed";
    binary?: boolean;
    truncated?: boolean;
    added: number;
    removed: number;
    lines: ParsedDiffLine[];
}
export declare function parseUnifiedDiff(diff: string): ParsedDiffFile[];
type DiffViewMode = "unified" | "split";
export type DiffHunkDecision = "accepted" | "rejected";
export type { DiffRiskTier };
export declare function DiffViewer({ diff, mode: controlledMode, onModeChange, defaultMode, hideToolbar, emptyTitle, riskTier, provenance, hunkDecisions, onHunkDecision, onHunkComment, className, }: {
    diff: string;
    mode?: DiffViewMode;
    onModeChange?: (mode: DiffViewMode) => void;
    defaultMode?: DiffViewMode;
    hideToolbar?: boolean;
    emptyTitle?: string;
    riskTier?: DiffRiskTier;
    provenance?: {
        source: string;
        asOf?: string;
        revision?: string;
    };
    hunkDecisions?: Readonly<Record<string, DiffHunkDecision>>;
    onHunkDecision?: (hunkId: string, decision: DiffHunkDecision) => void;
    onHunkComment?: (hunkId: string) => void;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
