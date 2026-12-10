export const SPRING_PRESETS = {
    snappy: { stiffness: 520, damping: 38 },
    smooth: { stiffness: 320, damping: 30 },
    gentle: { stiffness: 220, damping: 26 },
};
export function spring(position, stiffness, damping) {
    return { position, velocity: 0, target: position, stiffness, damping };
}
export function springPreset(position, preset = "smooth") {
    const { stiffness, damping } = SPRING_PRESETS[preset];
    return spring(position, stiffness, damping);
}
export function snap(s, position) {
    s.position = s.target = position;
    s.velocity = 0;
}
export function advanceSprings(springs, elapsed) {
    const delta = Math.min(Math.max(0, elapsed), 1 / 30) / 4;
    let moving = false;
    for (const s of springs) {
        if (Math.abs(s.position - s.target) < 0.001 && Math.abs(s.velocity) < 0.001) {
            snap(s, s.target);
            continue;
        }
        for (let sample = 0; sample < 4; sample++) {
            const acceleration = s.stiffness * (s.target - s.position) - s.damping * s.velocity;
            s.velocity += acceleration * delta;
            s.position += s.velocity * delta;
        }
        moving = true;
    }
    return moving;
}
export function playSprings(springs, paint) {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = performance.now();
    function step(time) {
        const moving = advanceSprings(springs, (time - last) / 1000);
        last = time;
        paint();
        frame = moving ? requestAnimationFrame(step) : 0;
    }
    function settle() {
        cancelAnimationFrame(frame);
        frame = 0;
        for (const state of springs) {
            snap(state, state.target);
        }
        paint();
    }
    function change() {
        if (preference.matches)
            settle();
    }
    if (preference.matches)
        settle();
    else {
        paint();
        frame = requestAnimationFrame(step);
    }
    preference.addEventListener("change", change);
    return () => {
        cancelAnimationFrame(frame);
        preference.removeEventListener("change", change);
    };
}
