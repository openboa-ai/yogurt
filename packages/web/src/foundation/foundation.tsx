"use client";
import {
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
  ScrollArea as SDKScrollArea,
} from "@ui-sdk/react/scroll-area";
import type { ComponentProps, CSSProperties, HTMLAttributes, ReactElement, ReactNode } from "react";
import { createElement } from "react";
import { ICON_PATHS, type IconName } from "./icons.js";

export type { IconName };

export type Appearance = "auto" | "light" | "dark";
export type Material = "neutral" | "paper" | "mist";
export type Density = "compact" | "default" | "comfortable" | "regular" | "spacious";
export type Contrast = "standard" | "high";
export type MarketConvention = "western" | "kr";
export type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "accent";
export type Size = "compact" | "regular" | "touch";
export type ControlSize = Size | "comfortable" | "spacious";
export type SurfaceElevation = "groove" | "recessed" | "ground" | "raised" | "thumb" | "outlined";

export interface Option {
  id: string;
  label: string;
  disabled?: boolean;
  description?: string;
}

type Box = HTMLAttributes<HTMLDivElement>;

export function cx(...values: (string | undefined | false)[]) {
  return values.filter(Boolean).join(" ");
}

export type CssVars = Record<`--${string}`, string | number | undefined>;

export function cssVars(vars: CssVars, base?: CSSProperties): CSSProperties {
  const merged: CSSProperties = { ...base };
  Object.assign(merged, vars);
  return merged;
}

export {
  runViewportShutter,
  type ViewportShutterOptions,
} from "./bayer-shutter.js";
export {
  advanceSprings,
  playSprings,
  SPRING_PRESETS,
  type Spring,
  type SpringPresetName,
  snap,
  spring,
  springPreset,
} from "./spring-motion.js";

function normalizeDensity(density?: Density): "compact" | "default" | "comfortable" | undefined {
  if (!density) return undefined;
  if (density === "regular") return "default";
  if (density === "spacious") return "comfortable";
  return density;
}

export function Yogurt({
  appearance = "auto",
  material = "neutral",
  density = "default",
  contrast = "standard",
  marketConvention = "western",
  className,
  ...props
}: Box & {
  appearance?: Appearance;
  material?: Material;
  density?: Density;
  contrast?: Contrast;
  marketConvention?: MarketConvention;
}) {
  return (
    <div
      {...props}
      className={cx("yg-root", className)}
      data-appearance={appearance}
      data-material={material}
      data-density={normalizeDensity(density)}
      data-contrast={contrast === "high" ? "high" : undefined}
      data-market-convention={marketConvention !== "western" ? marketConvention : undefined}
    />
  );
}

type TextProps = (
  | (ComponentProps<"span"> & { as?: "span" })
  | (ComponentProps<"p"> & { as: "p" })
  | (ComponentProps<"code"> & { as: "code" })
) & {
  variant?: "body" | "reading" | "help" | "meta" | "cap" | "label";
  mono?: boolean;
  tabular?: boolean;
};

export function Text({
  as = "span",
  variant = "body",
  mono,
  tabular,
  className,
  ...props
}: TextProps): ReactElement {
  return createElement(as, {
    ...props,
    className: cx("yg-text", className),
    "data-type": variant,
    "data-mono": mono || as === "code" ? "true" : undefined,
    "data-tabular": tabular ? "true" : undefined,
  });
}

export function Heading({
  level = 2,
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement> & { level?: 1 | 2 | 3 | 4 | 5 | 6 }): ReactElement {
  return createElement(`h${level}`, {
    ...props,
    "data-level": level,
    className: cx("yg-heading", className),
  });
}

type GapStep = 2 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 32 | 40 | 48 | 64;
type Layout = Box & { gap?: GapStep };

function layoutStyle(gap: Layout["gap"], style?: CSSProperties) {
  return cssVars({ "--yg-gap": `var(--boa-space-${gap})` }, style);
}

export function Stack({
  gap = 8,
  align,
  className,
  style,
  ...props
}: Layout & { align?: "stretch" | "start" | "center" | "end" }) {
  return (
    <div
      {...props}
      className={cx("yg-stack", className)}
      data-align={align}
      style={layoutStyle(gap, style)}
    />
  );
}

export function Inline({
  gap = 8,
  align,
  justify,
  wrap = true,
  className,
  style,
  ...props
}: Layout & {
  align?: "start" | "center" | "end" | "baseline" | "stretch";
  justify?: "start" | "center" | "end" | "between";
  wrap?: boolean;
}) {
  return (
    <div
      {...props}
      className={cx("yg-inline", className)}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? undefined : "false"}
      style={layoutStyle(gap, style)}
    />
  );
}

export function Grid({ gap = 12, className, style, ...props }: Layout) {
  return <div {...props} className={cx("yg-grid", className)} style={layoutStyle(gap, style)} />;
}

export function Surface({
  density = "default",
  variant,
  elevation,
  className,
  ...props
}: Box & {
  density?: Density;
  variant?: "surface" | "raised" | "canvas" | "outlined" | "recessed" | "groove";
  elevation?: SurfaceElevation;
}) {
  const resolvedVariant =
    elevation ??
    (variant === "canvas" ? "ground" : variant === "surface" ? "raised" : (variant ?? "raised"));
  return (
    <div
      {...props}
      className={cx("yg-surface", className)}
      data-density={normalizeDensity(density)}
      data-variant={resolvedVariant}
    />
  );
}

export function Divider({
  orientation = "horizontal",
  className,
}: {
  orientation?: "horizontal" | "vertical";
  className?: string;
} = {}) {
  return (
    <hr
      className={cx("yg-divider", className)}
      data-orientation={orientation === "vertical" ? "vertical" : undefined}
      aria-orientation={orientation === "vertical" ? "vertical" : undefined}
    />
  );
}

export function ScrollArea({ label, className, children, ...props }: Box & { label: string }) {
  return (
    <SDKScrollArea {...props} className={cx("yg-scroll", className)}>
      <ScrollAreaViewport
        className="yg-scroll-viewport"
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        <ScrollAreaContent className="yg-scroll-content">{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar className="yg-scroll-bar" orientation="vertical">
        <ScrollAreaThumb className="yg-scroll-thumb" />
      </ScrollAreaScrollbar>
    </SDKScrollArea>
  );
}

export type IconSize = 14 | 16 | 20 | 24;

export function Icon({
  name,
  label,
  size = 16,
  className,
}: {
  name: IconName;
  label?: string;
  size?: IconSize;
  className?: string;
}): ReactElement {
  return (
    <svg
      className={cx("yg-icon", className)}
      data-size={size}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {name === "more" ? (
        <>
          <circle cx="5.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="18.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </>
      ) : (
        <path d={ICON_PATHS[name]} vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}

export type Content = { children: ReactNode };
