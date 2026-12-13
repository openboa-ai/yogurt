import { type ReactNode } from "react";
import { type ReceiptRecord } from "./decisions.js";
export type RiskTier = "tier-1" | "tier-2" | "tier-3";
export interface ApprovalFolioProps {
    id: string;
    revision: string;
    title: string;
    consequence: string;
    reversibility: "reversible" | "irreversible";
    riskTier?: RiskTier;
    source: string;
    asOf: string;
    confirmLabel?: string;
    rejectLabel?: string;
    stale?: boolean;
    pending?: boolean;
    receipt?: ReceiptRecord | null;
    onApprove: (ref: {
        id: string;
        revision: string;
    }) => Promise<void> | void;
    onReject?: (ref: {
        id: string;
        revision: string;
    }) => void;
    onLookupReceipt?: (receiptId: string) => void;
    children?: ReactNode;
    className?: string;
}
export declare function ApprovalFolio({ id, revision, title, consequence, reversibility, riskTier, source, asOf, confirmLabel, rejectLabel, stale, pending, receipt, onApprove, onReject, onLookupReceipt, children, className, }: ApprovalFolioProps): import("react/jsx-runtime").JSX.Element;
