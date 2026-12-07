"use client";

export {
  AgentAvatar,
  getAgentFamily,
  Message,
  Transcript,
  type AgentColor,
  type AgentVariant,
  type GazeState,
} from "./identity/identity.js";
export {
  AgentGlyph,
  AgentRelay,
  AgentMesh,
  TrajectoryGraph,
  CommandBar,
  type AgentSignalTone,
  type AgentGlyphProps,
  type AgentRelayStep,
  type AgentRelayProps,
  type AgentMeshEdgeKind,
  type AgentMeshNode,
  type AgentMeshEdge,
  type AgentMeshProps,
  type TrajectoryEdgeKind,
  type TrajectoryNode,
  type TrajectoryEdge,
  type TrajectoryGraphProps,
  type CommandBarMode,
  type CommandBarProps,
} from "./patterns/agent-orchestration.js";
export { AgentRow, RuntimePanel, type AgentPresence, type AgentSummary, type RuntimeState } from "./patterns/agent-workspace.js";
export { ResourceRow, ThreadRow } from "./patterns/project-workspace.js";
export { WorkEvent, RoutineRow } from "./patterns/operations.js";
export {
  Composer,
  VoiceControl,
  type DraftAttachment,
  type ComposerTool,
  type ComposerContextChip,
  type VoiceState,
} from "./patterns/composer.js";
export { Receipt, type ReceiptRecord } from "./patterns/decisions.js";
export { Trace, type TraceEvent } from "./patterns/editorial.js";
export { MentionPicker } from "./patterns/motion-inputs.js";
export { ActivityIsland, type ActivityIslandProps } from "./patterns/motion-status.js";
export { StreamingReply, ThinkingIndicator } from "./patterns/motion-conversation.js";
export { HoldButton, type HoldButtonProps } from "./patterns/motion-confirm.js";
export { TaskList, type TaskListItem } from "./patterns/motion-task-list.js";
export {
  DiffViewer,
  MarkdownView,
  parseUnifiedDiff,
  extractMarkdownToc,
  type DiffLineKind,
  type ParsedDiffLine,
  type ParsedDiffFile,
  type TocHeading,
} from "./patterns/workbench.js";
