export type KineticGlyphVariant = "plus" | "minus" | "cross" | "asterisk" | "equals" | "dot" | "one" | "zero";
export type KineticGlyphTone = "neutral" | "brand" | "success" | "warning" | "danger";
export interface KineticGlyphProps {
    variant: KineticGlyphVariant;
    /** Optional 90deg datum lock or armed micro-pulse state. */
    active?: boolean;
    size?: number;
    tone?: KineticGlyphTone;
    /** Accessible label. Omit when decorative inside a labeled button or row. */
    label?: string;
    className?: string;
}
export declare function KineticGlyph({ variant, active, size, tone, label, className, }: KineticGlyphProps): import("react/jsx-runtime").JSX.Element;
