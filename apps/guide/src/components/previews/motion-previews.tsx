import { CopyButton, Stack, Text } from "@openboa/yogurt";
import { ActivityIsland } from "@openboa/yogurt/agent-kit";
import type { ReactNode } from "react";
import type { AdditionalPreviewId } from "../../examples/specimens/action-states";
import { NotificationStackExample } from "../../examples/specimens/notification-stack";
import { SpringInputExample } from "../../examples/specimens/spring-field";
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
import {
  ConversationExample,
  FilesExample,
  MentionExample,
  MeterExample,
  StepExample,
  TaskListExample,
} from "./motion-workflows";

const previews: Record<AdditionalPreviewId, ReactNode> = {
  otp: <FeedbackExample kind="otp" />,
  "tab-pill": <TabsExample />,
  "smooth-tabs": <TabsExample smooth />,
  "bottom-bar": <BottomBarExample />,
  "segmented-control": <SegmentsExample />,
  "toggle-switch": <SwitchesExample />,
  "sidebar-collapse": <SidebarExample />,
  "dynamic-menu": <CommandExample kind="menu" />,
  "spring-input": <SpringInputExample />,
  "range-slider": <RangeExample />,

  "activity-island": (
    <ActivityIsland label="Activity" summary="2 updates">
      <Text>Draft ready · Review requested</Text>
    </ActivityIsland>
  ),
  "copy-button": (
    <Stack>
      <Text as="code">review-014</Text>
      <CopyButton value="review-014" />
    </Stack>
  ),
  "file-drop": <FilesExample />,
  "command-palette": <CommandExample kind="palette" />,
  "hold-button": <FeedbackExample kind="hold" />,
  "metric-card": <FeedbackExample kind="metric" />,
  "mention-picker": <MentionExample />,
  meter: <MeterExample />,
  "streaming-reply": <ConversationExample />,
  "task-list": <TaskListExample />,
  notifications: <NotificationStackExample />,
  "agent-steps": <StepExample agent />,
  "step-progress": <StepExample agent={false} />,
};
export function MotionComponentPreview({ id }: { id: AdditionalPreviewId }) {
  return previews[id];
}
