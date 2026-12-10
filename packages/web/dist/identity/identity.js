"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Inline } from "../foundation/foundation.js";
import { words } from "../foundation/words.js";
import { agentColors, agentShapes, agentVariants, } from "./agent-family-data.js";
import { agentPresenceLabels, loopingGazes } from "./agent-motion-data.js";
import { agents, marks } from "./art-data.js";
import { bindAvatarPlayback } from "./avatar-playback.js";
import { eyeMarks } from "./avatar-pose-data.js";
export function getAgentFamily() {
    return { colors: agentColors, shapes: agentShapes, variants: agentVariants };
}
export function ProjectMark({ project, label, size = 32, }) {
    return (_jsx("img", { width: size, height: size, className: "yg-mark", src: marks[project], alt: label ?? project, draggable: false }));
}
export function Gaze({ state = "ready", animated = true, x = 51, y = 50, }) {
    const eyes = useRef(null);
    useEffect(() => {
        const element = eyes.current;
        const avatar = element?.ownerSVGElement;
        const loops = loopingGazes.some((gaze) => gaze === state);
        if (!animated || !loops || !element || !avatar || !globalThis.IntersectionObserver) {
            return;
        }
        const observer = new IntersectionObserver(([entry]) => {
            if (entry)
                element.toggleAttribute("data-offscreen", !entry.isIntersecting);
        });
        observer.observe(avatar);
        return () => {
            observer.disconnect();
            element.removeAttribute("data-offscreen");
        };
    }, [animated, state]);
    return (_jsxs("g", { ref: eyes, className: "yg-eyes", "data-gaze": state, "data-static": !animated || undefined, fill: "var(--boa-color-neutral-950)", children: [_jsx("circle", { className: "yg-eye", cx: x - 13, cy: y, r: "2.45" }), _jsx("circle", { className: "yg-eye", cx: x + 13, cy: y, r: "2.45" })] }));
}
function resolveAgentArt(agent) {
    if (agent === "Kai" || agent === "Sol") {
        return { art: agents[agent], shape: undefined };
    }
    const variant = agentVariants[agent];
    const shape = agentShapes[variant.shape];
    return {
        shape,
        art: {
            path: variant.path,
            fill: agentColors[shape.color],
            x: shape.center[0],
            y: shape.center[1],
        },
    };
}
export function AgentAvatar({ agent, state = "ready", animated = true, size = 48, label, color, }) {
    const { art, shape } = resolveAgentArt(agent);
    const profile = shape?.motion ?? (agent === "Sol" ? "sol" : "kai");
    const fit = shape?.fit;
    const root = useRef(null);
    const playback = useRef(undefined);
    const latestPlayback = useRef({ state, animated });
    latestPlayback.current = { state, animated };
    useLayoutEffect(() => {
        if (!root.current)
            return;
        const binding = bindAvatarPlayback(root.current, profile, size, fit);
        playback.current = binding;
        binding?.update(latestPlayback.current.state, latestPlayback.current.animated);
        return () => {
            binding?.dispose();
            playback.current = undefined;
        };
    }, [profile, size, fit]);
    useLayoutEffect(() => {
        playback.current?.update(state, animated);
    }, [state, animated]);
    return (_jsx("svg", { width: size, height: size, viewBox: "-8 -5 116 116", role: label === "" ? undefined : "img", "aria-hidden": label === "" || undefined, "aria-label": label === ""
            ? undefined
            : (label ?? `${shape?.name ?? agent} · ${agentPresenceLabels[state]}`), className: "yg-agent-avatar", ref: root, children: _jsxs("g", { className: "yg-avatar-body", children: [_jsx("path", { d: art.path, fill: color ? agentColors[color] : art.fill }), _jsx("g", { className: "yg-eyes", "data-gaze": state, "data-static": true, fill: "var(--boa-color-neutral-950)", children: [-13, 13].map((offset) => (_jsx("g", { transform: `translate(${art.x + offset} ${art.y})`, children: _jsxs("g", { className: "yg-eye", children: [_jsx("circle", { className: "yg-eye-round", r: "2.45" }), _jsx("path", { className: "yg-eye-cross", d: eyeMarks.cross, transform: "scale(2.45)" }), _jsx("path", { className: "yg-eye-smile", d: eyeMarks.smile, transform: "scale(2.45)" })] }) }, offset))) })] }) }));
}
export function Activity({ state, agent, }) {
    return (_jsxs("span", { role: "status", className: "yg-activity", children: [state === "working" && _jsx("span", { "aria-hidden": "true", className: "yg-status-dot" }), agent, " ", {
                ready: "is ready.",
                working: "is working.",
                interrupted: "was interrupted.",
                done: "finished.",
            }[state]] }));
}
export function Message({ speaker, children, avatar, time, dateTime, variant, actions, }) {
    return (_jsxs("article", { className: "yg-message", "data-variant": variant, children: [_jsxs(Inline, { gap: 8, children: [avatar, _jsx("strong", { children: speaker }), time && (_jsx("time", { className: "yg-meta", dateTime: dateTime, children: time }))] }), _jsxs("div", { className: "yg-message-body", children: [variant ? _jsx("div", { className: "yg-message-content", children: children }) : children, actions && _jsx("div", { className: "yg-message-actions", children: actions })] })] }));
}
export function ReadingAnchor({ onClick, children = words["action.jump-latest"], }) {
    return (_jsx("button", { type: "button", className: "yg-reading-anchor", onClick: onClick, children: children }));
}
export function Transcript({ label, children, revision, readingAnchor = "always", }) {
    const box = useRef(null);
    const follow = useRef(true);
    const lastRevision = useRef(revision);
    const [away, setAway] = useState(false);
    function trackScroll(el) {
        follow.current = el.scrollHeight - el.clientHeight - el.scrollTop < 8;
        if (readingAnchor === "when-away")
            setAway(!follow.current);
    }
    function latest() {
        const el = box.current;
        if (el) {
            el.scrollTop = el.scrollHeight;
            follow.current = true;
            setAway(false);
        }
    }
    useLayoutEffect(() => {
        lastRevision.current = revision;
        const el = box.current;
        if (!follow.current || !el)
            return;
        el.scrollTop = el.scrollHeight;
        follow.current = true;
        setAway(false);
    }, [revision]);
    return (_jsxs("div", { className: "yg-transcript", children: [_jsx("section", { ref: box, className: "yg-scroll", tabIndex: 0, "aria-label": label, onScroll: (event) => trackScroll(event.currentTarget), children: children }), (readingAnchor === "always" || away) && (_jsx(ReadingAnchor, { onClick: () => {
                    latest();
                    if (readingAnchor === "when-away")
                        box.current?.focus({ preventScroll: true });
                } }))] }));
}
