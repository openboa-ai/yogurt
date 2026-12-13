import { type LivingCultureProp, PROP_ANCHOR_COORDS } from "./living-culture-objects.js";
import {
  applyPropSpecsToDom,
  computeAnimatedPropSpecs,
  computeObjectMotion,
  computeStaticPropSpecs,
  queryPropSlots,
} from "./living-culture-props.js";
import {
  type FormPhysicsProfile,
  LIVING_CULTURE_EYE_CENTERS,
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PHYSICS,
  LIVING_CULTURE_PIGMENT_VARS,
  LIVING_CULTURE_PIGMENTS,
  LIVING_CULTURE_STATE_LABELS,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCultureState,
  livingCultureContourPath,
  type ResolvedLivingCulture,
  resolveLivingCulture,
} from "./living-culture-shapes.js";

export {
  type FormPhysicsProfile,
  LIVING_CULTURE_EYE_CENTERS,
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PHYSICS,
  LIVING_CULTURE_PIGMENT_VARS,
  LIVING_CULTURE_PIGMENTS,
  LIVING_CULTURE_STATE_LABELS,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCultureState,
  livingCultureContourPath,
  type ResolvedLivingCulture,
  resolveLivingCulture,
};

export type EyeMode = "round" | "smile" | "cross" | "sleep";

interface PoseTarget {
  tx: number;
  ty: number;
  trot: number;
  tsq: number;
  tgx: number;
  tgy: number;
  lidL: number;
  lidR: number;
  eyeScale: number;
  breath: number;
  wave: number;
  eyeMode: EyeMode;
}

function readyPose(t: number, lidL: number, lidR: number, buoyancy: number): PoseTarget {
  const glancePhase = (t * 0.24) % 1;
  const glanceX =
    glancePhase > 0.72 && glancePhase < 0.84
      ? 3.8
      : glancePhase > 0.34 && glancePhase < 0.44
        ? -3.4
        : 0;
  return {
    tx: glanceX * 0.22,
    ty: Math.sin(t * 1.65) * 1.25 * buoyancy,
    trot: Math.sin(t * 0.9) * 1.4 + glanceX * 0.45,
    tsq: Math.sin(t * 1.65 - 0.6) * 0.04,
    tgx: glanceX,
    tgy: glanceX !== 0 ? -0.9 : 0,
    lidL,
    lidR,
    eyeScale: 1,
    breath: Math.sin(t * 1.65) * 0.7,
    wave: Math.sin(t * 1.35) * 0.55,
    eyeMode: "round",
  };
}

function workingPose(
  t: number,
  elapsed: number,
  lidL: number,
  lidR: number,
  elasticity: number,
): PoseTarget {
  const cycle = (t * 0.45) % 1;
  const saccadeX =
    cycle < 0.22 ? -3.4 : cycle < 0.44 ? 1.8 : cycle < 0.66 ? 5.2 : cycle < 0.84 ? 3.8 : 0.6;
  const saccadeY = cycle >= 0.66 && cycle < 0.84 ? -1.4 : 2.8;
  const leanIn = elapsed < 0.18 ? 0.22 * (1 - elapsed / 0.18) : 0;
  const cadence = Math.max(0, Math.sin(t * 9.5));
  return {
    tx: saccadeX * 0.44,
    ty: cadence * 1.15 - 0.7 + leanIn * 6,
    trot: saccadeX * 0.55,
    tsq: (cadence * 0.13 + leanIn) * elasticity,
    tgx: saccadeX,
    tgy: saccadeY,
    lidL: lidL * (cycle < 0.66 ? 0.92 : 1),
    lidR,
    eyeScale: 1.02,
    breath: Math.sin(t * 3.4) * 0.9,
    wave: Math.sin(t * 5.2) * 1.25,
    eyeMode: "round",
  };
}

function thinkingPose(t: number, lidL: number, lidR: number, buoyancy: number): PoseTarget {
  const drift = Math.sin(t * 1.05);
  const nod = Math.sin(t * 2.1);
  return {
    tx: drift * 2.2 - 1.0,
    ty: (-2.5 + Math.sin(t * 1.75) * 1.8) * buoyancy,
    trot: -5.8 + drift * 2.4,
    tsq: -0.11 + nod * 0.06,
    tgx: 4.4 + drift * 1.6,
    tgy: -4.9 + Math.cos(t * 1.2) * 1.0,
    lidL: Math.min(lidL, 0.74),
    lidR: Math.min(lidR, 1.04),
    eyeScale: 1,
    breath: Math.sin(t * 1.55) * 0.75,
    wave: Math.sin(t * 2.0) * 0.85,
    eyeMode: "round",
  };
}

function waitingPose(
  t: number,
  phaseSeed: number,
  lidL: number,
  lidR: number,
  buoyancy: number,
): PoseTarget {
  const cycle = ((t + phaseSeed * 0.35) % 2.6) / 2.6;
  let hopY = Math.sin(t * 1.9) * 1.1 * buoyancy;
  let hopSq = 0;
  let hopRot = Math.sin(t * 1.35) * 2.2;
  if (cycle < 0.06) {
    hopY = 2.6;
    hopSq = 0.22;
  } else if (cycle < 0.16) {
    const arc = Math.sin(((cycle - 0.06) / 0.1) * Math.PI);
    hopY = -arc * 6.4 * buoyancy;
    hopSq = -arc * 0.2;
    hopRot = arc * 4.2;
  } else if (cycle < 0.24) {
    const arc = Math.sin(((cycle - 0.16) / 0.08) * Math.PI);
    hopY = -arc * 3.0 * buoyancy;
    hopSq = -arc * 0.1;
    hopRot = -arc * 2.4;
  }
  return {
    tx: 0,
    ty: hopY,
    trot: hopRot,
    tsq: hopSq,
    tgx: 1.6 + Math.sin(t * 0.9) * 1.4,
    tgy: -1.8,
    lidL,
    lidR,
    eyeScale: 1.07,
    breath: Math.sin(t * 1.75) * 0.65,
    wave: Math.sin(t * 2.5) * 0.75,
    eyeMode: "round",
  };
}

function blockedPose(t: number, elapsed: number, elasticity: number): PoseTarget {
  const impact = elapsed < 0.14 ? 1 - elapsed / 0.14 : 0;
  const shake = elapsed < 0.52 ? Math.sin(elapsed * 30) * Math.exp(-elapsed * 5.2) * 5.4 : 0;
  return {
    tx: shake,
    ty: 3.6 + impact * 2.2,
    trot: -2.4 + shake * 0.85,
    tsq: (0.22 + impact * 0.16) * elasticity,
    tgx: 0,
    tgy: 2.6,
    lidL: 1,
    lidR: 1,
    eyeScale: 1.04,
    breath: Math.sin(t * 0.8) * 0.22,
    wave: 0,
    eyeMode: "cross",
  };
}

function doneArcMetrics(elapsed: number, buoyancy: number, elasticity: number) {
  if (elapsed < 0.15) {
    return { ty: 5.2, tsq: 0.42 * elasticity, trot: 0, lid: 0.14, eyeMode: "round" as const };
  }
  if (elapsed < 0.48) {
    const p = (elapsed - 0.15) / 0.33;
    const arc = Math.sin(p * Math.PI);
    return {
      ty: -arc * 13.8 * Math.min(1.18, buoyancy),
      tsq: -arc * 0.36 * elasticity,
      trot: Math.sin(p * Math.PI * 2) * 8.2,
      lid: 1,
      eyeMode: "smile" as const,
    };
  }
  if (elapsed < 0.68) {
    const bounce = Math.sin(((elapsed - 0.48) / 0.2) * Math.PI);
    return {
      ty: bounce * 3.0,
      tsq: bounce * 0.24 * elasticity,
      trot: -bounce * 3.2,
      lid: 1,
      eyeMode: "smile" as const,
    };
  }
  if (elapsed < 0.9) {
    const mini = Math.sin(((elapsed - 0.68) / 0.22) * Math.PI);
    return {
      ty: -mini * 4.4 * buoyancy,
      tsq: -mini * 0.14 * elasticity,
      trot: mini * 3.6,
      lid: 1,
      eyeMode: "smile" as const,
    };
  }
  return null;
}

function donePose(
  t: number,
  elapsed: number,
  phaseSeed: number,
  buoyancy: number,
  elasticity: number,
): PoseTarget {
  const local = Math.max(0, elapsed - (phaseSeed % 1) * 0.055);
  const beat = doneArcMetrics(local, buoyancy, elasticity);
  return {
    tx: 0,
    ty: beat ? beat.ty : Math.sin(t * 2.1) * 1.15 * buoyancy,
    trot: beat ? beat.trot : Math.sin(t * 1.45) * 2.4,
    tsq: beat ? beat.tsq : 0,
    tgx: 0,
    tgy: beat ? 0 : -1.1,
    lidL: beat ? beat.lid : 1,
    lidR: beat ? beat.lid : 1,
    eyeScale: beat?.eyeMode === "smile" ? 1.06 : 1,
    breath: Math.sin(t * 1.75) * 0.72,
    wave: Math.sin(t * 2.9) * 0.85,
    eyeMode: beat ? beat.eyeMode : "smile",
  };
}

function applyPropActing(target: PoseTarget, prop: LivingCultureProp | null, t: number): void {
  if (!prop) return;
  if (prop === "heart") {
    target.eyeMode = "smile";
    target.trot = 4.2 + Math.sin(t * 2.1) * 2.8;
    target.ty = Math.sin(t * 2.2) * 1.6 - 1.2;
    target.eyeScale = 1.08;
    return;
  }
  if (prop === "bolt") {
    target.eyeMode = "round";
    target.eyeScale = 1.16;
    target.tsq = -0.18 + Math.sin(t * 14) * 0.05;
    target.ty = -3.4;
    target.tgy = -2.2;
    return;
  }
  if (prop === "zzz") {
    target.eyeMode = "sleep";
    target.tx = 0;
    target.ty = 2.4 + Math.sin(t * 0.95) * 1.2;
    target.trot = -3.2 + Math.sin(t * 0.75) * 1.6;
    target.tsq = 0.1 + Math.sin(t * 0.95) * 0.06;
    target.tgx = 0;
    target.tgy = 1.6;
    target.breath = Math.sin(t * 0.95) * 1.15;
    return;
  }
  if (prop === "coffee") {
    target.lidL = Math.min(target.lidL, 0.82);
    target.lidR = Math.min(target.lidR, 0.82);
    target.trot = Math.sin(t * 1.2) * 2.6;
    return;
  }
  if (prop === "magnifier") {
    target.tgx = 4.6 + Math.sin(t * 2.3) * 2.2;
    target.tgy = 2.4;
    target.trot = 3.8 + Math.sin(t * 2.3) * 2.5;
  }
}

function computePoseTarget(
  state: LivingCultureState,
  prop: LivingCultureProp | null,
  culture: ResolvedLivingCulture,
  t: number,
  elapsed: number,
  lidL: number,
  lidR: number,
): PoseTarget {
  const { buoyancy, elasticity } = culture.physics;
  let target: PoseTarget;
  switch (state) {
    case "ready":
      target = readyPose(t, lidL, lidR, buoyancy);
      break;
    case "working":
      target = workingPose(t, elapsed, lidL, lidR, elasticity);
      break;
    case "thinking":
      target = thinkingPose(t, lidL, lidR, buoyancy);
      break;
    case "waiting":
      target = waitingPose(t, culture.phaseSeed, lidL, lidR, buoyancy);
      break;
    case "blocked":
      target = blockedPose(t, elapsed, elasticity);
      break;
    case "done":
      target = donePose(t, elapsed, culture.phaseSeed, buoyancy, elasticity);
      break;
  }
  applyPropActing(target, prop, t);
  return target;
}

function applyGazeOverrides(
  target: PoseTarget,
  state: LivingCultureState,
  prop: LivingCultureProp | null,
  externalGaze: number | null,
  followPointer: boolean,
  svg: SVGSVGElement,
) {
  if (state === "blocked" || state === "done" || prop === "zzz" || prop === "heart") return;
  if (externalGaze !== null) {
    target.tgx = externalGaze * 6.8;
    target.tgy = 4.2;
    target.trot = externalGaze * 5.8;
    target.tsq = -Math.abs(externalGaze) * 0.14;
    return;
  }
  if (!followPointer || !pointerState.active) return;
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0) return;
  const dx = pointerState.x - (rect.left + rect.width / 2);
  const dy = pointerState.y - (rect.top + rect.height / 2);
  const dist = Math.hypot(dx, dy) || 1;
  const pull = Math.min(1, dist / 220);
  target.tgx = target.tgx * 0.25 + (dx / dist) * pull * 5.6;
  target.tgy = target.tgy * 0.25 + (dy / dist) * pull * 3.8;
  target.trot += (dx / dist) * pull * 3.6;
}

interface SpringAxis {
  x: number;
  v: number;
}

interface CulturePlaybackInstance {
  step(now: number, dt: number): boolean;
}

export interface LivingCultureController {
  update(options: {
    state: LivingCultureState;
    prop: LivingCultureProp | null;
    animated: boolean;
    trackCursor: boolean;
    externalGaze: number | null;
  }): void;
  poke(strength?: number): void;
  setHovered(hovered: boolean): void;
  dispose(): void;
}

const pointerState = { x: -1, y: -1, active: false };
const activeInstances = new Set<CulturePlaybackInstance>();
let rafHandle = 0;
let lastTimestamp = 0;
let globalListenersAttached = false;

function handlePointerMove(event: PointerEvent) {
  pointerState.x = event.clientX;
  pointerState.y = event.clientY;
  pointerState.active = true;
}

function handlePointerLeave() {
  pointerState.active = false;
}

function handleVisibilityChange() {
  if (typeof document !== "undefined" && !document.hidden) wakeScheduler();
}

function attachGlobalListeners() {
  if (globalListenersAttached || typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerleave", handlePointerLeave);
  document.addEventListener("visibilitychange", handleVisibilityChange);
  globalListenersAttached = true;
}

function detachGlobalListenersIfIdle() {
  if (!globalListenersAttached || activeInstances.size > 0) return;
  if (typeof window !== "undefined") {
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerleave", handlePointerLeave);
  }
  if (typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  }
  globalListenersAttached = false;
}

function tickScheduler(now: number) {
  const dt = lastTimestamp ? Math.min(Math.max(0, (now - lastTimestamp) / 1000), 0.04) : 0.016;
  lastTimestamp = now;
  let anyRunning = false;
  for (const instance of activeInstances) {
    if (instance.step(now, dt)) anyRunning = true;
  }
  if (anyRunning) {
    rafHandle = requestAnimationFrame(tickScheduler);
  } else {
    rafHandle = 0;
    lastTimestamp = 0;
  }
}

function wakeScheduler() {
  if (typeof requestAnimationFrame === "undefined") return;
  if (!rafHandle && activeInstances.size > 0) {
    rafHandle = requestAnimationFrame(tickScheduler);
  }
}

function stepAxis(
  axis: SpringAxis,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
) {
  const force = -stiffness * (axis.x - target) - damping * axis.v;
  axis.v += force * dt;
  axis.x += axis.v * dt;
}

const STATIC_POSES: Record<
  LivingCultureState,
  {
    bodyY: number;
    rot: number;
    sq: number;
    gazeX: number;
    gazeY: number;
    lidL: number;
    lidR: number;
    eyeMode: EyeMode;
  }
> = {
  ready: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, lidL: 1, lidR: 1, eyeMode: "round" },
  working: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, lidL: 1, lidR: 1, eyeMode: "round" },
  waiting: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, lidL: 1, lidR: 1, eyeMode: "round" },
  thinking: {
    bodyY: 0,
    rot: -4.5,
    sq: 0,
    gazeX: 3.5,
    gazeY: -4.2,
    lidL: 0.78,
    lidR: 1,
    eyeMode: "round",
  },
  blocked: { bodyY: 2.5, rot: 0, sq: 0.15, gazeX: 0, gazeY: 2, lidL: 1, lidR: 1, eyeMode: "cross" },
  done: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, lidL: 1, lidR: 1, eyeMode: "smile" },
};

export function resolveStaticEyeMode(
  state: LivingCultureState,
  prop: LivingCultureProp | null,
): EyeMode {
  if (prop === "zzz") return "sleep";
  if (prop === "heart") return "smile";
  if (prop === "bolt") return "round";
  return STATIC_POSES[state].eyeMode;
}

function isDocumentHidden(): boolean {
  return typeof document !== "undefined" && document.hidden;
}

function applyObjectDomTransform(
  objNode: SVGGElement | null,
  prop: LivingCultureProp | null,
  frame: { opacity: number; dx: number; dy: number; rot: number; scale: number },
): void {
  if (!objNode) return;
  if (!prop || frame.opacity <= 0.01) {
    objNode.setAttribute("opacity", "0");
    return;
  }
  const [ax, ay] = PROP_ANCHOR_COORDS[prop];
  objNode.setAttribute("opacity", frame.opacity.toFixed(2));
  objNode.setAttribute(
    "transform",
    `translate(${(ax + frame.dx).toFixed(2)} ${(ay + frame.dy).toFixed(2)}) rotate(${frame.rot.toFixed(2)}) scale(${frame.scale.toFixed(3)}) translate(${(-ax).toFixed(2)} ${(-ay).toFixed(2)})`,
  );
}

export function bindLivingCulturePlayback(
  svg: SVGSVGElement,
  culture: ResolvedLivingCulture,
  initial: {
    state: LivingCultureState;
    prop: LivingCultureProp | null;
    animated: boolean;
    trackCursor: boolean;
    externalGaze: number | null;
  },
): LivingCultureController | undefined {
  const bodyNode = svg.querySelector<SVGGElement>(".yg-lc-body");
  const contourNode = svg.querySelector<SVGPathElement>(".yg-lc-contour");
  const eyeLeft = svg.querySelector<SVGGElement>(".yg-lc-eye-l");
  const eyeRight = svg.querySelector<SVGGElement>(".yg-lc-eye-r");
  const eyesRoot = svg.querySelector<SVGGElement>(".yg-lc-eyes");
  const shadowNode = svg.querySelector<SVGEllipseElement>(".yg-lc-shadow");
  const objNode = svg.querySelector<SVGGElement>(".yg-lc-obj");
  if (!bodyNode || !contourNode || !eyeLeft || !eyeRight || !eyesRoot) return undefined;
  const body = bodyNode;
  const contour = contourNode;
  const leftEye = eyeLeft;
  const rightEye = eyeRight;
  const eyes = eyesRoot;
  const propSlots = queryPropSlots(svg);
  const propCache: string[] = Array.from({ length: propSlots.length }, () => "");

  const [ex, ey] = culture.eyeCenter;
  const { agility, shadowRx } = culture.physics;
  const halfSpacing = 8.75;
  const media =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  const sp = {
    bodyX: { x: 0, v: 0 },
    bodyY: { x: 0, v: 0 },
    rot: { x: 0, v: 0 },
    sq: { x: 0, v: 0 },
    gazeX: { x: 0, v: 0 },
    gazeY: { x: 0, v: 0 },
    lidL: { x: 1, v: 0 },
    lidR: { x: 1, v: 0 },
    eyeScale: { x: 1, v: 0 },
    secondary: { x: 0, v: 0 },
  };

  let curState = initial.state;
  let curProp = initial.prop;
  let prevProp: LivingCultureProp | null = null;
  let animated = initial.animated;
  let trackCursor = initial.trackCursor;
  let externalGaze = initial.externalGaze;
  let hovered = false;
  let visible = true;
  let stateStart = typeof performance !== "undefined" ? performance.now() : 0;
  let pokeStart: number | null = null;
  let pokeDir = 1;
  let nextBlinkAt = stateStart + 1500 + ((culture.phaseSeed * 317) % 2300);
  let blinkStartAt = 0;
  let blinkEndAt = 0;

  function applyShadow() {
    if (!shadowNode) return;
    const lift = Math.max(-16, Math.min(8, sp.bodyY.x));
    const scale = Math.max(0.54, Math.min(1.24, 1 + lift * 0.028 + sp.sq.x * 0.34));
    const opacity = Math.max(0.035, Math.min(0.14, 0.095 + lift * 0.004 + sp.sq.x * 0.04));
    shadowNode.setAttribute("cx", (50 + sp.bodyX.x * 0.55).toFixed(1));
    shadowNode.setAttribute("rx", (shadowRx * scale).toFixed(1));
    shadowNode.setAttribute("ry", (3.2 * Math.sqrt(scale)).toFixed(2));
    shadowNode.setAttribute("fill-opacity", opacity.toFixed(3));
  }

  function applyPose(breath: number, wave: number, eyeMode: EyeMode) {
    contour.setAttribute(
      "d",
      livingCultureContourPath(culture.form, breath, wave, sp.sq.x, sp.secondary.x),
    );
    const sx = 1 + sp.sq.x * 0.14;
    const sy = 1 / sx;
    body.setAttribute(
      "transform",
      `translate(50 56) translate(${sp.bodyX.x.toFixed(2)} ${sp.bodyY.x.toFixed(2)}) rotate(${sp.rot.x.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-50 -56)`,
    );
    const esc = Math.max(0.86, Math.min(1.18, sp.eyeScale.x));
    const lidLY = Math.max(0.06, Math.min(1.18, sp.lidL.x)) * esc;
    const lidRY = Math.max(0.06, Math.min(1.18, sp.lidR.x)) * esc;
    const gx = sp.gazeX.x;
    const gy = sp.gazeY.x;
    leftEye.setAttribute(
      "transform",
      `translate(${(ex - halfSpacing + gx).toFixed(2)} ${(ey + gy).toFixed(2)}) scale(${esc.toFixed(3)} ${lidLY.toFixed(3)})`,
    );
    rightEye.setAttribute(
      "transform",
      `translate(${(ex + halfSpacing + gx).toFixed(2)} ${(ey + gy).toFixed(2)}) scale(${esc.toFixed(3)} ${lidRY.toFixed(3)})`,
    );
    eyes.dataset.eyeMode = eyeMode;
    applyShadow();
  }

  function applyStaticPose(state: LivingCultureState, prop: LivingCultureProp | null) {
    const pose = STATIC_POSES[state];
    sp.bodyX.x = 0;
    sp.bodyY.x = pose.bodyY;
    sp.rot.x = pose.rot;
    sp.sq.x = pose.sq;
    sp.gazeX.x = pose.gazeX;
    sp.gazeY.x = pose.gazeY;
    sp.lidL.x = pose.lidL;
    sp.lidR.x = pose.lidR;
    sp.eyeScale.x = prop === "bolt" ? 1.14 : 1;
    sp.secondary.x = 0;
    applyPose(0, 0, resolveStaticEyeMode(state, prop));
    applyObjectDomTransform(objNode, prop, {
      opacity: prop ? 1 : 0,
      dx: 0,
      dy: 0,
      rot: 0,
      scale: 1,
    });
    if (propSlots.length > 0) {
      applyPropSpecsToDom(propSlots, computeStaticPropSpecs(state, prop), propCache);
    }
  }

  function nextBlinkLids(now: number, t: number): readonly [number, number] {
    if (curState === "done" || curState === "blocked" || curProp === "zzz" || curProp === "heart") {
      return [1, 1];
    }
    if (now >= nextBlinkAt) {
      blinkStartAt = now;
      blinkEndAt = now + 130;
      const isDouble = Math.sin(t * 7.3) > 0.52;
      nextBlinkAt = now + (isDouble ? 245 : 2500 + ((culture.phaseSeed * 137 + now * 0.3) % 2700));
    }
    if (now < blinkEndAt) {
      return [0.08, now >= blinkStartAt + 14 ? 0.08 : 0.45];
    }
    return [1, 1];
  }

  let lastStepAt = 0;
  let settledIdleMode: "calm" | "subtle" | null = null;

  function setIdleBreath(mode: "calm" | "subtle" | null) {
    if (mode) {
      if (svg.dataset.idleBreath !== mode) svg.dataset.idleBreath = mode;
    } else if ("idleBreath" in svg.dataset) {
      delete svg.dataset.idleBreath;
    }
    settledIdleMode = mode;
  }

  function axisSettled(axis: SpringAxis, target: number, posEps: number, velEps: number): boolean {
    return Math.abs(axis.x - target) <= posEps && Math.abs(axis.v) <= velEps;
  }

  function isSpringsAtPose(state: LivingCultureState, prop: LivingCultureProp | null): boolean {
    const pose = STATIC_POSES[state];
    const targetEyeScale = prop === "bolt" ? 1.14 : 1;
    return (
      axisSettled(sp.bodyX, 0, 0.08, 0.08) &&
      axisSettled(sp.bodyY, pose.bodyY, 0.08, 0.08) &&
      axisSettled(sp.rot, pose.rot, 0.12, 0.12) &&
      axisSettled(sp.sq, pose.sq, 0.015, 0.02) &&
      axisSettled(sp.gazeX, pose.gazeX, 0.08, 0.08) &&
      axisSettled(sp.gazeY, pose.gazeY, 0.08, 0.08) &&
      axisSettled(sp.lidL, pose.lidL, 0.02, 0.04) &&
      axisSettled(sp.lidR, pose.lidR, 0.02, 0.04) &&
      axisSettled(sp.eyeScale, targetEyeScale, 0.02, 0.04) &&
      axisSettled(sp.secondary, 0, 0.03, 0.04)
    );
  }

  function calmIdleMode(now: number, elapsed: number): "calm" | "subtle" | null {
    if (hovered || trackCursor || externalGaze !== null || pokeStart !== null) return null;
    if (now < blinkEndAt) return null;
    if (curState === "ready" && curProp === null) return "calm";
    if (curState === "done" && (curProp === null || curProp === "medal") && elapsed > 1.8) {
      return "calm";
    }
    if (curState === "blocked" && curProp === null && elapsed > 0.95) return "subtle";
    return null;
  }

  function staticPoseTarget(state: LivingCultureState, prop: LivingCultureProp | null): PoseTarget {
    const pose = STATIC_POSES[state];
    return {
      tx: 0,
      ty: pose.bodyY,
      trot: pose.rot,
      tsq: pose.sq,
      tgx: pose.gazeX,
      tgy: pose.gazeY,
      lidL: pose.lidL,
      lidR: pose.lidR,
      eyeScale: prop === "bolt" ? 1.14 : 1,
      breath: 0,
      wave: 0,
      eyeMode: resolveStaticEyeMode(state, prop),
    };
  }

  function advanceSprings(target: PoseTarget, stepDt: number) {
    const k = agility;
    const damp = Math.sqrt(k);
    stepAxis(sp.bodyX, target.tx, 155 * k, 18 * damp, stepDt);
    stepAxis(sp.bodyY, target.ty, 190 * k, 18 * damp, stepDt);
    stepAxis(sp.rot, target.trot, 145 * k, 16.5 * damp, stepDt);
    stepAxis(sp.sq, target.tsq, 235 * k, 19.5 * damp, stepDt);
    stepAxis(sp.gazeX, target.tgx, 145, 17, stepDt);
    stepAxis(sp.gazeY, target.tgy, 145, 17, stepDt);
    stepAxis(sp.lidL, target.lidL, 500, 29, stepDt);
    stepAxis(sp.lidR, target.lidR, 500, 29, stepDt);
    stepAxis(sp.eyeScale, target.eyeScale, 240, 22, stepDt);
    const secTarget = Math.max(-1.2, Math.min(1.2, -sp.bodyX.v * 0.035 - sp.rot.v * 0.015));
    stepAxis(sp.secondary, secTarget, 85, 10.5, stepDt);
  }

  function syncPropsDom(now: number, elapsed: number, t: number, pokeElapsed: number | null) {
    if (objNode) {
      applyObjectDomTransform(
        objNode,
        curProp,
        computeObjectMotion(curProp, curState, elapsed, t, culture.phaseSeed),
      );
    }
    if (propSlots.length === 0) return;
    const specs = computeAnimatedPropSpecs(
      curState,
      curProp,
      prevProp,
      elapsed,
      now,
      culture.phaseSeed,
      pokeElapsed,
    );
    applyPropSpecsToDom(propSlots, specs, propCache);
  }

  function resolveStepTarget(
    now: number,
    elapsed: number,
    t: number,
    idleMode: "calm" | "subtle" | null,
  ): PoseTarget {
    if (idleMode !== null) return staticPoseTarget(curState, curProp);
    const [blinkL, blinkR] = nextBlinkLids(now, t);
    const activeTarget = computePoseTarget(curState, curProp, culture, t, elapsed, blinkL, blinkR);
    applyGazeOverrides(activeTarget, curState, curProp, externalGaze, trackCursor || hovered, svg);
    return activeTarget;
  }

  function settleToIdle(idleMode: "calm" | "subtle") {
    if (settledIdleMode !== idleMode) {
      applyStaticPose(curState, curProp);
      setIdleBreath(idleMode);
    }
    activeInstances.delete(instance);
    detachGlobalListenersIfIdle();
    lastStepAt = 0;
  }

  const instance: CulturePlaybackInstance = {
    step(now, dt) {
      if (!visible || isDocumentHidden() || isPlaybackPaused()) {
        setIdleBreath(null);
        return false;
      }
      const elapsed = Math.max(0, (now - stateStart) / 1000);
      const pokeElapsed = pokeStart === null ? null : Math.max(0, (now - pokeStart) / 1000);
      if (pokeElapsed !== null && pokeElapsed >= 0.36) pokeStart = null;
      const idleMode = calmIdleMode(now, elapsed);
      if (idleMode !== null && isSpringsAtPose(curState, curProp)) {
        settleToIdle(idleMode);
        return false;
      }
      setIdleBreath(null);
      const stepDt = lastStepAt > 0 ? Math.min(0.05, Math.max(dt, (now - lastStepAt) / 1000)) : dt;
      lastStepAt = now;

      const t = (now + culture.phaseSeed * 1000) / 1000;
      const target = resolveStepTarget(now, elapsed, t, idleMode);
      advanceSprings(target, stepDt);
      applyPose(target.breath, target.wave, target.eyeMode);
      syncPropsDom(now, elapsed, t, pokeElapsed);
      return true;
    },
  };

  function wakeInstance() {
    if (!animated || media?.matches || !visible) return;
    activeInstances.add(instance);
    attachGlobalListeners();
    wakeScheduler();
  }

  function syncMembership() {
    if (animated && !media?.matches) {
      if (visible) wakeInstance();
      else {
        setIdleBreath(null);
        activeInstances.delete(instance);
        detachGlobalListenersIfIdle();
      }
    } else {
      setIdleBreath(null);
      activeInstances.delete(instance);
      detachGlobalListenersIfIdle();
    }
  }

  const onReducedMotionChange = () => {
    if (media?.matches) {
      setIdleBreath(null);
      applyStaticPose(curState, curProp);
    }
    syncMembership();
  };
  media?.addEventListener("change", onReducedMotionChange);

  const observer =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = entry ? entry.isIntersecting : true;
          if (!visible) {
            setIdleBreath(null);
            activeInstances.delete(instance);
            detachGlobalListenersIfIdle();
          } else if (animated && !media?.matches) {
            wakeInstance();
          }
        });
  observer?.observe(svg);

  if (!animated || media?.matches) {
    setIdleBreath(null);
    applyStaticPose(curState, curProp);
  }
  syncMembership();

  function isPlaybackPaused(): boolean {
    return !animated || Boolean(media?.matches);
  }

  function applyTransition(nextState: LivingCultureState, nextProp: LivingCultureProp | null) {
    setIdleBreath(null);
    prevProp = curProp;
    curState = nextState;
    curProp = nextProp;
    stateStart = typeof performance !== "undefined" ? performance.now() : 0;
    sp.sq.v += nextState === "done" ? 3.8 : 2.3;
  }

  return {
    update(next) {
      const changed = next.state !== curState || next.prop !== curProp;
      const wasAnimated = animated;
      animated = next.animated;
      trackCursor = next.trackCursor;
      externalGaze = next.externalGaze;
      if (changed) applyTransition(next.state, next.prop);
      if (isPlaybackPaused() && (changed || wasAnimated)) {
        setIdleBreath(null);
        applyStaticPose(curState, curProp);
      }
      syncMembership();
    },
    poke(strength = 1) {
      if (isPlaybackPaused()) return;
      setIdleBreath(null);
      pokeDir = -pokeDir;
      sp.sq.v += 4.2 * strength;
      sp.bodyY.v -= 26 * strength;
      sp.rot.v += pokeDir * 48 * strength;
      sp.eyeScale.v += 2.6 * strength;
      sp.secondary.v -= pokeDir * 6.5 * strength;
      pokeStart = typeof performance !== "undefined" ? performance.now() : 0;
      wakeInstance();
    },
    setHovered(flag) {
      hovered = flag;
      if (flag && !isPlaybackPaused()) {
        setIdleBreath(null);
        sp.sq.v += 1.8;
        sp.eyeScale.v += 0.9;
        wakeInstance();
      }
    },
    dispose() {
      setIdleBreath(null);
      observer?.disconnect();
      media?.removeEventListener("change", onReducedMotionChange);
      activeInstances.delete(instance);
      detachGlobalListenersIfIdle();
    },
  };
}
