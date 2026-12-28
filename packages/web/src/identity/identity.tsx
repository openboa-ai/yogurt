"use client";
import { useId, useRef } from "react";
import { cx } from "../foundation/foundation.js";
import type { agentPresenceLabels } from "./agent-motion-data.js";
import type { marks } from "./art-data.js";
import {
  DualFaceSweepGroup,
  renderOpticalCell,
  ServiceOrganicLayers,
  ServiceSilhouetteMask,
  useDualFaceSweep,
} from "./dual-face-mark.js";
import {
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  LivingCultureAvatar,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCulturePropInput,
  type LivingCultureState,
} from "./living-culture.js";
import {
  OpenBoaGeometricLayers,
  OpenBoaOrganicLayers,
  OpenBoaSilhouetteMask,
} from "./openboa-signature.js";
import {
  type DualFace,
  SERVICE_OPTICAL_CELLS,
  SERVICE_ORGANIC_SPECS,
  type ServiceProject,
} from "./optical-marks.js";
export type Project = keyof typeof marks;
export type OpenBoaMarkFace = DualFace;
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
export { OpenBoaLockup, OpenBoaWordmark } from "./openboa-signature.js";
export { type DualFace, SERVICE_OPTICAL_CELLS, type ServiceProject } from "./optical-marks.js";

export function OpenBoaMark({
  className,
  face = "geometric",
  sweepNonce,
  entrySweep,
  entryDelayMs,
  label,
  size = 32,
}: {
  className?: string;
  face?: OpenBoaMarkFace;
  sweepNonce?: number;
  entrySweep?: boolean;
  entryDelayMs?: number;
  label?: string;
  size?: number;
}) {
  const maskId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const sweep = useDualFaceSweep(face, sweepNonce, {
    entrySweep,
    entryDelayMs,
    targetRef: svgRef,
  });
  const decorative = label === "";
  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={cx("yg-mark", className)}
      data-project="openboa"
      data-face={face}
      data-sweeping={sweep && sweep.progress > 0 ? "true" : undefined}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : (label ?? "OpenBoa")}
    >
      <DualFaceSweepGroup
        face={face}
        sweep={sweep}
        organic={<OpenBoaOrganicLayers maskId={maskId} />}
        geometric={<OpenBoaGeometricLayers />}
        silhouetteMask={<OpenBoaSilhouetteMask />}
      />
    </svg>
  );
}

function ServiceDualFaceMark({
  className,
  project,
  face = "geometric",
  sweepNonce,
  entrySweep,
  entryDelayMs,
  label,
  size = 32,
}: {
  className?: string;
  project: ServiceProject;
  face?: DualFace;
  sweepNonce?: number;
  entrySweep?: boolean;
  entryDelayMs?: number;
  label?: string;
  size?: number;
}) {
  const maskId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const sweep = useDualFaceSweep(face, sweepNonce, {
    entrySweep,
    entryDelayMs,
    targetRef: svgRef,
  });
  const decorative = label === "";
  const spec = SERVICE_ORGANIC_SPECS[project];
  const cells = SERVICE_OPTICAL_CELLS[project];
  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={cx("yg-mark", className)}
      data-project={project}
      data-face={face}
      data-sweeping={sweep && sweep.progress > 0 ? "true" : undefined}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : (label ?? project)}
    >
      <DualFaceSweepGroup
        face={face}
        sweep={sweep}
        organic={<ServiceOrganicLayers spec={spec} cutoutMaskId={maskId} />}
        geometric={cells.map(renderOpticalCell)}
        silhouetteMask={<ServiceSilhouetteMask spec={spec} />}
      />
    </svg>
  );
}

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
export function ProjectMark({
  project,
  className,
  face,
  sweepNonce,
  entrySweep,
  entryDelayMs,
  label,
  size = 32,
}: {
  className?: string;
  project: Project;
  face?: DualFace;
  sweepNonce?: number;
  entrySweep?: boolean;
  entryDelayMs?: number;
  label?: string;
  size?: number;
}) {
  if (project === "openboa" || project === "openboaGeometric") {
    return (
      <OpenBoaMark
        className={className}
        face={face ?? "geometric"}
        sweepNonce={sweepNonce}
        entrySweep={entrySweep}
        entryDelayMs={entryDelayMs}
        label={label ?? "openboa"}
        size={size}
      />
    );
  }
  return (
    <ServiceDualFaceMark
      className={className}
      project={project}
      face={face ?? "geometric"}
      sweepNonce={sweepNonce}
      entrySweep={entrySweep}
      entryDelayMs={entryDelayMs}
      label={label}
      size={size}
    />
  );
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
