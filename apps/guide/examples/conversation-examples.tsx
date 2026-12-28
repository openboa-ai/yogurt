import * as Y from "@openboa/yogurt";
import { useState } from "react";
import { AgentMotionExample } from "./agent-motion-example";
import { projects } from "./example-data";

function TranscriptExample() {
  const [count, setCount] = useState(1);
  const replies = Array.from({ length: count }, (_, step) => ({
    id: `reply-${step + 1}`,
    isSol: Boolean(step % 2),
  }));
  return (
    <Y.Stack>
      <Y.Transcript label="Review thread" revision={count} readingAnchor="when-away">
        {replies.map((entry) => (
          <Y.Message
            key={entry.id}
            speaker={entry.isSol ? "Sol" : "Kai"}
            avatar={<Y.AgentAvatar agent={entry.isSol ? "Sol" : "Kai"} size={24} />}
          >
            {entry.isSol ? "I’ve added the release notes." : "The latest review is ready."}
          </Y.Message>
        ))}
      </Y.Transcript>
      <Y.Button emphasis="soft" onClick={() => setCount((n) => n + 1)}>
        Add reply
      </Y.Button>
    </Y.Stack>
  );
}

export function AgentConversationExample({ id, variation }: { id: string; variation: boolean }) {
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");

  switch (id) {
    case "project-mark":
      return (
        <Y.Inline gap={12}>
          {[...projects, { id: "coffee" as const, label: "Coffee" }].map((p) => (
            <Y.ProjectMark key={p.id} project={p.id} label={p.label} size={40} />
          ))}
        </Y.Inline>
      );
    case "agent-avatar":
      return <AgentMotionExample variation={variation} />;
    case "agent-relay":
      return (
        <Y.AgentRelay
          steps={[
            {
              id: "planner",
              name: "Planner",
              caption: "Research",
              agent: "pear-ochre",
              state: "ready",
            },
            {
              id: "verifier",
              name: "Verifier",
              caption: "Reviewing",
              agent: "arch-sage",
              state: "working",
              edgeLabel: "14.2K TOK",
              edgeActive: true,
            },
            {
              id: "board",
              name: "Board",
              caption: "Sign-off",
              isBoard: true,
              edgeLabel: "AWAITING BOARD",
              edgeActive: true,
            },
          ]}
        />
      );
    case "agent-mesh":
      return (
        <Y.AgentMesh
          variant={variation ? "ensemble" : "canvas"}
          nodes={[
            { id: "board", name: "Board Oversight", tier: "board", isBoard: true },
            {
              id: "verifier",
              name: "Verifier",
              role: "Executive Lead",
              agent: "arch-sage",
              state: "working",
              tier: "executive",
              statusLabel: "Working",
              statusTone: "brand",
            },
            {
              id: "planner",
              name: "Planner",
              role: "Risk & Policy",
              agent: "pear-ochre",
              state: "ready",
              tier: "specialist",
              statusLabel: "Ready",
              statusTone: "success",
            },
          ]}
          edges={[
            { id: "e1", from: "verifier", to: "planner", kind: "authority", label: "MANDATE" },
            {
              id: "e2",
              from: "planner",
              to: "verifier",
              kind: "peer_review",
              active: true,
              label: "PEER REVIEW",
            },
            {
              id: "e3",
              from: "verifier",
              to: "board",
              kind: "escalation",
              active: true,
              label: "SIGN-OFF",
            },
          ]}
        />
      );
    case "trajectory-graph":
      return (
        <Y.TrajectoryGraph
          viewMode={variation ? "spine" : "graph"}
          width={680}
          height={180}
          nodes={[
            {
              id: "w1",
              title: "Publish Q4 operating brief",
              eyebrow: "P1 · INITIATIVE",
              statusLabel: "In progress",
              statusTone: "brand",
              ownerName: "Verifier",
              ownerAgent: "arch-sage",
              ownerState: "working",
              unblocksCount: 1,
              col: 0,
              row: 0,
              x: 24,
              y: 36,
            },
            {
              id: "w2",
              title: "Reconcile AI usage ledger",
              eyebrow: "P2 · 18.4K TOK",
              statusLabel: "Needs approval",
              statusTone: "warning",
              ownerName: "Planner",
              ownerAgent: "pear-ochre",
              ownerState: "waiting",
              col: 1,
              row: 0,
              x: 372,
              y: 36,
            },
          ]}
          edges={[
            { id: "w1->w2", from: "w1", to: "w2", kind: "child", ax: 296, ay: 82, bx: 372, by: 82 },
          ]}
        />
      );
    case "command-bar":
      return (
        <Y.CommandBar
          leading={<Y.AgentAvatar agent="arch-sage" state="working" size={28} />}
          value={query}
          onChange={setQuery}
          onSubmit={() => {
            setNote("Directive queued.");
            setQuery("");
          }}
          placeholder="Direct Verifier or delegate…"
          inputLabel="Executive command"
          canSubmit={query.trim().length > 0}
          modes={[
            { id: "directive", label: "Directive" },
            { id: "initiative", label: "Initiative" },
          ]}
          activeMode="directive"
          onModeChange={() => undefined}
          shortcutLabel="⌘K"
          onShortcutClick={() => setNote("Command palette opened.")}
          receipt={note || null}
        />
      );
    case "message":
      return (
        <Y.Message
          speaker="Verifier"
          time="09:12"
          avatar={<Y.AgentAvatar agent="arch-sage" size={28} />}
        >
          Three notes are ready for review.
        </Y.Message>
      );
    case "transcript":
      return <TranscriptExample />;
    default:
      return null;
  }
}
