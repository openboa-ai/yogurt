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
    added: number;
    removed: number;
    lines: ParsedDiffLine[];
}
export declare function parseUnifiedDiff(diff: string): ParsedDiffFile[];
export declare function DiffViewer({ diff, mode: controlledMode, onModeChange, defaultMode, hideToolbar, emptyTitle, className, }: {
    diff: string;
    mode?: "unified" | "split";
    onModeChange?: (mode: "unified" | "split") => void;
    defaultMode?: "unified" | "split";
    hideToolbar?: boolean;
    emptyTitle?: string;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface TocHeading {
    id: string;
    level: 1 | 2 | 3 | 4 | 5 | 6;
    text: string;
}
export declare function extractMarkdownToc(content: string): TocHeading[];
export declare function MarkdownView({ content, compact, className, }: {
    content: string;
    compact?: boolean;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
