import { advanceSprings, snap, springPreset } from "../foundation/spring-motion.js";
export function animateSliderCues(container) {
    const cues = Array.from(container.querySelectorAll("[data-tip]"));
    const springs = cues.map(() => springPreset(0, "gentle"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = 0;
    let initialized = false;
    let pixelsPerPercent = 0;
    let direction = 1;
    function paint() {
        cues.forEach((cue, index) => {
            const axis = springs[index];
            if (!axis)
                return;
            const offset = (axis.position - axis.target) * pixelsPerPercent * direction;
            cue.style.setProperty("--yg-tip-current", `${axis.position}%`);
            cue.style.setProperty("--yg-tip-lean", `${Math.max(-28, Math.min(28, offset * 0.9))}deg`);
        });
    }
    function step(time) {
        const moving = advanceSprings(springs, (time - previous) / 1000);
        previous = time;
        paint();
        frame = moving ? requestAnimationFrame(step) : 0;
    }
    function settle() {
        cancelAnimationFrame(frame);
        frame = 0;
        for (const axis of springs)
            snap(axis, axis.target);
        paint();
    }
    function preferenceChanged() {
        if (reduced.matches)
            settle();
    }
    reduced.addEventListener("change", preferenceChanged);
    return {
        measure() {
            pixelsPerPercent = container.clientWidth / 100;
            direction = getComputedStyle(container).direction === "rtl" ? -1 : 1;
        },
        move(start, end) {
            const targets = [start, end, (start + end) / 2];
            if (initialized && springs.every((axis, index) => axis.target === targets[index]))
                return;
            springs.forEach((axis, index) => {
                const target = targets[index];
                if (target !== undefined)
                    axis.target = target;
            });
            if (!initialized || reduced.matches)
                settle();
            else if (!frame) {
                previous = performance.now();
                frame = requestAnimationFrame(step);
            }
            initialized = true;
        },
        dispose() {
            cancelAnimationFrame(frame);
            reduced.removeEventListener("change", preferenceChanged);
        },
    };
}
