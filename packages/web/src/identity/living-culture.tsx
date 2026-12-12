"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import { cx } from "../foundation/foundation.js";
import {
  bindLivingCulturePlayback,
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENT_VARS,
  LIVING_CULTURE_PIGMENTS,
  LIVING_CULTURE_STATE_LABELS,
  type LivingCultureController,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCultureState,
  livingCultureContourPath,
  type ResolvedLivingCulture,
  resolveLivingCulture,
} from "./living-culture-engine.js";

export {
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCultureState,
  type ResolvedLivingCulture,
  resolveLivingCulture,
};

export interface LivingCultureAvatarProps {
  /** Deterministic host identifier mapped across the 6x6 composable culture matrix (never hardcoded character names). */
  seed?: string;
  /** Optional explicit organic silhouette override. */
  form?: LivingCultureForm;
  /** Optional explicit mineral pigment override. */
  pigment?: LivingCulturePigment;
  /** Observed causal runtime state. */
  state?: LivingCultureState;
  /** Pixel width and height (square 100x100 coordinate space). */
  size?: number;
  /** Enable 120fps soft-body physics and gaze choreography (automatically honors prefers-reduced-motion). */
  animated?: boolean;
  /** Allow eyes to organically glance toward the live pointer when hovered or focused. */
  trackCursor?: boolean;
  /** Optional normalized external gaze target (-1..1), e.g. from CalibratedVernier drag. */
  externalGaze?: number | null;
  /** Accessible label. Pass empty string "" for purely decorative contexts. */
  label?: string;
  className?: string;
}

export function LivingCultureAvatar({
  seed = "culture-01",
  form,
  pigment,
  state = "ready",
  size = 56,
  animated = true,
  trackCursor = false,
  externalGaze = null,
  label,
  className,
}: LivingCultureAvatarProps) {
  const culture = useMemo(
    () => resolveLivingCulture(seed, { form, pigment }),
    [seed, form, pigment],
  );
  const svgRef = useRef<SVGSVGElement>(null);
  const controllerRef = useRef<LivingCultureController | undefined>(undefined);
  const latestRef = useRef({ state, animated, trackCursor, externalGaze });
  latestRef.current = { state, animated, trackCursor, externalGaze };

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const ctrl = bindLivingCulturePlayback(svg, culture, latestRef.current);
    controllerRef.current = ctrl;
    return () => {
      ctrl?.dispose();
      controllerRef.current = undefined;
    };
  }, [culture]);

  useLayoutEffect(() => {
    controllerRef.current?.update({ state, animated, trackCursor, externalGaze });
  }, [state, animated, trackCursor, externalGaze]);

  const [ex, ey] = culture.eyeCenter;
  const halfSpacing = 8.75;
  const decorative = label === "";
  const initialEyeMode = state === "done" ? "smile" : state === "blocked" ? "cross" : "round";
  const initialPath = livingCultureContourPath(culture.form, 0, 0, state === "blocked" ? 0.15 : 0);

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={cx("yg-living-culture yg-agent-avatar", className)}
      data-form={culture.form}
      data-pigment={culture.pigment}
      data-state={state}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={
        decorative ? undefined : (label ?? `${seed} · ${LIVING_CULTURE_STATE_LABELS[state]}`)
      }
      onPointerEnter={() => controllerRef.current?.setHovered(true)}
      onPointerLeave={() => controllerRef.current?.setHovered(false)}
      onPointerDown={() => controllerRef.current?.poke(1)}
    >
      <g className="yg-lc-body">
        <path
          className="yg-lc-contour"
          d={initialPath}
          fill={LIVING_CULTURE_PIGMENT_VARS[culture.pigment]}
        />
        <g
          className="yg-lc-eyes yg-eyes"
          data-gaze={state}
          data-eye-mode={initialEyeMode}
          data-static="true"
          fill="var(--boa-color-neutral-850)"
          stroke="var(--boa-color-neutral-850)"
        >
          <g className="yg-lc-eye-l" transform={`translate(${ex - halfSpacing} ${ey})`}>
            <circle className="yg-lc-dot" r="3.55" stroke="none" />
            <path
              className="yg-lc-smile"
              d="M -4.2 1.2 Q 0 -3.6 4.2 1.2"
              fill="none"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              className="yg-lc-cross"
              d="M -3.1 -3.1 L 3.1 3.1 M 3.1 -3.1 L -3.1 3.1"
              fill="none"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </g>
          <g className="yg-lc-eye-r" transform={`translate(${ex + halfSpacing} ${ey})`}>
            <circle className="yg-lc-dot" r="3.55" stroke="none" />
            <path
              className="yg-lc-smile"
              d="M -4.2 1.2 Q 0 -3.6 4.2 1.2"
              fill="none"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              className="yg-lc-cross"
              d="M -3.1 -3.1 L 3.1 3.1 M 3.1 -3.1 L -3.1 3.1"
              fill="none"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}
