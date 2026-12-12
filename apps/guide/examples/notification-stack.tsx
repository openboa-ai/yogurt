import { Button, createToaster, ToastViewport } from "@openboa/yogurt";
import { useRef, useState } from "react";

export function NotificationStackExample() {
  const [toaster] = useState(() => createToaster());
  const count = useRef(0);
  function add() {
    const id = ++count.current;
    toaster(`Update ${id} received.`);
  }
  return (
    <div className="motion-sample-stack motion-notice-example">
      <div className="motion-notice-actions">
        <Button size="compact" emphasis="soft" onClick={add}>
          Add notification
        </Button>
      </div>
      <ToastViewport label="Recent notifications" toaster={toaster} />
    </div>
  );
}
