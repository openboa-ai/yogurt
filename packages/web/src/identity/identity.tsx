"use client";
import type { agentPresenceLabels } from "./agent-motion-data.js";

import {
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  LivingCultureAvatar,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCulturePropInput,
  type LivingCultureState,
} from "./living-culture.js";
export type AgentColor = LivingCulturePigment;
export type AgentVariant =
  | LivingCultureForm
  | `${LivingCultureForm}-${LivingCulturePigment}`
  | (string & {});
export {
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  LIVING_CULTURE_PROP_LABELS,
  LIVING_CULTURE_PROPS,
  LivingCultureAvatar,
  type LivingCultureAvatarProps,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCultureProp,
  type LivingCulturePropInput,
  type LivingCultureState,
  type ResolvedLivingCulture,
  resolveLivingCulture,
} from "./living-culture.js";
export interface AgentFamilyCombination {
  readonly id: `${LivingCultureForm}-${LivingCulturePigment}`;
  readonly form: LivingCultureForm;
  readonly pigment: LivingCulturePigment;
}

export interface AgentFamily {
  readonly forms: readonly LivingCultureForm[];
  readonly pigments: readonly LivingCulturePigment[];
  readonly combinations: readonly AgentFamilyCombination[];
}

export function getAgentFamily(): AgentFamily {
  return {
    forms: LIVING_CULTURE_FORMS,
    pigments: LIVING_CULTURE_PIGMENTS,
    combinations: LIVING_CULTURE_FORMS.flatMap((form) =>
      LIVING_CULTURE_PIGMENTS.map((pigment) => ({
        id: `${form}-${pigment}` as const,
        form,
        pigment,
      })),
    ),
  };
}
export type GazeState = keyof typeof agentPresenceLabels;

function parseCultureShorthand(input?: string): {
  readonly form?: LivingCultureForm;
  readonly pigment?: LivingCulturePigment;
} {
  if (!input) return {};
  const normalized = input.trim().toLowerCase();
  const matchedForm = LIVING_CULTURE_FORMS.find((item) => item === normalized);
  if (matchedForm) return { form: matchedForm };
  const sep = normalized.indexOf("-");
  if (sep > 0) {
    const f = LIVING_CULTURE_FORMS.find((item) => item === normalized.slice(0, sep));
    const p = LIVING_CULTURE_PIGMENTS.find((item) => item === normalized.slice(sep + 1));
    if (f && p) return { form: f, pigment: p };
  }
  return {};
}

export interface AgentAvatarProps {
  /** Deterministic seed or shorthand (`"arch"`, `"pear-ochre"`, `"planner-01"`). */
  agent?: AgentVariant;
  /** Optional explicit seed override. */
  seed?: string;
  /** Explicit organic living-culture silhouette. */
  form?: LivingCultureForm;
  /** Explicit mineral pigment fill. */
  pigment?: LivingCulturePigment;
  /** Alias for pigment. */
  color?: AgentColor;
  state?: GazeState;
  prop?: LivingCulturePropInput;
  animated?: boolean;
  showProps?: boolean;
  size?: number;
  trackCursor?: boolean;
  externalGaze?: number | null;
  label?: string;
  className?: string;
}

export function AgentAvatar({
  agent,
  seed,
  form,
  pigment,
  color,
  state = "ready",
  prop = "auto",
  animated = true,
  showProps,
  size = 48,
  trackCursor = false,
  externalGaze = null,
  label,
  className,
}: AgentAvatarProps) {
  const parsed = parseCultureShorthand(agent);
  const resolvedState: LivingCultureState = state;
  return (
    <LivingCultureAvatar
      seed={seed ?? agent ?? "culture-01"}
      form={form ?? parsed.form}
      pigment={pigment ?? color ?? parsed.pigment}
      state={resolvedState}
      prop={prop}
      size={size}
      animated={animated}
      showProps={showProps}
      trackCursor={trackCursor}
      externalGaze={externalGaze}
      label={label}
      className={className}
    />
  );
}
export function Activity({
  state,
  agent,
}: {
  state: "ready" | "working" | "interrupted" | "done";
  agent: string;
}) {
  return (
    <span role="status" className="yg-activity">
      {state === "working" && <span aria-hidden="true" className="yg-status-dot" />}
      {agent}{" "}
      {
        {
          ready: "is ready.",
          working: "is working.",
          interrupted: "was interrupted.",
          done: "finished.",
        }[state]
      }
    </span>
  );
}
