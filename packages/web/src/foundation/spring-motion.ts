export type Spring = {
  position: number;
  velocity: number;
  target: number;
  stiffness: number;
  damping: number;
};

export type SpringPresetName = "snappy" | "smooth" | "gentle";

export const SPRING_PRESETS: Record<SpringPresetName, { stiffness: number; damping: number }> = {
  snappy: { stiffness: 520, damping: 38 },
  smooth: { stiffness: 320, damping: 30 },
  gentle: { stiffness: 220, damping: 26 },
};

export function spring(position: number, stiffness: number, damping: number): Spring {
  return { position, velocity: 0, target: position, stiffness, damping };
}

export function springPreset(position: number, preset: SpringPresetName = "smooth"): Spring {
  const { stiffness, damping } = SPRING_PRESETS[preset];
  return spring(position, stiffness, damping);
}

export function snap(s: Spring, position: number) {
  s.position = s.target = position;
  s.velocity = 0;
}

function isValidSpring(s: Spring): boolean {
  return (
    Number.isFinite(s.target) &&
    Number.isFinite(s.position) &&
    Number.isFinite(s.velocity) &&
    Number.isFinite(s.stiffness) &&
    Number.isFinite(s.damping) &&
    s.stiffness > 0 &&
    s.damping > 0
  );
}

function stepSpring(s: Spring, delta: number): boolean {
  if (!isValidSpring(s)) {
    snap(s, Number.isFinite(s.target) ? s.target : 0);
    return false;
  }
  if (Math.abs(s.position - s.target) < 0.001 && Math.abs(s.velocity) < 0.001) {
    snap(s, s.target);
    return false;
  }
  for (let sample = 0; sample < 4; sample++) {
    const acceleration = s.stiffness * (s.target - s.position) - s.damping * s.velocity;
    s.velocity += acceleration * delta;
    s.position += s.velocity * delta;
  }
  if (!Number.isFinite(s.position) || !Number.isFinite(s.velocity)) {
    snap(s, s.target);
    return false;
  }
  return true;
}

export interface SpringAxis {
  x: number;
  v: number;
}

const AXIS_SPRING_SUBSTEPS = 4;
const MAX_AXIS_STEP_DT = 0.04;

export function stepDampedSpring(
  axis: SpringAxis,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): void {
  if (
    !Number.isFinite(target) ||
    !Number.isFinite(stiffness) ||
    !Number.isFinite(damping) ||
    !Number.isFinite(dt) ||
    stiffness <= 0 ||
    damping <= 0
  ) {
    if (Number.isFinite(target)) {
      axis.x = target;
      axis.v = 0;
    }
    return;
  }
  if (!Number.isFinite(axis.x) || !Number.isFinite(axis.v)) {
    axis.x = target;
    axis.v = 0;
    return;
  }
  const clampedDt = Math.min(Math.max(0, dt), MAX_AXIS_STEP_DT);
  if (clampedDt === 0) return;
  const subDt = clampedDt / AXIS_SPRING_SUBSTEPS;
  for (let i = 0; i < AXIS_SPRING_SUBSTEPS; i += 1) {
    const force = -stiffness * (axis.x - target) - damping * axis.v;
    axis.v += force * subDt;
    axis.x += axis.v * subDt;
  }
  if (!Number.isFinite(axis.x) || !Number.isFinite(axis.v)) {
    axis.x = target;
    axis.v = 0;
  }
}

export function advanceSprings(springs: readonly Spring[], elapsed: number): boolean {
  const safeElapsed = Number.isFinite(elapsed) ? elapsed : 0;
  const delta = Math.min(Math.max(0, safeElapsed), 1 / 30) / 4;
  let moving = false;
  for (const s of springs) {
    if (stepSpring(s, delta)) moving = true;
  }
  return moving;
}

export function playSprings(springs: readonly Spring[], paint: () => void): () => void {
  const preference =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  let frame = 0;
  let last = typeof performance !== "undefined" ? performance.now() : Date.now();
  function step(time: number) {
    const moving = advanceSprings(springs, (time - last) / 1000);
    last = time;
    paint();
    frame = moving ? requestAnimationFrame(step) : 0;
  }
  function settle() {
    if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
    frame = 0;
    for (const state of springs) {
      snap(state, state.target);
    }
    paint();
  }
  function change() {
    if (preference?.matches) settle();
  }
  if (preference?.matches || typeof requestAnimationFrame !== "function") settle();
  else {
    paint();
    frame = requestAnimationFrame(step);
  }
  preference?.addEventListener("change", change);
  return () => {
    if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
    preference?.removeEventListener("change", change);
  };
}
