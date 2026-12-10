import { easing, rosterMax, tracks, transitionMs, } from "./avatar-pose-data.js";
const neutral = [0, 0, 0, 1, 1];
const parts = ["body", "left-eye", "right-eye"];
const partIndices = [0, 1, 2];
const marks = ["round", "cross", "smile"];
function showMark(mark) {
    return {
        "--yg-mark-round": mark === "round" ? "1" : "0",
        "--yg-mark-cross": mark === "cross" ? "1" : "0",
        "--yg-mark-smile": mark === "smile" ? "1" : "0",
    };
}
function markFrames(clip, previous) {
    const keys = [{ ...showMark(previous), offset: 0, easing: "steps(1, end)" }];
    if (previous !== "round")
        keys.push({
            ...showMark("round"),
            offset: transitionMs / clip.duration,
            easing: "steps(1, end)",
        });
    if (clip.mark !== "round")
        keys.push({
            ...showMark(clip.mark),
            offset: clip.markAt / clip.duration,
            easing: "steps(1, end)",
        });
    keys.push({ ...showMark(clip.mark), offset: 1, easing: "linear" });
    return keys;
}
function cssTransform([x, y, angle, width, height]) {
    return `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${width}, ${height})`;
}
function shownTransform(node) {
    const value = getComputedStyle(node).transform;
    if (value === "none")
        return neutral;
    const transform = new DOMMatrixReadOnly(value);
    const width = Math.hypot(transform.a, transform.b);
    if (!width)
        return [transform.e, transform.f, 0, 0, 0];
    const height = (transform.a * transform.d - transform.b * transform.c) / width;
    return [
        transform.e,
        transform.f,
        Math.atan2(transform.b, transform.a) * (180 / Math.PI),
        width,
        height,
    ];
}
function entryTarget(clip, part) {
    const frames = clip.frames;
    const right = frames.findIndex(([ms]) => ms >= transitionMs);
    const endFrame = frames[right];
    const startFrame = frames[right - 1];
    if (!endFrame || !startFrame)
        return neutral;
    const [end, final] = endFrame;
    const [start, initial] = startFrame;
    const progress = (transitionMs - start) / (end - start);
    const eased = progress * progress * (3 - 2 * progress);
    const a = initial[part];
    const b = final[part];
    return [
        a[0] + (b[0] - a[0]) * eased,
        a[1] + (b[1] - a[1]) * eased,
        a[2] + (b[2] - a[2]) * eased,
        a[3] + (b[3] - a[3]) * eased,
        a[4] + (b[4] - a[4]) * eased,
    ];
}
export function bindAvatarPlayback(root, agent, size, fit) {
    const body = root.querySelector(".yg-avatar-body");
    const face = root.querySelector(".yg-eyes");
    const [left, right] = root.querySelectorAll(".yg-eye");
    if (!body || !face || !left || !right)
        return;
    const eyeGroup = face;
    const nodes = [body, left, right];
    const profile = tracks[agent][size <= rosterMax ? "roster" : "detail"];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const doc = root.ownerDocument;
    let onScreen = typeof IntersectionObserver === "undefined";
    let requested = "ready";
    let enabled = false;
    let shown;
    let held = false;
    let running = [];
    let stillState;
    function fitTransform(transform, part) {
        if (!fit)
            return transform;
        const [x, y, angle, width, height] = transform;
        const [slide, lift, tilt, gazeX, gazeY] = fit;
        return part === 0
            ? [x * slide, y * lift, angle * tilt, width, height]
            : [x * gazeX, y * gazeY, angle, width, height];
    }
    function showStill(state) {
        if (stillState === state)
            return;
        const clip = state ? profile[state] : undefined;
        const stillFrame = clip?.frames[clip.still];
        for (const index of partIndices) {
            const node = nodes[index];
            if (stillFrame)
                node.style.transform = cssTransform(fitTransform(stillFrame[1][index], index));
            else
                node.style.removeProperty("transform");
        }
        for (const [name, value] of Object.entries(showMark(clip?.mark ?? "round"))) {
            if (clip)
                eyeGroup.style.setProperty(name, value);
            else
                eyeGroup.style.removeProperty(name);
        }
        stillState = state;
    }
    function clear() {
        for (const animation of running)
            animation.cancel();
        running = [];
        shown = undefined;
        held = false;
    }
    function pauseRunning() {
        for (const animation of running) {
            if (animation.playState === "running" || animation.pending)
                animation.pause();
        }
        held = running.length > 0;
    }
    function resumeRunning() {
        if (!held)
            return;
        for (const animation of running) {
            if (animation.playState === "paused")
                animation.play();
        }
        held = false;
    }
    function readPreviousMark() {
        const visible = getComputedStyle(eyeGroup);
        return (marks.find((mark) => visible.getPropertyValue(`--yg-mark-${mark}`).trim() === "1") ?? "round");
    }
    function startClip(clip, previous, previousMark) {
        const start = doc.timeline.currentTime;
        const synchronize = (animation, id) => {
            animation.id = id;
            if (start !== null)
                animation.startTime = start;
            running.push(animation);
        };
        for (const index of partIndices) {
            const node = nodes[index];
            const keyframes = clip.frames.map(([time, pose]) => ({
                offset: time / clip.duration,
                transform: cssTransform(fitTransform(pose[index], index)),
                easing,
            }));
            synchronize(node.animate(keyframes, {
                duration: clip.duration,
                iterations: clip.loop ? Infinity : 1,
                fill: "both",
            }), `yg-avatar-${parts[index]}`);
            if (previous) {
                synchronize(node.animate([
                    { transform: cssTransform(previous[index]), easing },
                    { transform: cssTransform(fitTransform(entryTarget(clip, index), index)) },
                ], { duration: transitionMs }), "yg-avatar-entry");
            }
        }
        if (clip.mark !== "round" || previousMark !== "round") {
            synchronize(eyeGroup.animate(markFrames(clip, previousMark), {
                duration: clip.duration,
                fill: "both",
            }), "yg-avatar-mark");
        }
    }
    function refresh() {
        if (!enabled || root.closest(".yg-message")) {
            clear();
            showStill();
            return;
        }
        if (reduced.matches || typeof body?.animate !== "function") {
            clear();
            showStill(requested);
            return;
        }
        showStill();
        if (!onScreen || doc.hidden) {
            pauseRunning();
            return;
        }
        if (shown === requested) {
            resumeRunning();
            return;
        }
        const previous = running.length
            ? [shownTransform(nodes[0]), shownTransform(nodes[1]), shownTransform(nodes[2])]
            : null;
        const previousMark = readPreviousMark();
        clear();
        startClip(profile[requested], previous, previousMark);
        shown = requested;
    }
    const observer = typeof IntersectionObserver === "undefined"
        ? undefined
        : new IntersectionObserver(([entry]) => {
            if (!entry)
                return;
            onScreen = entry.isIntersecting;
            refresh();
        });
    observer?.observe(root);
    reduced.addEventListener("change", refresh);
    doc.addEventListener("visibilitychange", refresh);
    return {
        update(state, animated) {
            requested = state;
            enabled = animated;
            refresh();
        },
        dispose() {
            observer?.disconnect();
            reduced.removeEventListener("change", refresh);
            doc.removeEventListener("visibilitychange", refresh);
            clear();
            showStill();
        },
    };
}
