type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export interface TocHeading {
    id: string;
    level: HeadingLevel;
    text: string;
}
export declare function extractMarkdownToc(content: string): TocHeading[];
export declare function MarkdownView({ content, compact, className, }: {
    content: string;
    compact?: boolean;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export {};
