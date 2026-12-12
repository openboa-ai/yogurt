import { type ReactNode } from "react";
export interface Decision {
    id: string;
    revision: string;
    title: string;
    consequence: string;
    confirmLabel: string;
    available: boolean;
    destructive?: boolean;
    reversibility?: "reversible" | "irreversible";
}
export interface DecisionRef {
    id: string;
    revision: string;
}
export declare function ConfirmDialog({ decision, open, onOpenChange, onConfirm, pending, autoClose, commitment, holdDurationMs, confirmAction, children, }: {
    decision: Decision;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: (original: DecisionRef) => unknown;
    pending?: boolean;
    autoClose?: boolean;
    commitment?: "click" | "hold";
    holdDurationMs?: number;
    confirmAction?: ReactNode;
    children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export interface ReceiptFact {
    id: string;
    label: string;
    value: ReactNode;
}
export interface ReceiptRecord {
    id: string;
    state: "pending" | "confirmed" | "failed" | "unknown";
    description: ReactNode;
    source?: string;
    asOf?: string;
    revision?: string;
    facts?: readonly ReceiptFact[];
    unavailable?: string;
}
export declare function Receipt({ record, onLookup, pending, }: {
    record: ReceiptRecord;
    onLookup?: (originalId: string) => void;
    pending?: boolean;
}): import("react/jsx-runtime").JSX.Element;
