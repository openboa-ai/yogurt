export type LivingCultureForm =
  | "arch"
  | "pear"
  | "dome"
  | "drop"
  | "mound"
  | "puff"
  | "cloud"
  | "sprout"
  | "pebble"
  | "clover"
  | "ghost"
  | "star";

export type LivingCulturePigment =
  | "sage"
  | "ochre"
  | "coral"
  | "teal"
  | "violet"
  | "rose"
  | "sky"
  | "moss";

export type LivingCultureState = "ready" | "thinking" | "working" | "waiting" | "blocked" | "done";

export const LIVING_CULTURE_FORMS: readonly LivingCultureForm[] = [
  "arch",
  "pear",
  "dome",
  "drop",
  "mound",
  "puff",
  "cloud",
  "sprout",
  "pebble",
  "clover",
  "ghost",
  "star",
] as const;

export const LIVING_CULTURE_PIGMENTS: readonly LivingCulturePigment[] = [
  "sage",
  "ochre",
  "coral",
  "teal",
  "violet",
  "rose",
  "sky",
  "moss",
] as const;

export const LIVING_CULTURE_PIGMENT_VARS: Record<LivingCulturePigment, string> = {
  sage: "var(--boa-color-sage-400)",
  ochre: "var(--boa-color-ochre-400)",
  coral: "var(--boa-color-terracotta-300)",
  teal: "var(--boa-color-teal-400)",
  violet: "var(--boa-color-violet-300)",
  rose: "var(--boa-color-rose-300)",
  sky: "var(--boa-color-blue-300)",
  moss: "var(--boa-color-lime-300)",
};

export const LIVING_CULTURE_EYE_CENTERS: Record<LivingCultureForm, readonly [number, number]> = {
  arch: [50, 49],
  pear: [49, 55],
  dome: [51, 52],
  drop: [50, 56],
  mound: [50, 58],
  puff: [50, 51],
  cloud: [50, 55],
  sprout: [50, 56],
  pebble: [49, 52],
  clover: [50, 52],
  ghost: [50, 47],
  star: [50, 54],
};

export interface FormPhysicsProfile {
  /** Spring stiffness multiplier (higher = snappier/lighter; lower = heavier/plush). */
  readonly agility: number;
  /** Natural hover buoyancy (higher for cloud, ghost, star; lower for mound, pebble). */
  readonly buoyancy: number;
  /** Squash/stretch elasticity factor. */
  readonly elasticity: number;
  /** Ground contact shadow base horizontal radius in viewBox units. */
  readonly shadowRx: number;
}

export const LIVING_CULTURE_PHYSICS: Record<LivingCultureForm, FormPhysicsProfile> = {
  arch: { agility: 1.0, buoyancy: 1.0, elasticity: 1.0, shadowRx: 24 },
  pear: { agility: 0.94, buoyancy: 0.85, elasticity: 1.08, shadowRx: 26 },
  dome: { agility: 0.92, buoyancy: 0.82, elasticity: 0.96, shadowRx: 27 },
  drop: { agility: 1.08, buoyancy: 1.06, elasticity: 1.15, shadowRx: 22 },
  mound: { agility: 0.84, buoyancy: 0.7, elasticity: 1.12, shadowRx: 30 },
  puff: { agility: 0.96, buoyancy: 0.98, elasticity: 1.1, shadowRx: 26 },
  cloud: { agility: 1.06, buoyancy: 1.32, elasticity: 1.06, shadowRx: 25 },
  sprout: { agility: 1.12, buoyancy: 1.05, elasticity: 1.12, shadowRx: 24 },
  pebble: { agility: 0.88, buoyancy: 0.76, elasticity: 0.92, shadowRx: 27 },
  clover: { agility: 1.04, buoyancy: 1.12, elasticity: 1.08, shadowRx: 24 },
  ghost: { agility: 1.1, buoyancy: 1.4, elasticity: 1.04, shadowRx: 21 },
  star: { agility: 1.15, buoyancy: 1.24, elasticity: 1.14, shadowRx: 23 },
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
  readonly physics: FormPhysicsProfile;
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
    physics: LIVING_CULTURE_PHYSICS[form],
    phaseSeed,
  };
}

function f(value: number): string {
  return value.toFixed(2);
}

function clampDrag(value: number): number {
  return Math.max(-1.4, Math.min(1.4, value));
}

function starPillowPath(breath: number, wave: number, squash: number, drag: number): string {
  const cx = 50;
  const cy = 53 + squash * 3.5;
  const rx = 1 + squash * 0.085 + breath * 0.025;
  const ry = 1 - squash * 0.095 + breath * 0.025;
  const rOuter = 38.5 + breath * 0.6;
  const rInner = 27.5 - squash * 1.1;
  const points: readonly [number, number][] = Array.from({ length: 10 }, (_, idx) => {
    const isTip = idx % 2 === 0;
    const angle =
      -Math.PI / 2 + (idx * Math.PI) / 5 + wave * 0.024 + (isTip ? drag * 0.045 : -drag * 0.015);
    const radius = isTip ? rOuter + (idx === 0 ? -drag * 1.1 : 0) : rInner;
    return [cx + Math.cos(angle) * radius * rx, cy + Math.sin(angle) * radius * ry];
  });
  let d = "";
  const count = points.length;
  for (let i = 0; i < count; i += 1) {
    const p0 = points[(i - 1 + count) % count] ?? [50, 50];
    const p1 = points[i] ?? [50, 50];
    const p2 = points[(i + 1) % count] ?? [50, 50];
    const m1x = (p0[0] + p1[0]) / 2;
    const m1y = (p0[1] + p1[1]) / 2;
    const m2x = (p1[0] + p2[0]) / 2;
    const m2y = (p1[1] + p2[1]) / 2;
    if (i === 0) d += `M ${f(m1x)} ${f(m1y)}`;
    d += ` Q ${f(p1[0])} ${f(p1[1])}, ${f(m2x)} ${f(m2y)}`;
  }
  return `${d} Z`;
}

export function livingCultureContourPath(
  form: LivingCultureForm,
  breath: number,
  wave: number,
  squash: number,
  secondary = 0,
): string {
  const drag = clampDrag(secondary);
  switch (form) {
    case "arch": {
      const ty = 15 + squash * 5 - breath * 1.4;
      const topX = 50 + drag * 2.2;
      const lw = 15 - squash * 3 - breath * 0.8;
      const rw = 85 + squash * 3 + breath * 0.8;
      const fl = 87 + wave * 1.4;
      const fr = 87 - wave * 1.4;
      const dip = 79.5 + breath * 0.8;
      return `M ${f(topX)} ${f(ty)} C ${f(topX + 20)} ${f(ty)}, ${f(rw - 3)} 28, ${f(rw + 1)} 50 C ${f(rw + 3)} 68, ${f(rw + 1)} 84, 74 ${f(fr)} C 64 ${f(fr + 3)}, 57 ${f(dip)}, 49 ${f(dip)} C 40 ${f(dip)}, 34 ${f(fl + 3)}, 24 ${f(fl)} C ${f(lw - 1)} 84, ${f(lw - 2)} 66, ${f(lw + 1)} 48 C ${f(lw + 4)} 26, ${f(topX - 20)} ${f(ty)}, ${f(topX)} ${f(ty)} Z`;
    }
    case "pear": {
      const ty = 16 + squash * 5.2 - breath * 1.5;
      const topX = 52 + drag * 2.6;
      const lw = 12 - squash * 3.2 - breath * 0.9;
      const rw = 88 + squash * 3 + breath * 0.9;
      const fl = 87 + wave * 1.3;
      const fr = 86.5 - wave * 1.3;
      const dip = 82 + breath * 0.7;
      return `M ${f(topX)} ${f(ty)} C ${f(topX + 16)} ${f(ty)}, 77 27, 81 44 C 85 59, ${f(rw + 2)} 75, 81 ${f(fr)} C 74 ${f(fr + 4)}, 61 ${f(dip)}, 51 ${f(dip)} C 41 ${f(dip)}, 27 ${f(fl + 4)}, 19 ${f(fl)} C ${f(lw - 1)} 77, ${f(lw + 2)} 61, 20 45 C 26 27, ${f(topX - 16)} ${f(ty)}, ${f(topX)} ${f(ty)} Z`;
    }
    case "dome": {
      const ty = 19 + squash * 5 - breath * 1.4;
      const topX = 50 + drag * 1.8;
      const lw = 13 - squash * 3 - breath * 0.8;
      const rw = 87 + squash * 3 + breath * 0.8;
      const fl = 86 + wave * 1.2;
      const fr = 86 - wave * 1.2;
      const dip = 84 + breath * 0.7;
      return `M ${f(topX)} ${f(ty)} C ${f(topX + 21)} ${f(ty)}, ${f(rw - 1)} 33, ${f(rw + 1)} 56 C ${f(rw + 2)} 74, ${f(rw - 2)} 85, 76 ${f(fr)} C 66 ${f(fr + 2.2)}, 58 ${f(dip)}, 50 ${f(dip)} C 42 ${f(dip)}, 34 ${f(fl + 2.2)}, 24 ${f(fl)} C ${f(lw + 2)} 85, ${f(lw - 2)} 74, ${f(lw - 1)} 56 C ${f(lw + 1)} 33, ${f(topX - 21)} ${f(ty)}, ${f(topX)} ${f(ty)} Z`;
    }
    case "drop": {
      const ty = 13 + squash * 5.2 - breath * 1.6;
      const apexX = 50 + drag * 3.4;
      const lw = 14 - squash * 3 - breath * 0.9;
      const rw = 86 + squash * 3 + breath * 0.9;
      const fl = 88 + wave * 1.3;
      const fr = 88 - wave * 1.3;
      return `M ${f(apexX)} ${f(ty)} C ${f(apexX + 12)} ${f(ty + 4)}, 76 29, ${f(rw)} 54 C ${f(rw + 3)} 73, 76 89, 50 ${f((fl + fr) / 2)} C 24 89, ${f(lw - 3)} 73, ${f(lw)} 54 C 24 29, ${f(apexX - 12)} ${f(ty + 4)}, ${f(apexX)} ${f(ty)} Z`;
    }
    case "mound": {
      const ty = 24 + squash * 4.8 - breath * 1.4;
      const topX = 50 + drag * 1.6;
      const lw = 10 - squash * 3.2 - breath * 0.9;
      const rw = 90 + squash * 3.2 + breath * 0.9;
      const fl = 87 + wave * 1.1;
      const fr = 87 - wave * 1.1;
      const dip = 85.5 + breath * 0.5;
      return `M ${f(topX)} ${f(ty)} C ${f(topX + 19)} ${f(ty)}, 82 36, ${f(rw)} 62 C ${f(rw + 3)} 77, 86 ${f(fr + 2)}, 77 ${f(fr)} C 67 ${f(dip + 2)}, 59 ${f(dip)}, 50 ${f(dip)} C 41 ${f(dip)}, 33 ${f(dip + 2)}, 23 ${f(fl)} C 14 ${f(fl + 2)}, ${f(lw - 3)} 77, ${f(lw)} 62 C 18 36, ${f(topX - 19)} ${f(ty)}, ${f(topX)} ${f(ty)} Z`;
    }
    case "puff": {
      const ty = 17 + squash * 4.8 - breath * 1.3;
      const topX = 50 + drag * 2.0;
      const lw = 14 - squash * 3 - breath * 0.8;
      const rw = 86 + squash * 3 + breath * 0.8;
      const fl = 85.5 + wave * 1.2;
      const fr = 85.5 - wave * 1.2;
      return `M ${f(topX)} ${f(ty)} C ${f(topX + 25)} ${f(ty)}, ${f(rw + 2)} 21, ${f(rw + 1)} 50 C ${f(rw + 2)} 79, 76 ${f(fr + 2)}, 50 ${f((fl + fr) / 2 + 1)} C 24 ${f(fl + 2)}, ${f(lw - 2)} 79, ${f(lw - 1)} 50 C ${f(lw - 2)} 21, ${f(topX - 25)} ${f(ty)}, ${f(topX)} ${f(ty)} Z`;
    }
    case "cloud": {
      const ty = 17 + squash * 4.6 - breath * 1.4;
      const sideY = 30 + squash * 4 - breath * 0.9;
      const leftLift = wave * 1.4 + drag * 1.6;
      const rightLift = -wave * 1.4 - drag * 1.6;
      const lw = 12 - squash * 3 - breath * 0.8;
      const rw = 88 + squash * 3 + breath * 0.8;
      const base = 85 + breath * 0.5;
      const w = wave * 1.3;
      return `M ${f(50 + drag * 1.8)} ${f(ty)} C 63 ${f(ty)}, 70 ${f(sideY - 4 + rightLift)}, 72 ${f(sideY + 2 + rightLift * 0.5)} C 82 ${f(sideY + 1 + rightLift)}, ${f(rw + 2)} 44, ${f(rw)} 59 C ${f(rw + 1)} 76, 78 ${f(base - w)}, 66 ${f(base - w)} C 58 ${f(base + 1)}, 42 ${f(base + 1)}, 34 ${f(base + w)} C 22 ${f(base + w)}, ${f(lw - 1)} 76, ${f(lw)} 59 C ${f(lw - 2)} 44, 18 ${f(sideY + 1 + leftLift)}, 28 ${f(sideY + 2 + leftLift * 0.5)} C 30 ${f(sideY - 4 + leftLift)}, 37 ${f(ty)}, ${f(50 + drag * 1.8)} ${f(ty)} Z`;
    }
    case "sprout": {
      const ty = 24 + squash * 4.6 - breath * 1.2;
      const tipX = 63 + wave * 2.2 + drag * 4.8;
      const tipY = 11 + squash * 4.2 - breath * 1.6 + Math.abs(drag) * 1.6;
      const lw = 14 - squash * 3 - breath * 0.9;
      const rw = 86 + squash * 3 + breath * 0.9;
      const base = 87 + breath * 0.5;
      return `M 47 ${f(ty)} C ${f(45 + drag * 1.4)} ${f(tipY + 2)}, ${f(55 + drag * 2.6)} ${f(tipY - 2)}, ${f(tipX)} ${f(tipY + 3)} C ${f(tipX + 3)} ${f(tipY + 10)}, ${f(57 + drag * 1.2)} ${f(ty + 1)}, 56 ${f(ty + 2)} C 74 ${f(ty + 4)}, ${f(rw + 1)} 41, ${f(rw)} 61 C ${f(rw - 1)} 79, 73 ${f(base)}, 50 ${f(base + 1)} C 27 ${f(base)}, ${f(lw + 1)} 79, ${f(lw)} 61 C ${f(lw - 1)} 40, 29 ${f(ty + 2)}, 47 ${f(ty)} Z`;
    }
    case "pebble": {
      const ty = 17 + squash * 4.8 - breath * 1.3;
      const lw = 13 - squash * 3 - breath * 0.8;
      const rw = 88 + squash * 3 + breath * 0.8;
      const w = wave * 1.3;
      return `M ${f(38 + drag * 2.0)} ${f(ty)} C ${f(57 + drag * 1.6)} ${f(ty - 1)}, 78 24, ${f(rw - 2)} 44 C ${f(rw + 4)} 64, 82 ${f(85 - w)}, 59 ${f(87 - w * 0.5)} C 35 ${f(89 + w * 0.5)}, ${f(lw + 2)} 82, ${f(lw)} 60 C ${f(lw - 2)} 37, 21 ${f(ty + 2)}, ${f(38 + drag * 2.0)} ${f(ty)} Z`;
    }
    case "clover": {
      const ty = 21 + squash * 4.2 - breath * 1.2;
      const lw = 15 - squash * 2.8 - breath * 0.8;
      const rw = 85 + squash * 2.8 + breath * 0.8;
      const by = 84 + breath * 0.6;
      const w = wave * 1.3 + drag * 1.1;
      return `M 50 ${f(ty + 5)} C ${f(58 + drag)} ${f(ty - 8)}, 85 ${f(ty - 4)}, ${f(rw)} ${f(37 - drag)} C ${f(rw + 3)} 46, ${f(rw - 5)} 49, ${f(rw - 4)} 53 C ${f(rw + 4)} 61, ${f(rw + 1)} ${f(by + 2 - w)}, 66 ${f(by + 3 - w)} C 56 ${f(by + 3)}, 54 ${f(by - 4)}, 50 ${f(by - 4)} C 46 ${f(by - 4)}, 44 ${f(by + 3)}, 34 ${f(by + 3 + w)} C ${f(lw - 1)} ${f(by + 2 + w)}, ${f(lw - 4)} 61, ${f(lw + 4)} 53 C ${f(lw + 5)} 49, ${f(lw - 3)} 46, ${f(lw)} ${f(37 + drag)} C 15 ${f(ty - 4)}, ${f(42 + drag)} ${f(ty - 8)}, 50 ${f(ty + 5)} Z`;
    }
    case "ghost": {
      const ty = 15 + squash * 4.8 - breath * 1.4;
      const lw = 16 - squash * 2.8 - breath * 0.8;
      const rw = 84 + squash * 2.8 + breath * 0.8;
      const hem = 85.5;
      const dip = 76.5 + breath * 0.6;
      const w1 = wave * 2.2 + drag * 1.4;
      const w2 = Math.cos(wave * 1.6) * 1.8 - drag * 1.1;
      const hemShift = drag * 2.6;
      return `M ${f(50 + drag * 1.4)} ${f(ty)} C 71 ${f(ty)}, ${f(rw)} 28, ${f(rw)} 50 L ${f(rw + 1 - hemShift * 0.4)} ${f(hem - 6 - w1)} C ${f(rw + 1 - hemShift * 0.5)} ${f(hem + 2 - w1)}, ${f(76 - hemShift * 0.5)} ${f(hem + 3 - w1)}, ${f(70 - hemShift * 0.4)} ${f(dip)} C ${f(64 - hemShift * 0.3)} ${f(dip - 1)}, ${f(59 - hemShift * 0.2)} ${f(hem + 2 + w2)}, ${f(50 - hemShift * 0.2)} ${f(hem + 2 + w2)} C ${f(41 - hemShift * 0.2)} ${f(hem + 2 - w2)}, ${f(36 - hemShift * 0.3)} ${f(dip - 1)}, ${f(30 - hemShift * 0.4)} ${f(dip)} C ${f(24 - hemShift * 0.5)} ${f(hem + 3 + w1)}, ${f(lw - 1 - hemShift * 0.5)} ${f(hem + 2 + w1)}, ${f(lw - 1 - hemShift * 0.4)} ${f(hem - 6 + w1)} L ${f(lw)} 50 C ${f(lw)} 28, 29 ${f(ty)}, ${f(50 + drag * 1.4)} ${f(ty)} Z`;
    }
    case "star":
      return starPillowPath(breath, wave, squash, drag);
  }
}
