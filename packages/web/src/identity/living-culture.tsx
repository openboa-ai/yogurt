"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import { cssVars, cx } from "../foundation/foundation.js";
import { describeOpticalOperator, type OpticalOperatorSpec } from "../foundation/optical.js";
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
  resolveStaticEyeMode,
} from "./living-culture-engine.js";
import {
  LIVING_CULTURE_PROP_LABELS,
  LIVING_CULTURE_PROPS,
  type LivingCultureProp,
  type LivingCulturePropInput,
  LivingCulturePropObject,
  resolveLivingCultureProp,
} from "./living-culture-objects.js";
import {
  computeStaticPropSpecs,
  LIVING_CULTURE_PROP_SLOTS,
  type OpticalPropSlotSpec,
} from "./living-culture-props.js";

export {
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  LIVING_CULTURE_PROP_LABELS,
  LIVING_CULTURE_PROPS,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCultureProp,
  type LivingCulturePropInput,
  type LivingCultureState,
  type ResolvedLivingCulture,
  resolveLivingCulture,
};

const PROP_SLOT_INDICES: readonly number[] = Array.from(
  { length: LIVING_CULTURE_PROP_SLOTS },
  (_, i) => i,
);

function PropDotNode({
  spec,
  geo,
}: {
  spec?: OpticalPropSlotSpec;
  geo: OpticalOperatorSpec | null;
}) {
  const active = Boolean(spec && geo?.kind === "dot");
  return (
    <circle
      className="yg-lc-prop-dot"
      cx={active && spec ? spec.cx : 0}
      cy={active && spec ? spec.cy : 0}
      r={active && geo?.r ? geo.r : 1.8}
      fill={active && spec ? spec.color : "none"}
      stroke="none"
      opacity={active ? "1" : "0"}
    />
  );
}

function PropPathNode({
  spec,
  geo,
}: {
  spec?: OpticalPropSlotSpec;
  geo: OpticalOperatorSpec | null;
}) {
  const active = Boolean(spec && geo?.kind === "path");
  return (
    <path
      className="yg-lc-prop-path"
      d={active && geo?.d ? geo.d : ""}
      fill="none"
      stroke={active && spec ? spec.color : "none"}
      strokeWidth={active && geo?.strokeWidth ? geo.strokeWidth : 1.8}
      strokeLinecap="butt"
      opacity={active ? "1" : "0"}
    />
  );
}

function PropRectNode({
  spec,
  geo,
}: {
  spec?: OpticalPropSlotSpec;
  geo: OpticalOperatorSpec | null;
}) {
  if (!spec || geo?.kind !== "rect") {
    return (
      <rect
        className="yg-lc-prop-rect"
        x={0}
        y={0}
        width={3.6}
        height={5}
        rx={1.6}
        fill="none"
        stroke="none"
        strokeWidth={1.55}
        opacity="0"
      />
    );
  }
  return (
    <rect
      className="yg-lc-prop-rect"
      x={geo.rectX ?? 0}
      y={geo.rectY ?? 0}
      width={geo.rectW ?? 3.6}
      height={geo.rectH ?? 5}
      rx={geo.rectRx ?? 1.6}
      fill="none"
      stroke={spec.color}
      strokeWidth={geo.strokeWidth ?? 1.55}
      opacity="1"
    />
  );
}

function renderInitialPropSlot(index: number, spec: OpticalPropSlotSpec | undefined) {
  const geo = spec ? describeOpticalOperator(spec.glyph, spec.cx, spec.cy, spec.r) : null;
  return (
    <g
      key={index}
      className="yg-lc-prop"
      data-slot={index}
      opacity={spec ? spec.opacity.toFixed(2) : "0"}
    >
      <PropDotNode spec={spec} geo={geo} />
      <PropPathNode spec={spec} geo={geo} />
      <PropRectNode spec={spec} geo={geo} />
    </g>
  );
}

export interface LivingCultureAvatarProps {
  /** Deterministic host identifier mapped across the 12x8 composable culture matrix (never hardcoded character names). */
  seed?: string;
  /** Optional explicit organic silhouette override. */
  form?: LivingCultureForm;
  /** Optional explicit mineral pigment override. */
  pigment?: LivingCulturePigment;
  /** Observed causal runtime state. */
  state?: LivingCultureState;
  /** Situational or emotional solid mini-object ("auto" follows state, "none" hides solid objects, or choose from 12 props). */
  prop?: LivingCulturePropInput;
  /** Pixel width and height (square 100x100 coordinate space). */
  size?: number;
  /** Enable 120fps soft-body physics, gaze choreography, and optical peripheral shutters (honors prefers-reduced-motion). */
  animated?: boolean;
  /** Render pure-vector optical peripheral props and solid mini-objects (defaults to true when size >= 32). */
  showProps?: boolean;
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
  prop = "auto",
  size = 56,
  animated = true,
  showProps,
  trackCursor = false,
  externalGaze = null,
  label,
  className,
}: LivingCultureAvatarProps) {
  const culture = useMemo(
    () => resolveLivingCulture(seed, { form, pigment }),
    [seed, form, pigment],
  );
  const propsEnabled = showProps ?? size >= 32;
  const resolvedProp = propsEnabled ? resolveLivingCultureProp(state, prop) : null;
  const initialPropSpecs = propsEnabled ? computeStaticPropSpecs(state, resolvedProp) : [];
  const svgRef = useRef<SVGSVGElement>(null);
  const controllerRef = useRef<LivingCultureController | undefined>(undefined);
  const latestRef = useRef({ state, prop: resolvedProp, animated, trackCursor, externalGaze });
  latestRef.current = { state, prop: resolvedProp, animated, trackCursor, externalGaze };

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (!propsEnabled && svg.dataset.props !== "none") return;
    const ctrl = bindLivingCulturePlayback(svg, culture, { ...latestRef.current, animated });
    controllerRef.current = ctrl;
    return () => {
      ctrl?.dispose();
      controllerRef.current = undefined;
    };
  }, [culture, propsEnabled, animated]);

  useLayoutEffect(() => {
    controllerRef.current?.update({
      state,
      prop: resolvedProp,
      animated,
      trackCursor,
      externalGaze,
    });
  }, [state, resolvedProp, animated, trackCursor, externalGaze]);

  const [ex, ey] = culture.eyeCenter;
  const halfSpacing = 8.75;
  const decorative = label === "";
  const initialEyeMode = resolveStaticEyeMode(state, resolvedProp);
  const initialPath = livingCultureContourPath(culture.form, 0, 0, state === "blocked" ? 0.15 : 0);
  const breathDuration = 5.2 + (culture.phaseSeed % 1.6);
  const breathDelay = -((culture.phaseSeed * 1.73) % breathDuration);
  const blinkDuration = 6.4 + ((culture.phaseSeed * 2.1) % 3.2);
  const blinkDelay = -((culture.phaseSeed * 3.1) % blinkDuration);
  const idleVars = cssVars({
    "--yg-lc-breath-duration": `${breathDuration.toFixed(2)}s`,
    "--yg-lc-breath-delay": `${breathDelay.toFixed(2)}s`,
    "--yg-lc-blink-duration": `${blinkDuration.toFixed(2)}s`,
    "--yg-lc-blink-delay": `${blinkDelay.toFixed(2)}s`,
  });

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={cx("yg-living-culture yg-agent-avatar", className)}
      style={idleVars}
      data-form={culture.form}
      data-pigment={culture.pigment}
      data-state={state}
      data-prop={resolvedProp ?? "none"}
      data-props={propsEnabled ? "optical" : "none"}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={
        decorative ? undefined : (label ?? `${seed} · ${LIVING_CULTURE_STATE_LABELS[state]}`)
      }
      onPointerEnter={() => controllerRef.current?.setHovered(true)}
      onPointerLeave={() => controllerRef.current?.setHovered(false)}
      onPointerDown={() => controllerRef.current?.poke(1)}
    >
      {propsEnabled && (
        <ellipse
          className="yg-lc-shadow"
          cx={50}
          cy={93.5}
          rx={culture.physics.shadowRx}
          ry={3.2}
          fill="var(--yg-text)"
          fillOpacity="0.095"
        />
      )}
      <g className="yg-lc-idle">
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
                className="yg-lc-sleep"
                d="M -3.9 -0.6 Q 0 3.3 3.9 -0.6"
                fill="none"
                strokeWidth="2.0"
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
                className="yg-lc-sleep"
                d="M -3.9 -0.6 Q 0 3.3 3.9 -0.6"
                fill="none"
                strokeWidth="2.0"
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
      </g>
      {propsEnabled && (
        <LivingCulturePropObject prop={resolvedProp} visible={Boolean(resolvedProp)} />
      )}
      {propsEnabled && (
        <g className="yg-lc-props">
          {(animated ? PROP_SLOT_INDICES : initialPropSpecs.map((_, idx) => idx)).map((slotIdx) =>
            renderInitialPropSlot(slotIdx, initialPropSpecs[slotIdx]),
          )}
        </g>
      )}
    </svg>
  );
}
