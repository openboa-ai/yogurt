"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId } from "react";
import { Button } from "../controls/actions.js";
import { Status } from "../controls/feedback.js";
import { Heading, Stack, Text } from "../foundation/foundation.js";
import { agentPresenceLabels } from "../identity/agent-motion-data.js";
import { AgentAvatar } from "../identity/identity.js";
export { agentPresenceLabels };
export function AgentRow({ agent, current, onSelect, }) {
    const context = useId();
    const timestamp = agent.time ? `${context}-time` : undefined;
    const avatar = agent.avatar ??
        (agent.art ? _jsx(AgentAvatar, { agent: agent.art, state: agent.state, size: 28 }) : null);
    return (_jsxs("button", { type: "button", className: "yg-agent-row", "aria-label": agent.name, "aria-describedby": [context, timestamp].filter(Boolean).join(" "), "aria-current": current || undefined, onClick: () => onSelect(agent.id), children: [avatar && (_jsxs("span", { className: "yg-agent-row-art", "aria-hidden": "true", children: [avatar, !agent.avatar && _jsx("span", { className: "yg-agent-row-presence", "data-state": agent.state })] })), _jsxs("span", { className: "yg-agent-row-copy", children: [_jsxs("span", { className: "yg-agent-row-heading", children: [_jsx("span", { className: "yg-agent-row-name", children: agent.name }), agent.time && (_jsx("time", { id: timestamp, className: "yg-agent-row-time", dateTime: agent.dateTime, children: agent.time }))] }), _jsxs("span", { id: context, className: "yg-agent-row-context", children: [_jsxs("span", { className: "yg-agent-row-signals", children: [_jsx("span", { className: "yg-agent-row-state", "data-state": agent.state, children: agentPresenceLabels[agent.state] }), agent.unread && _jsx("span", { className: "yg-agent-row-new", children: "Unread" })] }), (agent.preview || agent.role) && (_jsxs(_Fragment, { children: [_jsx("span", { className: "yg-agent-row-sep", "aria-hidden": "true", children: "\u00B7" }), _jsx("span", { className: "yg-agent-row-preview", children: agent.preview || agent.role })] }))] })] })] }));
}
const runtimeStates = {
    offline: "Disconnected",
    connecting: "Connecting",
    available: "Ready to watch",
    working: "Agent in control",
    waiting: "Needs your input",
    controlled: "You are in control",
};
function RuntimeActions({ state, connected, onWatch, onRequestControl, onReturnControl, onReconnect, }) {
    const canWatch = connected && state !== "controlled" && Boolean(onWatch);
    const canRequest = connected && state !== "controlled" && Boolean(onRequestControl);
    const canReturn = state === "controlled" && Boolean(onReturnControl);
    const canReconnect = state === "offline" && Boolean(onReconnect);
    if (!canWatch && !canRequest && !canReturn && !canReconnect)
        return null;
    return (_jsxs("div", { className: "yg-runtime-actions", children: [canWatch && (_jsx(Button, { emphasis: "soft", onClick: onWatch, children: "Watch screen" })), canRequest && (_jsx(Button, { emphasis: state === "waiting" ? "filled" : "quiet", tone: state === "waiting" ? "brand" : "neutral", onClick: onRequestControl, children: "Request control" })), canReturn && _jsx(Button, { onClick: onReturnControl, children: "Return control" }), canReconnect && (_jsx(Button, { emphasis: "soft", onClick: onReconnect, children: "Reconnect" }))] }));
}
export function RuntimePanel({ state, title = "Computer", detail, preview, onWatch, onRequestControl, onReturnControl, onReconnect, }) {
    const heading = useId();
    const connected = state !== "offline" && state !== "connecting";
    const tone = state === "waiting" || state === "offline" ? "warning" : "neutral";
    return (_jsx("section", { "aria-labelledby": heading, className: "yg-runtime-panel", children: _jsxs(Stack, { gap: 12, children: [_jsxs("div", { className: "yg-runtime-heading", children: [_jsx(Heading, { id: heading, level: 3, children: title }), _jsx(Status, { tone: tone, children: runtimeStates[state] })] }), detail && _jsx(Text, { children: detail }), connected && preview && _jsx("div", { className: "yg-runtime-preview", children: preview }), _jsx(RuntimeActions, { state: state, connected: connected, onWatch: onWatch, onRequestControl: onRequestControl, onReturnControl: onReturnControl, onReconnect: onReconnect })] }) }));
}
