export interface HoldButtonProps {
    label: string;
    holdingLabel?: string;
    pendingLabel?: string;
    doneLabel?: string;
    tone?: "neutral" | "brand" | "danger";
    /** "linear" = solid scaleX fill; "bayer" = 4px Ordered Bayer 4x4 canvas dither + dual-clip AA+ contrast + * -> = morph. */
    variant?: "linear" | "bayer";
    fullWidth?: boolean;
    durationMs?: number;
    disabled?: boolean;
    onConfirm: () => Promise<void> | void;
    className?: string;
}
export declare function HoldButton({ label, holdingLabel, pendingLabel, doneLabel, tone, variant, fullWidth, durationMs, disabled, onConfirm, className, }: HoldButtonProps): import("react/jsx-runtime").JSX.Element;
