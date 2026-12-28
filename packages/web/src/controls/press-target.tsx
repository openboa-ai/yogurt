"use client";
import { Button as SDKButton } from "@ui-sdk/react/button";
import type { ComponentProps, MouseEvent } from "react";

function isButtonMouseEvent(
  event: MouseEvent<HTMLElement>,
): event is MouseEvent<HTMLButtonElement> {
  return (
    event.currentTarget instanceof HTMLButtonElement || event.currentTarget.tagName === "BUTTON"
  );
}

/** A button's behavior without its face. Composite items supply their own
 * semantics and layout, while disabled presses and native refs stay here. */
export function PressTarget({
  type = "button",
  onClick,
  "aria-disabled": ariaDisabled,
  ...props
}: ComponentProps<"button">) {
  return (
    <SDKButton
      {...props}
      type={type}
      aria-disabled={ariaDisabled ?? (props.disabled || undefined)}
      onClick={(event) => {
        if (ariaDisabled === true || ariaDisabled === "true") {
          event.preventDefault();
          return;
        }
        if (isButtonMouseEvent(event)) return onClick?.(event);
      }}
    />
  );
}
