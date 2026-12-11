export type LivingCultureForm = "arch" | "pear" | "dome" | "drop" | "mound" | "puff";
export type LivingCulturePigment = "sage" | "ochre" | "coral" | "teal" | "violet" | "rose";
export type LivingCultureState = "ready" | "thinking" | "working" | "waiting" | "blocked" | "done";

export const LIVING_CULTURE_FORMS: readonly LivingCultureForm[] = [
  "arch",
  "pear",
  "dome",
  "drop",
  "mound",
  "puff",
] as const;

export const LIVING_CULTURE_PIGMENTS: readonly LivingCulturePigment[] = [
  "sage",
  "ochre",
  "coral",
  "teal",
  "violet",
  "rose",
] as const;

export const LIVING_CULTURE_PIGMENT_VARS: Record<LivingCulturePigment, string> = {
  sage: "var(--boa-color-sage-400)",
  ochre: "var(--boa-color-ochre-400)",
  coral: "var(--boa-color-terracotta-300)",
  teal: "var(--boa-color-teal-400)",
  violet: "var(--boa-color-violet-300)",
  rose: "var(--boa-color-rose-300)",
};

export const LIVING_CULTURE_EYE_CENTERS: Record<LivingCultureForm, readonly [number, number]> = {
  arch: [50, 49],
  pear: [49, 53],
  dome: [51, 50],
  drop: [50, 48],
  mound: [50, 56],
  puff: [49, 51],
};

export const LIVING_CULTURE_STATE_LABELS: Record<LivingCultureState, string> = {
  ready: "Ready",
  thinking: "Thinking",
  working: "Working",
  waiting: "Waiting for input",
  blocked: "Blocked",
  done: "Finished",
};

export interface ResolvedLivingCulture {
  readonly form: LivingCultureForm;
  readonly pigment: LivingCulturePigment;
  readonly eyeCenter: readonly [number, number];
  readonly phaseSeed: number;
}

function hashFnv1a(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function resolveLivingCulture(
  seed: string,
  overrides?: { form?: LivingCultureForm; pigment?: LivingCulturePigment },
): ResolvedLivingCulture {
  const digest = hashFnv1a(seed || "culture");
  const formIndex = digest % LIVING_CULTURE_FORMS.length;
  const pigmentIndex =
    Math.floor(digest / LIVING_CULTURE_FORMS.length) % LIVING_CULTURE_PIGMENTS.length;
  const form = overrides?.form ?? LIVING_CULTURE_FORMS[formIndex] ?? "arch";
  const pigment = overrides?.pigment ?? LIVING_CULTURE_PIGMENTS[pigmentIndex] ?? "sage";
  const phaseSeed = (digest % 997) / 100;
  return {
    form,
    pigment,
    eyeCenter: LIVING_CULTURE_EYE_CENTERS[form],
    phaseSeed,
  };
}

export function livingCultureContourPath(
  form: LivingCultureForm,
  breath: number,
  wave: number,
  squash: number,
): string {
  switch (form) {
    case "arch": {
      const ty = 15 + squash * 5 - breath * 1.4;
      const lw = 15 - squash * 3 - breath * 0.8;
      const rw = 85 + squash * 3 + breath * 0.8;
      const fl = 87 + wave * 1.4;
      const fr = 87 - wave * 1.4;
      const dip = 79.5 + breath * 0.8;
      return `M 50 ${ty.toFixed(2)} C 70 ${ty.toFixed(2)}, ${(rw - 3).toFixed(2)} 28, ${(rw + 1).toFixed(2)} 50 C ${(rw + 3).toFixed(2)} 68, ${(rw + 1).toFixed(2)} 84, 74 ${fr.toFixed(2)} C 64 ${(fr + 3).toFixed(2)}, 57 ${dip.toFixed(2)}, 49 ${dip.toFixed(2)} C 40 ${dip.toFixed(2)}, 34 ${(fl + 3).toFixed(2)}, 24 ${fl.toFixed(2)} C ${(lw - 1).toFixed(2)} 84, ${(lw - 2).toFixed(2)} 66, ${(lw + 1).toFixed(2)} 48 C ${(lw + 4).toFixed(2)} 26, 30 ${ty.toFixed(2)}, 50 ${ty.toFixed(2)} Z`;
    }
    case "pear": {
      const ty = 16 + squash * 5.2 - breath * 1.5;
      const lw = 12 - squash * 3.2 - breath * 0.9;
      const rw = 88 + squash * 3 + breath * 0.9;
      const fl = 87 + wave * 1.3;
      const fr = 86.5 - wave * 1.3;
      const dip = 82 + breath * 0.7;
      return `M 52 ${ty.toFixed(2)} C 68 ${ty.toFixed(2)}, 77 27, 81 44 C 85 59, ${(rw + 2).toFixed(2)} 75, 81 ${fr.toFixed(2)} C 74 ${(fr + 4).toFixed(2)}, 61 ${dip.toFixed(2)}, 51 ${dip.toFixed(2)} C 41 ${dip.toFixed(2)}, 27 ${(fl + 4).toFixed(2)}, 19 ${fl.toFixed(2)} C ${(lw - 1).toFixed(2)} 77, ${(lw + 2).toFixed(2)} 61, 20 45 C 26 27, 36 ${ty.toFixed(2)}, 52 ${ty.toFixed(2)} Z`;
    }
    case "dome": {
      const ty = 16 + squash * 5 - breath * 1.4;
      const lw = 16 - squash * 3 - breath * 0.8;
      const rw = 84 + squash * 3 + breath * 0.8;
      const fl = 88 + wave * 1.3;
      const fr = 88 - wave * 1.3;
      const dip = 79 + breath * 0.8;
      return `M 51 ${ty.toFixed(2)} C 69 ${ty.toFixed(2)}, ${(rw - 1).toFixed(2)} 28, ${(rw + 2).toFixed(2)} 50 C ${(rw + 4).toFixed(2)} 68, ${(rw + 1).toFixed(2)} 85, 73 ${fr.toFixed(2)} C 64 ${(fr + 3.5).toFixed(2)}, 58 ${dip.toFixed(2)}, 49 ${dip.toFixed(2)} C 40 ${dip.toFixed(2)}, 35 ${(fl + 3.5).toFixed(2)}, 26 ${fl.toFixed(2)} C ${(lw - 1).toFixed(2)} 84, ${(lw - 3).toFixed(2)} 66, ${(lw - 1).toFixed(2)} 48 C ${(lw + 2).toFixed(2)} 27, 33 ${ty.toFixed(2)}, 51 ${ty.toFixed(2)} Z`;
    }
    case "drop": {
      const ty = 15 + squash * 5 - breath * 1.4;
      const lw = 14 - squash * 3 - breath * 0.9;
      const rw = 86 + squash * 3 + breath * 0.9;
      const fl = 88 + wave * 1.5;
      const fr = 88 - wave * 1.5;
      const dip = 77.5 + breath * 0.9;
      return `M 50 ${ty.toFixed(2)} C 72 ${ty.toFixed(2)}, ${(rw + 2).toFixed(2)} 29, ${(rw + 1).toFixed(2)} 50 C ${rw.toFixed(2)} 69, 80 86, 70 ${fr.toFixed(2)} C 62 ${(fr + 3).toFixed(2)}, 57 ${dip.toFixed(2)}, 50 ${dip.toFixed(2)} C 43 ${dip.toFixed(2)}, 38 ${(fl + 3).toFixed(2)}, 30 ${fl.toFixed(2)} C 20 86, ${lw.toFixed(2)} 69, ${(lw - 1).toFixed(2)} 50 C ${(lw - 2).toFixed(2)} 29, 28 ${ty.toFixed(2)}, 50 ${ty.toFixed(2)} Z`;
    }
    case "mound": {
      const ty = 16.5 + squash * 5 - breath * 1.4;
      const lw = 10 - squash * 3.2 - breath * 0.9;
      const rw = 90 + squash * 3.2 + breath * 0.9;
      const fl = 87.5 + wave * 1.1;
      const fr = 87.5 - wave * 1.1;
      const dip = 85.2 + breath * 0.6;
      return `M 50 ${ty.toFixed(2)} C 66 ${ty.toFixed(2)}, 74 28, 79 44 C 85 60, ${(rw + 2).toFixed(2)} 74, 83 ${fr.toFixed(2)} C 76 ${(fr + 3).toFixed(2)}, 61 ${dip.toFixed(2)}, 50 ${dip.toFixed(2)} C 39 ${dip.toFixed(2)}, 24 ${(fl + 3).toFixed(2)}, 17 ${fl.toFixed(2)} C ${(lw - 2).toFixed(2)} 74, 15 60, 21 44 C 26 28, 34 ${ty.toFixed(2)}, 50 ${ty.toFixed(2)} Z`;
    }
    case "puff": {
      const ty = 15.5 + squash * 5 - breath * 1.4;
      const lw = 15 - squash * 3 - breath * 0.8;
      const rw = 85 + squash * 3 + breath * 0.8;
      const fl = 87.5 + wave * 1.3;
      const fr = 87.5 - wave * 1.3;
      const dip = 81 + breath * 0.8;
      return `M 49 ${ty.toFixed(2)} C 67 ${ty.toFixed(2)}, ${(rw - 1).toFixed(2)} 28, ${(rw + 1).toFixed(2)} 49 C ${(rw + 3).toFixed(2)} 68, ${(rw - 1).toFixed(2)} 84, 73 ${fr.toFixed(2)} C 64 ${(fr + 3.5).toFixed(2)}, 57 ${dip.toFixed(2)}, 50 ${dip.toFixed(2)} C 42 ${dip.toFixed(2)}, 35 ${(fl + 3.5).toFixed(2)}, 26 ${fl.toFixed(2)} C ${(lw + 1).toFixed(2)} 84, ${(lw - 2).toFixed(2)} 67, ${(lw + 1).toFixed(2)} 49 C ${(lw + 4).toFixed(2)} 28, 32 ${ty.toFixed(2)}, 49 ${ty.toFixed(2)} Z`;
    }
  }
}

type EyeMode = "round" | "smile" | "cross";

interface PoseTarget {
  tx: number;
  ty: number;
  trot: number;
  tsq: number;
  tgx: number;
  tgy: number;
  lid: number;
  breath: number;
  wave: number;
  eyeMode: EyeMode;
}

function readyPose(t: number, lid: number): PoseTarget {
  const glance = Math.sin(t * 0.55);
  return {
    tx: 0,
    ty: Math.sin(t * 1.65) * 1.1,
    trot: Math.sin(t * 0.9) * 1.2,
    tsq: 0,
    tgx: glance > 0.72 ? 3.2 : glance < -0.78 ? -2.8 : 0,
    tgy: glance > 0.72 ? -0.8 : 0,
    lid,
    breath: Math.sin(t * 1.65) * 0.65,
    wave: Math.sin(t * 1.3) * 0.45,
    eyeMode: "round",
  };
}

function workingPose(t: number, lid: number): PoseTarget {
  const scan = Math.sin(t * 3.1);
  return {
    tx: scan * 2.4,
    ty: Math.abs(Math.sin(t * 6.2)) * 1.3 - 0.8,
    trot: scan * 2.6,
    tsq: Math.sin(t * 6.2) * 0.14,
    tgx: Math.sign(scan) * Math.abs(scan) ** 0.55 * 5.2,
    tgy: 1.6 + Math.cos(t * 3.1) * 0.9,
    lid,
    breath: Math.sin(t * 3.1) * 0.85,
    wave: Math.sin(t * 4.8) * 1.15,
    eyeMode: "round",
  };
}

function thinkingPose(t: number, lid: number): PoseTarget {
  return {
    tx: Math.sin(t * 1.1) * 1.8,
    ty: -2.2 + Math.sin(t * 1.8) * 1.6,
    trot: -3.8 + Math.sin(t * 1.1) * 2.2,
    tsq: -0.1 + Math.sin(t * 1.8) * 0.08,
    tgx: 3.2 + Math.sin(t * 0.85) * 2.2,
    tgy: -4.6 + Math.cos(t * 1.1) * 1.0,
    lid: lid > 0.5 ? 0.88 : lid,
    breath: Math.sin(t * 1.65) * 0.65,
    wave: Math.sin(t * 1.9) * 0.75,
    eyeMode: "round",
  };
}

function waitingPose(t: number, lid: number): PoseTarget {
  const pulse = Math.max(0, Math.sin(t * 2.4));
  return {
    tx: 0,
    ty: -pulse * 2.2,
    trot: Math.sin(t * 1.35) * 2.8,
    tsq: -pulse * 0.14,
    tgx: Math.sin(t * 0.95) * 2.2,
    tgy: -1.4 - pulse * 1.0,
    lid,
    breath: Math.sin(t * 1.65) * 0.65,
    wave: Math.sin(t * 2.4) * 0.7,
    eyeMode: "round",
  };
}

function blockedPose(t: number, elapsed: number): PoseTarget {
  const recoil = elapsed < 0.45 ? Math.sin(elapsed * 28) * Math.exp(-elapsed * 6) * 4.2 : 0;
  return {
    tx: recoil,
    ty: 3.4,
    trot: -2.2 + recoil * 0.6,
    tsq: 0.24,
    tgx: 0,
    tgy: 2.6,
    lid: 1,
    breath: Math.sin(t * 0.85) * 0.25,
    wave: 0,
    eyeMode: "cross",
  };
}

function donePose(t: number, elapsed: number): PoseTarget {
  const eyeMode: EyeMode = elapsed > 0.16 ? "smile" : "round";
  let ty = Math.sin(t * 2.2) * 1.1;
  let tsq = 0;
  let trot = Math.sin(t * 1.5) * 2.2;
  let tgy = -1.2;
  if (elapsed < 0.14) {
    ty = 3.6;
    tsq = 0.42;
    trot = 0;
    tgy = 0;
  } else if (elapsed < 0.44) {
    const progress = (elapsed - 0.14) / 0.3;
    const arc = Math.sin(progress * Math.PI);
    ty = -arc * 10.5;
    tsq = -arc * 0.36;
    trot = Math.sin(progress * Math.PI * 2) * 5;
    tgy = 0;
  }
  return {
    tx: 0,
    ty,
    trot,
    tsq,
    tgx: 0,
    tgy,
    lid: 1,
    breath: Math.sin(t * 1.65) * 0.65,
    wave: Math.sin(t * 2.8) * 0.7,
    eyeMode,
  };
}

function computePoseTarget(
  state: LivingCultureState,
  t: number,
  elapsed: number,
  lid: number,
): PoseTarget {
  switch (state) {
    case "ready":
      return readyPose(t, lid);
    case "working":
      return workingPose(t, lid);
    case "thinking":
      return thinkingPose(t, lid);
    case "waiting":
      return waitingPose(t, lid);
    case "blocked":
      return blockedPose(t, elapsed);
    case "done":
      return donePose(t, elapsed);
  }
}

function applyGazeOverrides(
  target: PoseTarget,
  state: LivingCultureState,
  externalGaze: number | null,
  followPointer: boolean,
  svg: SVGSVGElement,
) {
  if (state === "blocked" || state === "done") return;
  if (externalGaze !== null) {
    target.tgx = externalGaze * 6.8;
    target.tgy = 4.2;
    target.trot = externalGaze * 5.2;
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
  const nx = (dx / dist) * pull;
  const ny = (dy / dist) * pull;
  target.tgx = target.tgx * 0.3 + nx * 5.4;
  target.tgy = target.tgy * 0.3 + ny * 3.8;
  target.trot += nx * 3.2;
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
  if (typeof document !== "undefined" && !document.hidden) {
    wakeScheduler();
  }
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
  const dt = lastTimestamp ? Math.min((now - lastTimestamp) / 1000, 0.04) : 0.016;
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
  { bodyY: number; rot: number; sq: number; gazeX: number; gazeY: number; eyeMode: EyeMode }
> = {
  ready: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, eyeMode: "round" },
  working: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, eyeMode: "round" },
  waiting: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, eyeMode: "round" },
  thinking: { bodyY: 0, rot: -3, sq: 0, gazeX: 3, gazeY: -4, eyeMode: "round" },
  blocked: { bodyY: 2.5, rot: 0, sq: 0.15, gazeX: 0, gazeY: 2, eyeMode: "cross" },
  done: { bodyY: 0, rot: 0, sq: 0, gazeX: 0, gazeY: 0, eyeMode: "smile" },
};

function isDocumentHidden(): boolean {
  return typeof document !== "undefined" && document.hidden;
}

export function bindLivingCulturePlayback(
  svg: SVGSVGElement,
  culture: ResolvedLivingCulture,
  initial: {
    state: LivingCultureState;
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
  if (!bodyNode || !contourNode || !eyeLeft || !eyeRight || !eyesRoot) return undefined;
  const body = bodyNode;
  const contour = contourNode;
  const leftEye = eyeLeft;
  const rightEye = eyeRight;
  const eyes = eyesRoot;

  const [ex, ey] = culture.eyeCenter;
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
    lid: { x: 1, v: 0 },
  };

  let curState = initial.state;
  let animated = initial.animated;
  let trackCursor = initial.trackCursor;
  let externalGaze = initial.externalGaze;
  let hovered = false;
  let visible = true;
  let stateStart = typeof performance !== "undefined" ? performance.now() : 0;
  let nextBlinkAt = stateStart + 1600 + ((culture.phaseSeed * 317) % 2400);
  let blinkEndAt = 0;

  function applyPose(breath: number, wave: number, eyeMode: EyeMode) {
    contour.setAttribute("d", livingCultureContourPath(culture.form, breath, wave, sp.sq.x));
    const sx = 1 + sp.sq.x * 0.14;
    const sy = 1 / sx;
    body.setAttribute(
      "transform",
      `translate(50 56) translate(${sp.bodyX.x.toFixed(2)} ${sp.bodyY.x.toFixed(2)}) rotate(${sp.rot.x.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-50 -56)`,
    );
    const lidY = Math.max(0.06, Math.min(1.18, sp.lid.x));
    const gx = sp.gazeX.x;
    const gy = sp.gazeY.x;
    leftEye.setAttribute(
      "transform",
      `translate(${(ex - halfSpacing + gx).toFixed(2)} ${(ey + gy).toFixed(2)}) scale(1 ${lidY.toFixed(3)})`,
    );
    rightEye.setAttribute(
      "transform",
      `translate(${(ex + halfSpacing + gx).toFixed(2)} ${(ey + gy).toFixed(2)}) scale(1 ${lidY.toFixed(3)})`,
    );
    eyes.dataset.eyeMode = eyeMode;
  }

  function applyStaticPose(state: LivingCultureState) {
    const pose = STATIC_POSES[state];
    sp.bodyX.x = 0;
    sp.bodyY.x = pose.bodyY;
    sp.rot.x = pose.rot;
    sp.sq.x = pose.sq;
    sp.gazeX.x = pose.gazeX;
    sp.gazeY.x = pose.gazeY;
    sp.lid.x = 1;
    applyPose(0, 0, pose.eyeMode);
  }

  function nextBlinkLid(now: number, t: number): number {
    if (curState === "done" || curState === "blocked") return 1;
    if (now >= nextBlinkAt) {
      blinkEndAt = now + 125;
      const isDouble = Math.sin(t * 7.3) > 0.55;
      nextBlinkAt = now + (isDouble ? 240 : 2600 + ((culture.phaseSeed * 137 + now * 0.3) % 2800));
    }
    return now < blinkEndAt ? 0.08 : 1;
  }

  const instance: CulturePlaybackInstance = {
    step(now, dt) {
      if (!visible || isDocumentHidden() || !animated || media?.matches) {
        return false;
      }

      const t = (now + culture.phaseSeed * 1000) / 1000;
      const elapsed = (now - stateStart) / 1000;
      const target = computePoseTarget(curState, t, elapsed, nextBlinkLid(now, t));
      applyGazeOverrides(target, curState, externalGaze, trackCursor || hovered, svg);

      stepAxis(sp.bodyX, target.tx, 150, 18, dt);
      stepAxis(sp.bodyY, target.ty, 180, 18, dt);
      stepAxis(sp.rot, target.trot, 140, 17, dt);
      stepAxis(sp.sq, target.tsq, 220, 20, dt);
      stepAxis(sp.gazeX, target.tgx, 120, 16, dt);
      stepAxis(sp.gazeY, target.tgy, 120, 16, dt);
      stepAxis(sp.lid, target.lid, 480, 28, dt);

      applyPose(target.breath, target.wave, target.eyeMode);
      return true;
    },
  };

  function syncMembership() {
    if (animated && !media?.matches) {
      activeInstances.add(instance);
      attachGlobalListeners();
      if (visible) wakeScheduler();
    } else {
      activeInstances.delete(instance);
      detachGlobalListenersIfIdle();
    }
  }

  const onReducedMotionChange = () => {
    if (media?.matches) {
      applyStaticPose(curState);
    }
    syncMembership();
  };
  media?.addEventListener("change", onReducedMotionChange);

  const observer =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = entry ? entry.isIntersecting : true;
          if (visible && animated && !media?.matches) wakeScheduler();
        });
  observer?.observe(svg);

  if (!animated || media?.matches) {
    applyStaticPose(curState);
  }
  syncMembership();

  return {
    update(next) {
      const stateChanged = next.state !== curState;
      const wasAnimated = animated;
      curState = next.state;
      animated = next.animated;
      trackCursor = next.trackCursor;
      externalGaze = next.externalGaze;
      if (stateChanged) {
        stateStart = typeof performance !== "undefined" ? performance.now() : 0;
        sp.sq.v += next.state === "done" ? 3.5 : 2.2;
      }
      if (!animated || media?.matches) {
        if (stateChanged || wasAnimated) applyStaticPose(curState);
      }
      syncMembership();
    },
    poke(strength = 1) {
      if (!animated || media?.matches) return;
      sp.sq.v += 3.2 * strength;
      sp.bodyY.v -= 18 * strength;
      wakeScheduler();
    },
    setHovered(flag) {
      hovered = flag;
      if (flag && animated && !media?.matches) {
        sp.sq.v += 1.5;
        wakeScheduler();
      }
    },
    dispose() {
      observer?.disconnect();
      media?.removeEventListener("change", onReducedMotionChange);
      activeInstances.delete(instance);
      detachGlobalListenersIfIdle();
    },
  };
}
