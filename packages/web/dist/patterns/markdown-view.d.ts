type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export interface TocHeading {
    id: string;
    level: HeadingLevel;
    text: string;
}
/**
 * Extract Markdown headings for navigation. Applies the same 250,000-character /
 * 5,000-line preview ceiling as `MarkdownView`, so headings beyond that prefix are omitted.
 */
export declare function extractMarkdownToc(content: string): TocHeading[];
/**
 * Render structured Markdown safely. Inputs exceeding 250,000 characters or 5,000 lines
 * render a bounded prefix with an `HonestRealityTray` partial-preview notice; the host
 * must provide access to the full source document when truncation occurs.
 */
export declare function MarkdownView({ content, compact, className, }: {
    content: string;
    compact?: boolean;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export {};
