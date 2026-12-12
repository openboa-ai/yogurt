import type { ComponentType } from "react";
import { AgentNativeExample } from "./agent-native-examples";
import { AgentProfileExample } from "./agent-profile-example";
import { AgentWorkspaceExample } from "./agent-workspace-examples";
import { OperationsExample } from "./operations-examples";
import { ProjectWorkspaceExample } from "./project-workspace-examples";
import { RunInspectorExample } from "./run-inspector-example";
import { SidebarExample } from "./sidebar-example";
import { WorkspaceExample } from "./workspace-examples";

export const scopedExamples: Readonly<Partial<Record<string, ComponentType<{ id: string }>>>> = {
  "agent-row": AgentWorkspaceExample,
  "runtime-panel": AgentWorkspaceExample,
  "agent-workspace": AgentWorkspaceExample,
  "resource-row": ProjectWorkspaceExample,
  "thread-row": ProjectWorkspaceExample,
  "project-workspace": ProjectWorkspaceExample,
  "work-event": OperationsExample,
  "routine-row": OperationsExample,
  "operations-library": OperationsExample,
  "attention-inbox": OperationsExample,
  composer: WorkspaceExample,
  "voice-control": WorkspaceExample,
  "artifact-library": WorkspaceExample,
  "project-access": WorkspaceExample,
  "agent-profile": AgentProfileExample,
  "run-inspector": RunInspectorExample,
  "sidebar-layout": SidebarExample,
  "agent-sidebar": SidebarExample,
  "project-sidebar": SidebarExample,
  "fleet-strip": AgentNativeExample,
  "execution-timeline": AgentNativeExample,
  "provenance-badge": AgentNativeExample,
  "context-scope-bar": AgentNativeExample,
  "budget-guardband": AgentNativeExample,
  "approval-folio": AgentNativeExample,
};
