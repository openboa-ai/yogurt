import { type ComponentPropsWithoutRef, type ReactNode } from "react";
/** Native details also fire toggle when mounted open. Only reveal a closed body. */
export declare function DetailInk({ summary, children, bodyClassName, reveal, onToggle, onFocusCapture, ...details }: ComponentPropsWithoutRef<"details"> & {
    summary: ReactNode;
    bodyClassName?: string;
    reveal?: boolean;
}): import("react/jsx-runtime").JSX.Element;
