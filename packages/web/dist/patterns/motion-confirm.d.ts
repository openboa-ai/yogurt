export interface HoldButtonProps {
    label: string;
    holdingLabel?: string;
    pendingLabel?: string;
    tone?: "neutral" | "brand" | "danger";
    durationMs?: number;
    disabled?: boolean;
    onConfirm: () => Promise<void> | void;
    className?: string;
}
export declare function HoldButton({ label, holdingLabel, pendingLabel, tone, durationMs, disabled, onConfirm, className, }: HoldButtonProps): import("react/jsx-runtime").JSX.Element;
