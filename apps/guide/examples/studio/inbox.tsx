import * as Y from "@openboa/yogurt";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { type Conversation, type Entry, options, studioFiles } from "./fixtures";

export type GateState = "pending" | "held" | "approved";
const panels = [
  "Context",
  "Files",
  "Threads",
  "Agent settings",
  "Pinned messages",
  "Members",
  "Computer",
] as const;
type Panel = (typeof panels)[number];
const streamTabs = ["Stream", "Trace", "Diff"] as const;
type StreamTab = (typeof streamTabs)[number];

const kaiTraceEvents: Y.TraceEvent[] = [
  {
    id: "fetch-register",
    index: "01",
    title: "Fetch research register",
    latency: "120ms",
    state: "complete",
    detail: "Loaded 4 observations for Nov 24 morning brief from shared research register.",
  },
  {
    id: "reconcile-readings",
    index: "02",
    title: "Reconcile morning readings",
    latency: "210ms",
    state: "complete",
    detail: "REG-01, REG-02 and REG-03 align within 0.4% variance across primary sensors.",
  },
  {
    id: "verify-timestamp",
    index: "03",
    title: "Verify source timestamp · REG-04",
    latency: "84ms",
    state: "flagged",
    detail: "REG-04 is missing a verified collection timestamp. Gate held pending operator review.",
  },
];

const briefDiffSample = `--- a/Morning brief.md
+++ b/Morning brief.md
@@ -12,4 +12,4 @@
 REG-01  2026-11-24T07:50Z  verified
 REG-02  2026-11-24T07:58Z  verified
 REG-03  2026-11-24T08:04Z  verified
-REG-04  pending timestamp  needs-attention
+REG-04  2026-11-24T08:15Z  verified`;

const attachedSources = [
  {
    id: "REG-01",
    fileId: "brief",
    name: "Morning brief.md",
    state: "Verified",
    tone: "success" as const,
  },
  {
    id: "REG-02",
    fileId: "log",
    name: "Observation log.csv",
    state: "Verified",
    tone: "success" as const,
  },
  {
    id: "REG-03",
    fileId: "guide",
    name: "Release checklist.md",
    state: "Verified",
    tone: "success" as const,
  },
  {
    id: "REG-04",
    fileId: "script",
    name: "Field sensor reading",
    state: "Flagged",
    tone: "warning" as const,
  },
];

type StudioFile = (typeof studioFiles)[number];

interface RunMeta {
  id: string;
  latency: string;
  tokens: string;
  gate: string;
  badgeTone: Y.Tone;
  badgeLabel: string;
  chips: { id: string; label: string; tone?: "brand" }[];
}

const kaiGateMeta: Record<GateState, { gate: string; badgeTone: Y.Tone; badgeLabel: string }> = {
  approved: { gate: "Approved", badgeTone: "success", badgeLabel: "Approved" },
  held: { gate: "Held REG-04", badgeTone: "warning", badgeLabel: "Held" },
  pending: { gate: "Source review", badgeTone: "brand", badgeLabel: "Review gate" },
};

function computeRunMeta(current: Conversation, gateState: GateState): RunMeta {
  if (current.id === "kai") {
    return {
      id: "RUN-409",
      latency: "414ms",
      tokens: "14.2k / 32k",
      ...kaiGateMeta[gateState],
      chips: [{ id: "doc", label: "Morning brief.md", tone: "brand" }],
    };
  }
  if (current.id === "sol") {
    return {
      id: "RUN-408",
      latency: "268ms",
      tokens: "8.6k / 32k",
      gate: "Active check",
      badgeTone: "brand",
      badgeLabel: "Working",
      chips: [{ id: "doc", label: "Observation log.csv", tone: "brand" }],
    };
  }
  if (current.id === "noa") {
    return {
      id: "RUN-405",
      latency: "190ms",
      tokens: "5.4k / 32k",
      gate: "Ready",
      badgeTone: "success",
      badgeLabel: "Ready",
      chips: [{ id: "doc", label: "Release checklist.md", tone: "brand" }],
    };
  }
  return {
    id: `CH-${current.id.slice(0, 3).toUpperCase()}`,
    latency: "185ms",
    tokens: "4.1k / 32k",
    gate: "Channel",
    badgeTone: "neutral",
    badgeLabel: "Active",
    chips: [{ id: "channel", label: `# ${current.name}` }],
  };
}

function buildOpeningEntries(current: Conversation): Entry[] {
  const start: Entry = {
    id: `${current.id}-start`,
    author: current.kind === "agent" ? current.name : "Kai",
    text: current.summary,
  };
  if (current.id !== "kai") return [start];
  return [
    {
      id: "kai-request",
      author: "You",
      text: "What needs a second look before we share the morning brief?",
    },
    start,
  ];
}

function sourceStatus(
  src: (typeof attachedSources)[number],
  gateState: GateState,
): { tone: "success" | "warning"; state: string } {
  if (src.id !== "REG-04") return { tone: src.tone, state: src.state };
  if (gateState === "approved") return { tone: "success", state: "Verified" };
  if (gateState === "held") return { tone: src.tone, state: "Held" };
  return { tone: src.tone, state: src.state };
}

function KaiGateCard({
  gateState,
  setGateState,
  onInspectBrief,
}: {
  gateState: GateState;
  setGateState: React.Dispatch<React.SetStateAction<GateState>>;
  onInspectBrief: (source: HTMLElement) => void;
}) {
  const badgeLabel =
    gateState === "approved" ? "Verified" : gateState === "held" ? "Held" : "Needs decision";
  const helpText =
    gateState === "approved"
      ? "All four morning readings have verified timestamps and are ready to share."
      : gateState === "held"
        ? "REG-04 held pending source timestamp confirmation from Field notes."
        : "Approve to share the brief with REG-04 flagged, or hold REG-04 while Kai retries the sensor feed.";

  return (
    <div className="studio-gate-card" data-state={gateState}>
      <Y.Inline className="studio-split" align="center" gap={8}>
        <Y.Inline gap={8} align="center">
          <Y.Heading level={4}>Source verification gate</Y.Heading>
          <Y.Badge tone={gateState === "approved" ? "success" : "warning"}>{badgeLabel}</Y.Badge>
        </Y.Inline>
        <Y.Text variant="meta" className="studio-mono">
          {gateState === "approved" ? "4 / 4 verified" : "3 / 4 verified"}
        </Y.Text>
      </Y.Inline>
      <Y.Text variant="help">{helpText}</Y.Text>
      <Y.Inline justify="between" align="center" gap={8} className="studio-gate-actions">
        <Y.Button
          emphasis="quiet"
          size="compact"
          onClick={(event) => onInspectBrief(event.currentTarget)}
        >
          Inspect brief <Y.Icon name="arrow" />
        </Y.Button>
        <Y.Inline gap={8}>
          <Y.Button emphasis="soft" size="compact" onClick={() => setGateState("held")}>
            Hold REG-04
          </Y.Button>
          <Y.Button
            emphasis="filled"
            tone="brand"
            size="compact"
            onClick={() => setGateState("approved")}
          >
            {gateState === "approved" ? "Brief approved" : "Approve brief"}
          </Y.Button>
        </Y.Inline>
      </Y.Inline>
    </div>
  );
}

function KaiStartExtras({
  gateState,
  setGateState,
  onInspectBrief,
}: {
  gateState: GateState;
  setGateState: React.Dispatch<React.SetStateAction<GateState>>;
  onInspectBrief: (source: HTMLElement) => void;
}) {
  return (
    <>
      <Y.Trace label="Worked on Kai’s computer" events={kaiTraceEvents} />
      <section className="studio-inline-diff" aria-label="Morning brief diff summary">
        <div className="studio-inline-diff-head">
          <span>Morning brief.md</span>
          <span className="studio-mono">
            <span className="studio-diff-stat-add">+2</span>{" "}
            <span className="studio-diff-stat-del">-1</span>
          </span>
        </div>
        <div className="studio-inline-diff-line" data-kind="del">
          - REG-04 field reading: pending confirmation
        </div>
        <div className="studio-inline-diff-line" data-kind="add">
          + REG-04 field reading: flagged (missing source timestamp)
        </div>
        <div className="studio-inline-diff-line" data-kind="add">
          + Coverage: 3 of 4 sources verified before release
        </div>
      </section>
      <KaiGateCard
        gateState={gateState}
        setGateState={setGateState}
        onInspectBrief={onInspectBrief}
      />
    </>
  );
}

function ContextInspectorPane({
  current,
  runMeta,
  modelName,
  gateState,
  onOpenFile,
  onOpenPanel,
}: {
  current: Conversation;
  runMeta: RunMeta;
  modelName: string;
  gateState: GateState;
  onOpenFile: (target: StudioFile | undefined) => void;
  onOpenPanel: (next: Panel, source?: HTMLElement) => void;
}) {
  return (
    <div className="studio-computer-pane">
      <Y.Stack gap={16}>
        <div className="studio-telemetry-card">
          <dl className="studio-kv-list">
            <div>
              <dt>Run</dt>
              <dd className="studio-mono">{runMeta.id}</dd>
            </div>
            <div>
              <dt>Model</dt>
              <dd>{modelName}</dd>
            </div>
            <div>
              <dt>Context</dt>
              <dd className="studio-mono">{runMeta.tokens}</dd>
            </div>
            <div>
              <dt>Gate</dt>
              <dd>{runMeta.gate}</dd>
            </div>
          </dl>
        </div>
        <Y.Stack gap={8}>
          <Y.Text variant="meta" className="studio-inspector-kicker">
            Attached sources
          </Y.Text>
          <div className="studio-sources-list">
            <Y.List label="Attached sources">
              {attachedSources.map((src) => {
                const status = sourceStatus(src, gateState);
                const targetFile = studioFiles.find((item) => item.id === src.fileId);
                return (
                  <Y.ListRow
                    key={src.id}
                    title={src.name}
                    description={src.id}
                    trailing={<Y.Badge tone={status.tone}>{status.state}</Y.Badge>}
                    onActivate={() => {
                      if (targetFile) {
                        onOpenFile(targetFile);
                        onOpenPanel("Files");
                      }
                    }}
                  />
                );
              })}
            </Y.List>
          </div>
        </Y.Stack>
      </Y.Stack>
      <Y.Stack gap={8} align="stretch" className="studio-drawer-actions">
        <Y.Button emphasis="soft" onClick={(event) => onOpenPanel("Computer", event.currentTarget)}>
          Watch {current.name}’s screen
        </Y.Button>
        <Y.Button
          emphasis="soft"
          onClick={() => {
            onOpenFile(studioFiles[0]);
            onOpenPanel("Files");
          }}
        >
          Open workspace files
        </Y.Button>
      </Y.Stack>
    </div>
  );
}

function FilesInspectorPane({
  current,
  file,
  setFile,
  onOpenLibrary,
}: {
  current: Conversation;
  file: StudioFile | undefined;
  setFile: React.Dispatch<React.SetStateAction<StudioFile | undefined>>;
  onOpenLibrary: () => void;
}) {
  if (file) {
    return (
      <Y.Stack gap={12}>
        <Y.Inline>
          <Y.Button emphasis="quiet" size="compact" onClick={() => setFile(undefined)}>
            <Y.Icon name="back" /> All conversation files
          </Y.Button>
        </Y.Inline>
        <Y.Heading level={4}>{file.name}</Y.Heading>
        {file.kind === "Document" ? (
          <Y.Text>{file.detail}</Y.Text>
        ) : (
          <Y.CodeBlock
            language={file.kind === "Spreadsheet" ? "CSV" : "Sample code"}
            code={file.detail}
          />
        )}
        <Y.Button emphasis="soft" size="compact" onClick={onOpenLibrary}>
          Open full file library
        </Y.Button>
      </Y.Stack>
    );
  }
  return (
    <Y.List label="Conversation files">
      {studioFiles
        .filter((item) => item.owner === current.name || current.kind === "channel")
        .map((item) => (
          <Y.ListRow
            key={item.id}
            title={item.name}
            description={item.kind}
            onActivate={() => setFile(item)}
          />
        ))}
    </Y.List>
  );
}

function AgentSettingsPane({
  current,
  modelName,
  setItems,
  onModelChange,
}: {
  current: Conversation;
  modelName: string;
  setItems: React.Dispatch<React.SetStateAction<Conversation[]>>;
  onModelChange: (next: string) => void;
}) {
  return (
    <Y.Stack key={current.id} gap={10}>
      <Y.TextField
        label="Display name"
        size="compact"
        value={current.name}
        onChange={(event) =>
          setItems((previous) =>
            previous.map((item) =>
              item.id === current.id ? { ...item, name: event.target.value } : item,
            ),
          )
        }
      />
      <Y.TextField
        label="Role"
        size="compact"
        value={current.role}
        onChange={(event) =>
          setItems((previous) =>
            previous.map((item) =>
              item.id === current.id ? { ...item, role: event.target.value } : item,
            ),
          )
        }
      />
      <Y.Select
        label="Model"
        size="compact"
        value={modelName}
        options={options("Studio Standard", "Studio Fast")}
        onValueChange={onModelChange}
      />
      <Y.Select label="Backup model" size="compact" options={options("Ask first", "Studio Fast")} />
      <Y.Textarea label="Instructions" defaultValue="Ground conclusions in available evidence." />
      <Y.Switch label="Remember review preferences" />
    </Y.Stack>
  );
}

function InboxInspectorBody({
  panel,
  current,
  items,
  setItems,
  runMeta,
  modelName,
  onModelChange,
  gateState,
  file,
  setFile,
  threads,
  onStartThread,
  onSelectThread,
  opening,
  entries,
  pinnedIds,
  contextTitle,
  channelMembers,
  onToggleMember,
  onOpenPanel,
  onOpenLibrary,
}: {
  panel: Panel | null;
  current: Conversation;
  items: Conversation[];
  setItems: React.Dispatch<React.SetStateAction<Conversation[]>>;
  runMeta: RunMeta;
  modelName: string;
  onModelChange: (next: string) => void;
  gateState: GateState;
  file: StudioFile | undefined;
  setFile: React.Dispatch<React.SetStateAction<StudioFile | undefined>>;
  threads: readonly string[];
  onStartThread: () => void;
  onSelectThread: (name: string) => void;
  opening: readonly Entry[];
  entries: Record<string, Entry[]>;
  pinnedIds: readonly string[];
  contextTitle: string;
  channelMembers: readonly string[];
  onToggleMember: (memberId: string) => void;
  onOpenPanel: (next: Panel, source?: HTMLElement) => void;
  onOpenLibrary: () => void;
}) {
  const pinnedMessages = [
    ...opening,
    ...Object.entries(entries)
      .filter(([key]) => key.startsWith(`${current.id}/`))
      .flatMap(([, value]) => value),
  ].filter((item) => pinnedIds.includes(item.id));

  return (
    <div className="studio-inspector-body">
      {panel === "Context" && (
        <ContextInspectorPane
          current={current}
          runMeta={runMeta}
          modelName={modelName}
          gateState={gateState}
          onOpenFile={setFile}
          onOpenPanel={onOpenPanel}
        />
      )}
      {panel === "Files" && (
        <FilesInspectorPane
          current={current}
          file={file}
          setFile={setFile}
          onOpenLibrary={onOpenLibrary}
        />
      )}
      {panel === "Threads" && (
        <Y.Stack gap={10}>
          <Y.Button emphasis="soft" size="compact" onClick={onStartThread}>
            <Y.Icon name="plus" /> New thread
          </Y.Button>
          <Y.List label="Threads">
            <Y.ListRow title="Main conversation" onActivate={() => onSelectThread("")} />
            {threads.map((name) => (
              <Y.ListRow key={name} title={name} onActivate={() => onSelectThread(name)} />
            ))}
          </Y.List>
        </Y.Stack>
      )}
      {panel === "Pinned messages" && (
        <Y.Stack gap={8}>
          {pinnedMessages.map((item) => (
            <Y.Text key={item.id}>{item.text}</Y.Text>
          ))}
          {!pinnedIds.length && <Y.Text variant="help">No messages pinned.</Y.Text>}
        </Y.Stack>
      )}
      {panel === "Computer" && (
        <Y.Stack gap={12}>
          <Y.Inline>
            <Y.Button emphasis="quiet" size="compact" onClick={() => onOpenPanel("Context")}>
              <Y.Icon name="back" /> Back to {contextTitle}
            </Y.Button>
          </Y.Inline>
          <Y.RuntimePanel
            title={contextTitle}
            state="available"
            detail="Isolated workspace"
            preview={
              <Y.RecordFacts
                title="Morning brief"
                source="Research register"
                asOf="2026-11-24"
                timeLabel="Nov 24"
                facts={[
                  {
                    id: "coverage",
                    label: "Reviewed",
                    value: gateState === "approved" ? "4 of 4 readings" : "3 of 4 readings",
                  },
                  {
                    id: "next",
                    label: "Next step",
                    value: gateState === "approved" ? "Ready for handoff" : "Confirm timestamp",
                  },
                ]}
              />
            }
          />
        </Y.Stack>
      )}
      {panel === "Members" && (
        <Y.List label="Channel members">
          {items
            .filter((item) => item.kind === "agent")
            .map((item) => (
              <Y.ListRow
                key={item.id}
                title={item.name}
                trailing={
                  <Y.Button emphasis="quiet" size="compact" onClick={() => onToggleMember(item.id)}>
                    {channelMembers.includes(item.id) ? "Remove" : "Invite"}
                  </Y.Button>
                }
              />
            ))}
        </Y.List>
      )}
      {panel === "Agent settings" && (
        <AgentSettingsPane
          current={current}
          modelName={modelName}
          setItems={setItems}
          onModelChange={onModelChange}
        />
      )}
    </div>
  );
}

function InboxMessageItem({
  message,
  runMeta,
  reacted,
  isPinned,
  gateState,
  setGateState,
  onToggleReaction,
  onReply,
  onTogglePin,
  onInspectBrief,
}: {
  message: Entry;
  runMeta: RunMeta;
  reacted: boolean;
  isPinned: boolean;
  gateState: GateState;
  setGateState: React.Dispatch<React.SetStateAction<GateState>>;
  onToggleReaction: () => void;
  onReply: () => void;
  onTogglePin: () => void;
  onInspectBrief: (source: HTMLElement) => void;
}) {
  return (
    <Y.Message
      speaker={message.author}
      time={message.id === "kai-start" ? `${runMeta.id} · ${runMeta.latency}` : undefined}
      variant={message.author === "You" ? "sent" : "received"}
      actions={
        <Y.Inline gap={2}>
          <Y.IconButton
            size="compact"
            icon="check"
            label="Acknowledge message"
            aria-pressed={reacted}
            onClick={onToggleReaction}
          />
          <Y.IconButton size="compact" icon="back" label="Reply to message" onClick={onReply} />
          <Y.IconButton
            size="compact"
            icon="bookmark"
            label="Pin message"
            aria-pressed={isPinned}
            onClick={onTogglePin}
          />
        </Y.Inline>
      }
    >
      <Y.Stack gap={12}>
        <Y.Text className="studio-msg-copy">{message.text}</Y.Text>
        {message.id === "kai-start" && (
          <KaiStartExtras
            gateState={gateState}
            setGateState={setGateState}
            onInspectBrief={onInspectBrief}
          />
        )}
      </Y.Stack>
    </Y.Message>
  );
}

function InboxToolbar({
  current,
  thread,
  runMeta,
  streamTab,
  setStreamTab,
  contextTitle,
  gazeFor,
  onSelectDetail,
}: {
  current: Conversation;
  thread: string;
  runMeta: RunMeta;
  streamTab: StreamTab;
  setStreamTab: (next: StreamTab) => void;
  contextTitle: string;
  gazeFor: (id: string) => Y.GazeState;
  onSelectDetail: (id: string) => void;
}) {
  const settingsPanel = current.kind === "agent" ? "Agent settings" : "Members";
  return (
    <Y.Inline className="studio-conversation-head" align="center" gap={12}>
      <Y.Inline className="studio-conversation-identity" align="center" gap={8}>
        {current.kind === "agent" && (
          <Y.AgentAvatar
            agent={current.art}
            color={current.color}
            size={24}
            state={gazeFor(current.id)}
            label=""
          />
        )}
        <Y.Inline gap={6} align="center" wrap={false} className="studio-breadcrumb-line">
          <Y.Heading level={2}>{thread || current.name}</Y.Heading>
          <span className="studio-crumb-sep" aria-hidden="true">
            /
          </span>
          <span className="studio-topic-crumb">{current.topic}</span>
          <Y.Badge tone={runMeta.badgeTone}>{runMeta.badgeLabel}</Y.Badge>
        </Y.Inline>
      </Y.Inline>
      <Y.Inline className="studio-conversation-actions" align="center" gap={6}>
        <span className="studio-stream-switcher">
          <Y.SegmentedControl
            label="Stream view"
            value={streamTab}
            onValueChange={(next) => {
              const matched = streamTabs.find((tab) => tab === next);
              if (matched) setStreamTab(matched);
            }}
            options={options("Stream", "Trace", "Diff")}
          />
        </span>
        <Y.ActionMenu
          label="Conversation details"
          triggerText="Details"
          triggerSize="compact"
          align="end"
          items={[
            { id: "Context", label: contextTitle },
            { id: "Files", label: "Files" },
            { id: "Threads", label: "Threads" },
            { id: "new-thread", label: "New thread" },
            { id: "Computer", label: "Screen preview" },
            { id: settingsPanel, label: settingsPanel },
            { id: "Pinned messages", label: "Pinned messages" },
          ]}
          onSelect={onSelectDetail}
        />
      </Y.Inline>
    </Y.Inline>
  );
}

function InboxStreamPane({
  streamTab,
  current,
  threadKey,
  messages,
  runMeta,
  reactions,
  pinnedIds,
  gateState,
  isBusy,
  setGateState,
  onToggleReaction,
  onReply,
  onTogglePin,
  onInspectBrief,
}: {
  streamTab: StreamTab;
  current: Conversation;
  threadKey: string;
  messages: readonly Entry[];
  runMeta: RunMeta;
  reactions: Record<string, boolean>;
  pinnedIds: readonly string[];
  gateState: GateState;
  isBusy: boolean;
  setGateState: React.Dispatch<React.SetStateAction<GateState>>;
  onToggleReaction: (messageId: string) => void;
  onReply: (author: string) => void;
  onTogglePin: (messageId: string) => void;
  onInspectBrief: (source: HTMLElement) => void;
}) {
  if (streamTab === "Trace") {
    return (
      <Y.ScrollArea label="Execution trace view" className="studio-alt-view">
        <Y.Stack gap={12}>
          <Y.Trace label="Worked on Kai’s computer" events={kaiTraceEvents} />
          <Y.RecordFacts
            title="Run telemetry"
            source="Sourdough runtime"
            asOf="2026-11-24"
            timeLabel="08:15Z"
            facts={[
              { id: "dur", label: "Total duration", value: "414 ms" },
              { id: "tok", label: "Token usage", value: "14,210" },
              {
                id: "gate",
                label: "Active gate",
                value: gateState === "approved" ? "Cleared" : "REG-04 timestamp",
              },
            ]}
          />
        </Y.Stack>
      </Y.ScrollArea>
    );
  }
  if (streamTab === "Diff") {
    return (
      <Y.ScrollArea label="Brief diff view" className="studio-alt-view">
        <Y.Stack gap={12}>
          <Y.CodeBlock language="diff · Morning brief.md" code={briefDiffSample} />
        </Y.Stack>
      </Y.ScrollArea>
    );
  }
  return (
    <Y.Transcript
      label={`${current.name} transcript`}
      revision={messages.length}
      readingAnchor="when-away"
      key={threadKey}
    >
      {!messages.length && <Y.Text variant="help">Start this thread with a note.</Y.Text>}
      {messages.map((message) => (
        <InboxMessageItem
          key={message.id}
          message={message}
          runMeta={runMeta}
          reacted={!!reactions[message.id]}
          isPinned={pinnedIds.includes(message.id)}
          gateState={gateState}
          setGateState={setGateState}
          onToggleReaction={() => onToggleReaction(message.id)}
          onReply={() => onReply(message.author)}
          onTogglePin={() => onTogglePin(message.id)}
          onInspectBrief={onInspectBrief}
        />
      ))}
      {isBusy && (
        <Y.Text variant="help" role="status">
          {current.name} is preparing a sample reply.
        </Y.Text>
      )}
    </Y.Transcript>
  );
}

function InboxInspectorTrack({
  panel,
  inspectorInline,
  active,
  panelTitle,
  onClose,
  children,
}: {
  panel: Panel | null;
  inspectorInline: boolean;
  active: boolean;
  panelTitle: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!panel) return <div className="studio-inspector-track" />;
  if (inspectorInline) {
    return (
      <div className="studio-inspector-track">
        <aside className="studio-inspector" aria-label="Conversation inspector">
          <Y.Inline className="studio-inspector-heading" align="center" gap={8}>
            <Y.Heading level={3}>{panelTitle}</Y.Heading>
            <Y.Inline gap={6} align="center">
              {panel === "Context" && <Y.Badge tone="success">Live</Y.Badge>}
              <Y.IconButton
                size="compact"
                icon="close"
                label="Close conversation details"
                onClick={onClose}
              />
            </Y.Inline>
          </Y.Inline>
          {children}
        </aside>
      </div>
    );
  }
  return (
    <div className="studio-inspector-track">
      {active && (
        <Y.Sheet
          title={panelTitle}
          open
          onOpenChange={(open) => {
            if (!open) onClose();
          }}
        >
          {children}
        </Y.Sheet>
      )}
    </div>
  );
}

function InboxDialogs({
  attach,
  setAttach,
  voice,
  setVoice,
  onAttachFile,
  onApplyVoiceDraft,
}: {
  attach: boolean;
  setAttach: React.Dispatch<React.SetStateAction<boolean>>;
  voice: Y.VoiceState | undefined;
  setVoice: React.Dispatch<React.SetStateAction<Y.VoiceState | undefined>>;
  onAttachFile: (fileId: string) => void;
  onApplyVoiceDraft: () => void;
}) {
  return (
    <>
      <Y.Dialog title="Attach a sample file" open={attach} onOpenChange={setAttach}>
        <Y.List label="Available attachments">
          {studioFiles.map((item) => (
            <Y.ListRow
              key={item.id}
              title={item.name}
              description={item.kind}
              onActivate={() => onAttachFile(item.id)}
            />
          ))}
        </Y.List>
      </Y.Dialog>

      <Y.Dialog
        title="Voice note preview"
        open={!!voice}
        onOpenChange={(open) => {
          if (!open) setVoice(undefined);
        }}
      >
        {voice && (
          <Y.Stack gap={12}>
            <Y.Text variant="help">Uses a prerecorded sample transcript.</Y.Text>
            <Y.VoiceControl
              state={voice}
              onStart={() => setVoice("recording")}
              onStop={() => setVoice("review")}
              preview={<Y.Text>Review the source date before sharing the brief.</Y.Text>}
              onDiscard={() => setVoice(undefined)}
              onSend={onApplyVoiceDraft}
            />
          </Y.Stack>
        )}
      </Y.Dialog>
    </>
  );
}

function formatMessageContent(text: string, fileIds: readonly string[], reply: string): string {
  const names = studioFiles.filter((item) => fileIds.includes(item.id)).map((item) => item.name);
  const content = [text, names.length ? `Attached: ${names.join(", ")}` : ""]
    .filter(Boolean)
    .join(" · ");
  return reply ? `${content} (in reply to ${reply})` : content;
}

function InboxComposerDock({
  targetLabel,
  draft,
  isBusy,
  chips,
  items,
  attachedIds,
  reply,
  onClearReply,
  onDraftChange,
  onSend,
  onAddAttachment,
  onRemoveAttachment,
  onVoiceNote,
  onInsertReviewPrompt,
  onStop,
}: {
  targetLabel: string;
  draft: string;
  isBusy: boolean;
  chips: RunMeta["chips"];
  items: readonly Conversation[];
  attachedIds: readonly string[];
  reply: string;
  onClearReply: () => void;
  onDraftChange: (value: string) => void;
  onSend: (text: string, attachmentIds?: string[]) => void;
  onAddAttachment: () => void;
  onRemoveAttachment: (id: string) => void;
  onVoiceNote: () => void;
  onInsertReviewPrompt: () => void;
  onStop: () => void;
}) {
  return (
    <>
      {reply && (
        <Y.Inline className="studio-reply-bar" gap={6}>
          <Y.Text variant="help">Replying to {reply}</Y.Text>
          <Y.IconButton size="compact" icon="close" label="Cancel reply" onClick={onClearReply} />
        </Y.Inline>
      )}
      <div className="studio-composer-dock">
        <Y.Composer
          label={`Message ${targetLabel}`}
          placeholder={`Message ${targetLabel} · Type @ to mention a file or bot...`}
          sendTone="neutral"
          value={draft}
          onValueChange={onDraftChange}
          pending={isBusy}
          onSend={(message) => onSend(message.text, message.attachmentIds)}
          contextChips={chips}
          mentionPeople={items
            .filter((item) => item.kind === "agent")
            .map((item) => ({ id: item.id, label: item.name }))}
          attachments={studioFiles
            .filter((item) => attachedIds.includes(item.id))
            .map((item) => ({ id: item.id, name: item.name, detail: "Sample file" }))}
          onAddAttachment={onAddAttachment}
          onRemoveAttachment={onRemoveAttachment}
          tools={options("Review sample sources", "Voice note")}
          onTool={(tool) => {
            if (tool === "Voice note") onVoiceNote();
            else onInsertReviewPrompt();
          }}
          onStop={onStop}
        />
      </div>
    </>
  );
}

function toggleListItem(existing: readonly string[], item: string): string[] {
  return existing.includes(item) ? existing.filter((id) => id !== item) : [...existing, item];
}

function initialPanelState(): Panel | null {
  return typeof window !== "undefined" && window.innerWidth < 1120 ? null : "Context";
}

function initialInlineState(): boolean {
  return typeof window === "undefined" || window.innerWidth >= 1120;
}

function resolveOpener(source?: HTMLElement): HTMLElement | null {
  if (source) return source;
  return document.activeElement instanceof HTMLElement ? document.activeElement : null;
}

function focusIfConnected(target: HTMLElement | null) {
  if (target?.isConnected) target.focus({ preventScroll: true });
}

function conversationContextTitle(conversation: Conversation): string {
  return conversation.kind === "agent" ? `${conversation.name}’s computer` : "Channel context";
}

function resolvePanelTitle(panel: Panel | null, contextTitle: string): string {
  if (panel === "Context") return contextTitle;
  return panel ?? "";
}

function responderName(conversation: Conversation): string {
  return conversation.kind === "agent" ? conversation.name : "Kai";
}

function useInlineInspector(
  frame: React.RefObject<HTMLDivElement | null>,
  setPanel: React.Dispatch<React.SetStateAction<Panel | null>>,
): boolean {
  const [inspectorInline, setInspectorInline] = useState(initialInlineState);
  const initializedInline = useRef(false);

  useLayoutEffect(() => {
    const node = frame.current;
    if (!node) return;
    function sync(w: number) {
      if (w <= 0) return;
      const inline = w >= 860;
      setInspectorInline(inline);
      if (!initializedInline.current) {
        initializedInline.current = true;
        if (!inline) setPanel(null);
      }
    }
    sync(node.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => {
      if (entry) sync(entry.contentRect.width);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [frame, setPanel]);

  return inspectorInline;
}

export function Inbox({
  items,
  setItems,
  selected,
  active,
  toolbarTarget,
  gateState,
  setGateState,
  busy,
  setBusy,
  gazeFor,
  onOpenLibrary,
}: {
  items: Conversation[];
  setItems: React.Dispatch<React.SetStateAction<Conversation[]>>;
  selected: string;
  active: boolean;
  toolbarTarget: HTMLDivElement | null;
  gateState: GateState;
  setGateState: React.Dispatch<React.SetStateAction<GateState>>;
  busy: Record<string, boolean>;
  setBusy: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  gazeFor: (id: string) => Y.GazeState;
  onOpenLibrary: () => void;
}) {
  const [entries, setEntries] = useState<Record<string, Entry[]>>({});
  const [threads, setThreads] = useState<Record<string, string[]>>({});
  const [thread, setThread] = useState("");
  const [streamTab, setStreamTab] = useState<StreamTab>("Stream");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [pinned, setPinned] = useState<Record<string, string[]>>({});
  const [reactions, setReactions] = useState<Record<string, boolean>>({});
  const [reply, setReply] = useState("");
  const [panel, setPanel] = useState<Panel | null>(initialPanelState);
  const frame = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const previousSelected = useRef(selected);
  const inspectorInline = useInlineInspector(frame, setPanel);

  const [file, setFile] = useState<StudioFile>();
  const [attachments, setAttachments] = useState<Record<string, string[]>>({});
  const [attach, setAttach] = useState(false);
  const [voice, setVoice] = useState<Y.VoiceState>();
  const [members, setMembers] = useState<Record<string, string[]>>({});
  const [model, setModel] = useState<Record<string, string>>({});
  const timers = useRef<Record<string, number>>({});

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of Object.values(pending)) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (previousSelected.current === selected) return;
    previousSelected.current = selected;
    setThread("");
    setReply("");
    setFile(undefined);
    setStreamTab("Stream");
  }, [selected]);

  const current = items.find((item) => item.id === selected) ?? items[0];
  if (!current) return null;
  const activeConversation = current;

  function openPanel(next: Panel, source?: HTMLElement) {
    opener.current = resolveOpener(source);
    setPanel(next);
  }
  function closePanel() {
    setPanel(null);
    requestAnimationFrame(() => focusIfConnected(opener.current));
  }

  const runMeta = computeRunMeta(activeConversation, gateState);
  const threadKey = `${activeConversation.id}/${thread}`;
  const opening = buildOpeningEntries(activeConversation);
  const channelMembers = members[activeConversation.id] ?? ["kai", "sol"];
  const pinnedIds = pinned[activeConversation.id] ?? [];
  const messages = [...(!thread ? opening : []), ...(entries[threadKey] ?? [])];
  const contextTitle = conversationContextTitle(activeConversation);
  const panelTitle = resolvePanelTitle(panel, contextTitle);

  function append(key: string, author: string, text: string) {
    const message = { id: crypto.randomUUID(), author, text };
    setEntries((previous) => ({ ...previous, [key]: [...(previous[key] ?? []), message] }));
  }

  function send(text: string, fileIds: string[] = []) {
    if (timers.current[threadKey]) return;
    append(threadKey, "You", formatMessageContent(text, fileIds, reply));
    setAttachments((previous) => ({ ...previous, [threadKey]: [] }));
    setReply("");
    setDrafts((previous) => ({ ...previous, [threadKey]: "" }));
    setBusy((previous) => ({ ...previous, [threadKey]: true }));
    const responder = responderName(activeConversation);
    timers.current[threadKey] = window.setTimeout(() => {
      append(
        threadKey,
        responder,
        "I added your note to the sample review. The source brief is available under Files.",
      );
      delete timers.current[threadKey];
      setBusy((previous) => ({ ...previous, [threadKey]: false }));
    }, 780);
  }

  function startThread() {
    const name = `Thread ${(threads[activeConversation.id]?.length ?? 0) + 1}`;
    setThreads((previous) => ({
      ...previous,
      [activeConversation.id]: [...(previous[activeConversation.id] ?? []), name],
    }));
    setThread(name);
    setReply("");
  }

  function togglePin(messageId: string) {
    setPinned((previous) => ({
      ...previous,
      [activeConversation.id]: toggleListItem(previous[activeConversation.id] ?? [], messageId),
    }));
  }

  const inspectorBody = (
    <InboxInspectorBody
      panel={panel}
      current={activeConversation}
      items={items}
      setItems={setItems}
      runMeta={runMeta}
      modelName={model[activeConversation.id] ?? "Studio Standard"}
      onModelChange={(next) =>
        setModel((previous) => ({ ...previous, [activeConversation.id]: next }))
      }
      gateState={gateState}
      file={file}
      setFile={setFile}
      threads={threads[activeConversation.id] ?? []}
      onStartThread={startThread}
      onSelectThread={setThread}
      opening={opening}
      entries={entries}
      pinnedIds={pinnedIds}
      contextTitle={contextTitle}
      channelMembers={channelMembers}
      onToggleMember={(memberId) =>
        setMembers((previous) => ({
          ...previous,
          [activeConversation.id]: toggleListItem(channelMembers, memberId),
        }))
      }
      onOpenPanel={openPanel}
      onOpenLibrary={onOpenLibrary}
    />
  );

  return (
    <div className="studio-conversation" ref={frame}>
      {active &&
        toolbarTarget &&
        createPortal(
          <InboxToolbar
            current={activeConversation}
            thread={thread}
            runMeta={runMeta}
            streamTab={streamTab}
            setStreamTab={setStreamTab}
            contextTitle={contextTitle}
            gazeFor={gazeFor}
            onSelectDetail={(id) => {
              setFile(undefined);
              if (id === "new-thread") {
                startThread();
                return;
              }
              const matched = panels.find((panelId) => panelId === id);
              if (matched) openPanel(matched);
            }}
          />,
          toolbarTarget,
        )}

      <div className="studio-thread-layout" data-panel={Boolean(panel) && inspectorInline}>
        <div className="studio-thread">
          <InboxStreamPane
            streamTab={streamTab}
            current={activeConversation}
            threadKey={threadKey}
            messages={messages}
            runMeta={runMeta}
            reactions={reactions}
            pinnedIds={pinnedIds}
            gateState={gateState}
            isBusy={!!busy[threadKey]}
            setGateState={setGateState}
            onToggleReaction={(messageId) =>
              setReactions((previous) => ({ ...previous, [messageId]: !previous[messageId] }))
            }
            onReply={setReply}
            onTogglePin={togglePin}
            onInspectBrief={(source) => {
              openPanel("Files", source);
              setFile(studioFiles[0]);
            }}
          />
          <InboxComposerDock
            targetLabel={thread || activeConversation.name}
            draft={drafts[threadKey] ?? ""}
            isBusy={!!busy[threadKey]}
            chips={runMeta.chips}
            items={items}
            attachedIds={attachments[threadKey] ?? []}
            reply={reply}
            onClearReply={() => setReply("")}
            onDraftChange={(value) =>
              setDrafts((previous) => ({ ...previous, [threadKey]: value }))
            }
            onSend={send}
            onAddAttachment={() => setAttach(true)}
            onRemoveAttachment={(id) =>
              setAttachments((previous) => ({
                ...previous,
                [threadKey]: (previous[threadKey] ?? []).filter((item) => item !== id),
              }))
            }
            onVoiceNote={() => setVoice("idle")}
            onInsertReviewPrompt={() =>
              setDrafts((previous) => ({
                ...previous,
                [threadKey]: "Review the sample sources in the morning brief.",
              }))
            }
            onStop={() => {
              window.clearTimeout(timers.current[threadKey]);
              delete timers.current[threadKey];
              setBusy((previous) => ({ ...previous, [threadKey]: false }));
            }}
          />
        </div>

        <InboxInspectorTrack
          panel={panel}
          inspectorInline={inspectorInline}
          active={active}
          panelTitle={panelTitle}
          onClose={closePanel}
        >
          {inspectorBody}
        </InboxInspectorTrack>
      </div>

      <InboxDialogs
        attach={attach}
        setAttach={setAttach}
        voice={voice}
        setVoice={setVoice}
        onAttachFile={(fileId) => {
          setAttachments((previous) => ({
            ...previous,
            [threadKey]: [...new Set([...(previous[threadKey] ?? []), fileId])],
          }));
          setAttach(false);
        }}
        onApplyVoiceDraft={() => {
          setVoice(undefined);
          setDrafts((previous) => ({
            ...previous,
            [threadKey]: "Review the source date before sharing the brief.",
          }));
        }}
      />
    </div>
  );
}
