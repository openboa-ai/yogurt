import * as Y from "@openboa/yogurt";
import type { ReactNode } from "react";
import { Connections } from "./connections";
import { Customers } from "./customers";
import type { AgentRecord, BriefDecision, ReviewState, studioFiles, View } from "./fixtures";
import { type briefActivity, type StudioRun, WorkOverview } from "./fleet-overview";
import { Help } from "./help";
import { Library } from "./library";
import { Schedule, type useSchedule } from "./schedule";
import { Settings } from "./settings";
import { Tasks } from "./tasks";
import { Usage } from "./usage";
import { type GateState, type SavedReleaseDraft, WorkDetail } from "./work";
import { Workflows } from "./workflows";

export interface StudioPanelContext {
  readonly view: View;
  readonly spotlight: string | null;
  readonly setSpotlight: (id: string | null) => void;
  readonly fleetRuns: readonly StudioRun[];
  readonly items: readonly AgentRecord[];
  readonly currentAgent: AgentRecord | undefined;
  readonly decisions: readonly BriefDecision[];
  readonly gateState: GateState;
  readonly review: ReviewState;
  readonly setReview: (state: ReviewState) => void;
  readonly files: typeof studioFiles;
  readonly setFiles: React.Dispatch<React.SetStateAction<typeof studioFiles>>;
  readonly fileTarget: { id: string } | undefined;
  readonly schedule: ReturnType<typeof useSchedule>;
  readonly activity: ReturnType<typeof briefActivity>;
  readonly releaseDraft: string | undefined;
  readonly setReleaseDraft: (value: string | undefined) => void;
  readonly savedReleaseNotes: SavedReleaseDraft | undefined;
  readonly setSavedReleaseNotes: React.Dispatch<
    React.SetStateAction<SavedReleaseDraft | undefined>
  >;
  readonly displayName: string;
  readonly setDisplayName: (name: string) => void;
  readonly onDecision: (state: BriefDecision["state"]) => void;
  readonly openWork: (id: string) => void;
  readonly openFile: (id: string) => void;
  readonly changeScheme: (next: "light" | "dark" | undefined) => void;
}

export function renderStudioPanel(viewId: View, ctx: StudioPanelContext): ReactNode {
  switch (viewId) {
    case "overview":
      return (
        <WorkOverview
          visible={ctx.view === "overview"}
          selection={{ value: ctx.spotlight, onChange: ctx.setSpotlight }}
          runs={ctx.fleetRuns}
          unassigned={ctx.items.filter((item) => !item.run)}
          decisions={ctx.decisions}
          files={ctx.files}
          activity={ctx.activity}
          onDecision={ctx.onDecision}
          openWork={ctx.openWork}
        />
      );
    case "work":
      return ctx.currentAgent ? (
        <WorkDetail
          item={ctx.currentAgent}
          decision={ctx.decisions[0]}
          onDecision={ctx.onDecision}
          review={ctx.review}
          setReview={ctx.setReview}
          files={ctx.files}
          onOpenFile={ctx.openFile}
          draft={ctx.releaseDraft}
          setDraft={ctx.setReleaseDraft}
          savedDraft={ctx.savedReleaseNotes}
          setSavedDraft={ctx.setSavedReleaseNotes}
        />
      ) : (
        <Y.EmptyResult title="Work unavailable">Find an agent in the overview.</Y.EmptyResult>
      );
    case "tasks":
      return (
        <Tasks
          agents={ctx.items}
          gateState={ctx.gateState}
          review={ctx.review}
          onOpenWork={ctx.openWork}
          contributors={
            ctx.view === "tasks" && (
              <Y.AgentMesh
                className="studio-task-contributors"
                label="Morning brief contributors"
                variant="pulse"
                nodes={ctx.activity.nodes(true)}
                edges={ctx.activity.transfers}
                onOpenNode={ctx.openWork}
              />
            )
          }
        />
      );
    case "workflows":
      return <Workflows />;
    case "schedule":
      return <Schedule agents={ctx.items} schedule={ctx.schedule} />;
    case "library":
      return (
        <Library
          agents={ctx.items}
          files={ctx.files}
          target={ctx.fileTarget}
          onRemove={(ids) =>
            ctx.setFiles((previous) => previous.filter((item) => !ids.includes(item.id)))
          }
        />
      );
    case "usage":
      return <Usage />;
    case "customers":
      return <Customers />;
    case "extensions":
      return <Connections />;
    case "providers":
      return <Connections providers />;
    case "settings":
      return (
        <Settings
          displayName={ctx.displayName}
          onDisplayNameChange={ctx.setDisplayName}
          onAppearance={ctx.changeScheme}
        />
      );
    case "help":
      return <Help />;
  }
}
