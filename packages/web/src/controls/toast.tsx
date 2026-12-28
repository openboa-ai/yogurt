"use client";
import {
  createToaster,
  Toast as SDKToast,
  ToastAction as SDKToastAction,
  ToastClose as SDKToastClose,
  ToastDescription as SDKToastDescription,
  ToastRegion as SDKToastRegion,
  ToastTitle as SDKToastTitle,
  toast,
} from "@ui-sdk/react/toast";
import type { ReactNode } from "react";
import { cx, Icon } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import { IconButton } from "./actions.js";

export { createToaster, toast };

export function Toast({
  message,
  onDismiss,
  tone = "neutral",
}: {
  message: string;
  onDismiss: () => void;
  tone?: "neutral" | "success" | "warning" | "danger";
}) {
  return (
    <div className="yg-toast" data-tone={tone !== "neutral" ? tone : undefined}>
      <span className="yg-toast-body" role="status">
        {message}
      </span>
      <IconButton label="Dismiss notification" icon="close" onClick={onDismiss} />
    </div>
  );
}

export function ToastViewport({
  toaster,
  label = "Notifications",
  className,
}: {
  toaster?: ReturnType<typeof createToaster<ReactNode>>;
  label?: string;
  className?: string;
}) {
  return (
    <SDKToastRegion
      toaster={toaster}
      aria-label={label}
      className={cx("yg-toast-viewport", className)}
    >
      {() => (
        <SDKToast className="yg-toast yg-sdk-toast">
          <InkArrival active className="yg-toast-body">
            <SDKToastTitle className="yg-toast-title" />
            <SDKToastDescription className="yg-toast-desc" />
          </InkArrival>
          <SDKToastAction className="yg-button" data-emphasis="soft" />
          <SDKToastClose
            className="yg-button yg-icon-button"
            data-emphasis="quiet"
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </SDKToastClose>
        </SDKToast>
      )}
    </SDKToastRegion>
  );
}
