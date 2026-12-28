import type { ReactNode } from "react";
import { SpringInputExample } from "./examples/spring-field";
import {
  BottomBarExample,
  CommandExample,
  FeedbackExample,
  RangeExample,
  SegmentsExample,
  SidebarExample,
  SwitchesExample,
  TabsExample,
} from "./motion-controls";

const previews = new Map<string, ReactNode>([
  ["otp", <FeedbackExample kind="otp" />],
  ["tab-pill", <TabsExample />],
  ["smooth-tabs", <TabsExample smooth />],
  ["bottom-bar", <BottomBarExample />],
  ["segmented-control", <SegmentsExample />],
  ["toggle-switch", <SwitchesExample />],
  ["sidebar-collapse", <SidebarExample />],
  ["dynamic-menu", <CommandExample kind="menu" />],
  ["spring-input", <SpringInputExample />],
  ["range-slider", <RangeExample />],
]);

export function motionPreview(id: string) {
  return previews.get(id);
}

export function MotionComponentPreview({ id }: { id: string }) {
  const body = motionPreview(id);
  return body ? <div className="motion-pattern-sample">{body}</div> : null;
}
