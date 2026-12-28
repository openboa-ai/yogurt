import { lazy } from "react";
import { ActionExample } from "./action-examples";
import { FoundationExample } from "./foundation-examples";
import { InputControlExample } from "./input-examples";
import { NavigationOverlayExample } from "./navigation-examples";

const AgentConversationExample = lazy(() =>
  import("./conversation-examples").then((m) => ({ default: m.AgentConversationExample })),
);
const DataDecisionExample = lazy(() =>
  import("./data-examples").then((m) => ({ default: m.DataDecisionExample })),
);
const ListExample = lazy(() => import("./data-examples").then((m) => ({ default: m.ListExample })));
const ExtendedExample = lazy(() =>
  import("./extended-examples").then((m) => ({ default: m.ExtendedExample })),
);
const FeedbackExample = lazy(() =>
  import("./feedback-examples").then((m) => ({ default: m.FeedbackExample })),
);

const foundationIds = new Set([
  "yogurt",
  "surface",
  "text",
  "heading",
  "icon",
  "stack",
  "inline",
  "grid",
  "divider",
  "scroll-area",
]);

const actionIds = new Set(["button", "button-group", "icon-button"]);
const inputControlIds = new Set([
  "field",
  "label",
  "help-text",
  "field-error",
  "text-field",
  "textarea",
  "search-field",
  "filter-bar",
  "select",
  "checkbox",
  "radio-group",
  "switch",
]);

const navigationOverlayIds = new Set([
  "link",
  "breadcrumb",
  "tabs",
  "segmented-control",
  "pagination",
  "disclosure-row",
  "action-menu",
  "popover",
  "dialog",
  "sheet",
  "tooltip",
]);

const listIds = new Set(["list-row", "list", "selection-list", "empty-result", "skeleton"]);

const feedbackIds = new Set(["badge", "status", "notice", "progress", "toast"]);

const dataDecisionIds = new Set([
  "record-facts",
  "data-table",
  "table",
  "chart",
  "confirm-dialog",
  "receipt",
]);

const agentConversationIds = new Set([
  "project-mark",
  "agent-avatar",
  "agent-glyph",
  "agent-relay",
  "agent-mesh",
  "trajectory-graph",
  "command-bar",
  "message",
  "transcript",
]);

export function Example({ id, variation = false }: { id: string; variation?: boolean }) {
  if (foundationIds.has(id)) return <FoundationExample id={id} variation={variation} />;
  if (actionIds.has(id)) return <ActionExample id={id} variation={variation} />;
  if (inputControlIds.has(id)) return <InputControlExample id={id} variation={variation} />;
  if (navigationOverlayIds.has(id)) {
    return <NavigationOverlayExample id={id} variation={variation} />;
  }
  if (listIds.has(id)) return <ListExample id={id} variation={variation} />;
  if (feedbackIds.has(id)) return <FeedbackExample id={id} variation={variation} />;
  if (dataDecisionIds.has(id)) return <DataDecisionExample id={id} />;
  if (agentConversationIds.has(id)) {
    return <AgentConversationExample id={id} variation={variation} />;
  }
  return <ExtendedExample key={id} id={id} variation={variation} />;
}
