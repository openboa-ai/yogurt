"use client";
import {
  AgentAvatar
} from "./chunk-IJRR5SAO.js";
import {
  Status
} from "./chunk-BOEHGWN5.js";
import {
  Button
} from "./chunk-EKDQ5OA4.js";
import {
  Heading,
  Stack,
  Text
} from "./chunk-XS6O3APU.js";

// packages/web/src/identity/agent-motion-data.ts
var agentPresenceLabels = {
  "ready": "Ready",
  "thinking": "Thinking",
  "working": "Working",
  "waiting": "Waiting for you",
  "blocked": "Blocked",
  "done": "Finished"
};

// packages/web/src/patterns/agent-workspace.tsx
import { useId } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function AgentRow({
  agent,
  current,
  onSelect
}) {
  const context = useId();
  const timestamp = agent.time ? `${context}-time` : void 0;
  const avatar = agent.avatar ?? (agent.art ? /* @__PURE__ */ jsx(AgentAvatar, { agent: agent.art, state: agent.state, size: 28 }) : null);
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      className: "yg-agent-row",
      "aria-label": agent.name,
      "aria-describedby": [context, timestamp].filter(Boolean).join(" "),
      "aria-current": current || void 0,
      onClick: () => onSelect(agent.id),
      children: [
        avatar && /* @__PURE__ */ jsx("span", { className: "yg-agent-row-art", "aria-hidden": "true", children: avatar }),
        /* @__PURE__ */ jsxs("span", { className: "yg-agent-row-copy", children: [
          /* @__PURE__ */ jsxs("span", { className: "yg-agent-row-heading", children: [
            /* @__PURE__ */ jsx("span", { className: "yg-agent-row-name", children: agent.name }),
            agent.time && /* @__PURE__ */ jsx("time", { id: timestamp, className: "yg-agent-row-time", dateTime: agent.dateTime, children: agent.time })
          ] }),
          /* @__PURE__ */ jsxs("span", { id: context, className: "yg-agent-row-context", children: [
            /* @__PURE__ */ jsxs("span", { className: "yg-agent-row-signals", children: [
              /* @__PURE__ */ jsx("span", { className: "yg-agent-row-state", "data-state": agent.state, children: agentPresenceLabels[agent.state] }),
              agent.unread && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("span", { className: "yg-agent-row-sep", "aria-hidden": "true", children: "\xB7" }),
                /* @__PURE__ */ jsx("span", { className: "yg-agent-row-new", children: "Unread" })
              ] })
            ] }),
            (agent.preview || agent.role) && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("span", { className: "yg-agent-row-sep", "aria-hidden": "true", children: "\xB7" }),
              /* @__PURE__ */ jsx("span", { className: "yg-agent-row-preview", children: agent.preview || agent.role })
            ] })
          ] })
        ] })
      ]
    }
  );
}
var runtimeStates = {
  offline: "Disconnected",
  connecting: "Connecting",
  available: "Ready to watch",
  working: "Agent in control",
  waiting: "Needs your input",
  controlled: "You are in control"
};
function RuntimeActions({
  state,
  connected,
  onWatch,
  onRequestControl,
  onReturnControl,
  onReconnect
}) {
  const canWatch = connected && state !== "controlled" && Boolean(onWatch);
  const canRequest = connected && state !== "controlled" && Boolean(onRequestControl);
  const canReturn = state === "controlled" && Boolean(onReturnControl);
  const canReconnect = state === "offline" && Boolean(onReconnect);
  if (!canWatch && !canRequest && !canReturn && !canReconnect) return null;
  return /* @__PURE__ */ jsxs("div", { className: "yg-runtime-actions", children: [
    canWatch && /* @__PURE__ */ jsx(Button, { emphasis: "soft", onClick: onWatch, children: "Watch screen" }),
    canRequest && /* @__PURE__ */ jsx(
      Button,
      {
        emphasis: state === "waiting" ? "filled" : "quiet",
        tone: state === "waiting" ? "brand" : "neutral",
        onClick: onRequestControl,
        children: "Request control"
      }
    ),
    canReturn && /* @__PURE__ */ jsx(Button, { onClick: onReturnControl, children: "Return control" }),
    canReconnect && /* @__PURE__ */ jsx(Button, { emphasis: "soft", onClick: onReconnect, children: "Reconnect" })
  ] });
}
function RuntimePanel({
  state,
  title = "Computer",
  detail,
  preview,
  onWatch,
  onRequestControl,
  onReturnControl,
  onReconnect
}) {
  const heading = useId();
  const connected = state !== "offline" && state !== "connecting";
  const tone = state === "waiting" || state === "offline" ? "warning" : "neutral";
  return /* @__PURE__ */ jsx("section", { "aria-labelledby": heading, className: "yg-runtime-panel", children: /* @__PURE__ */ jsxs(Stack, { gap: 12, children: [
    /* @__PURE__ */ jsxs("div", { className: "yg-runtime-heading", children: [
      /* @__PURE__ */ jsx(Heading, { id: heading, level: 3, children: title }),
      /* @__PURE__ */ jsx(Status, { tone, children: runtimeStates[state] })
    ] }),
    detail && /* @__PURE__ */ jsx(Text, { children: detail }),
    connected && preview && /* @__PURE__ */ jsx("div", { className: "yg-runtime-preview", children: preview }),
    /* @__PURE__ */ jsx(
      RuntimeActions,
      {
        state,
        connected,
        onWatch,
        onRequestControl,
        onReturnControl,
        onReconnect
      }
    )
  ] }) });
}

export {
  agentPresenceLabels,
  AgentRow,
  RuntimePanel
};
