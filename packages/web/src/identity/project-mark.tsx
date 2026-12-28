"use client";
import { useId, useRef } from "react";
import { cx } from "../foundation/foundation.js";
import type { marks } from "./art-data.js";
import {
  DualFaceSweepGroup,
  renderOpticalCell,
  ServiceOrganicLayers,
  ServiceSilhouetteMask,
  useDualFaceSweep,
} from "./dual-face-mark.js";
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
