import {
  CopyButton,
  cssVars,
  Grid,
  Inline,
  RadioGroup,
  ScrollArea,
  Select,
  Stack,
  Text,
} from "@openboa/yogurt";
import tokens from "@openboa/yogurt/palette";
import uiTokens from "@openboa/yogurt/tokens";
import { useState } from "react";

const palette: Record<string, Record<string, string>> = tokens.color;

const colorFamilies = Object.keys(palette)
  .filter((id) => id !== "canvas")
  .map((id) => ({ id, label: id === "neutral" ? "Grayscale" : id.replaceAll("-", " ") }));

const neutralFamilies = colorFamilies.filter(({ id }) => id === "neutral");

const chromaticFamilies = colorFamilies.filter(({ id }) => id !== "neutral");

const neutralShades = Object.keys(tokens.color.neutral);

const chromaticShades = [
  ...new Set(chromaticFamilies.flatMap(({ id }) => Object.keys(palette[id] ?? {}))),
].sort((a, b) => Number(a) - Number(b));

function buildColorRows(families: typeof colorFamilies, shadeOrder: string[]) {
  return families.map(({ id: family, label }) => ({
    family,
    label,
    samples: Object.entries(palette[family] ?? {}).map(([id, hex]) => ({
      id,
      label: id,
      accessibleLabel: `${family} ${id}, ${hex}`,
      column: shadeOrder.indexOf(id) + 1,
      color: `var(--boa-color-${family}-${id})`,
    })),
  }));
}

const neutralRows = buildColorRows(neutralFamilies, neutralShades);

const chromaticRows = buildColorRows(chromaticFamilies, chromaticShades);

const colorRows = [...neutralRows, ...chromaticRows];

const colorCount = colorRows.reduce((total, row) => total + row.samples.length, 0);

type RoleSpec = string | { readonly token: string; readonly alpha: number };

export const uiRoles: Record<string, readonly RoleSpec[]> = uiTokens.roles;

export function getRoleSpec(
  source: Record<string, readonly RoleSpec[]>,
  key: string,
  index: 0 | 1,
): RoleSpec {
  return source[key]?.[index] ?? "";
}

export function formatRoleRef(ref: RoleSpec): string {
  return typeof ref === "string" ? ref : `${ref.token} · ${Math.round(ref.alpha * 1000) / 10}%`;
}

export function resolveTokenColor(ref: RoleSpec): string {
  if (typeof ref !== "string") {
    const hex = resolveTokenColor(ref.token);
    if (/^#[\da-f]{6}$/i.test(hex)) {
      const r = Number.parseInt(hex.slice(1, 3), 16);
      const g = Number.parseInt(hex.slice(3, 5), 16);
      const b = Number.parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${ref.alpha})`;
    }
    return hex;
  }
  const [family, step] = ref.split(".");
  if (!family || !step) return ref;
  return palette[family]?.[step] ?? ref;
}

export function Palette() {
  const [{ family, step }, select] = useState({ family: "orange", step: "500" });
  const name = `${family}.${step}`;
  const variable = `var(--boa-color-${family}-${step})`;
  return (
    <Stack gap={16} id="palette">
      <Grid className="guide-palette-heading" gap={16}>
        <Text variant="help">
          {colorRows.length} families · {colorCount} colors
        </Text>
        <Select
          id="hue"
          label="Color family"
          value={family}
          options={colorFamilies}
          onValueChange={(next) => {
            const familyColors = palette[next];
            if (!familyColors) return;
            select({
              family: next,
              step: "500" in familyColors ? "500" : (Object.keys(familyColors)[0] ?? "500"),
            });
          }}
        />
      </Grid>
      <Grid gap={16} className="guide-palette-selection">
        <Inline gap={12} aria-live="polite">
          <span
            className="guide-color-sample"
            aria-hidden="true"
            style={cssVars({ "--guide-swatch": variable })}
          />
          <Stack gap={2}>
            <Text id="color-name">{name}</Text>
            <Text id="color-hex" variant="help">
              {palette[family]?.[step] ?? ""}
            </Text>
          </Stack>
        </Inline>
        <CopyButton key={name} value={variable} />
      </Grid>
      <ScrollArea className="guide-color-scroll" label="Color matrix">
        <Stack className="guide-color-groups" gap={20}>
          {[
            {
              id: "grayscale",
              heading: `Grayscale · ${neutralShades.length} stops`,
              shadeOrder: neutralShades,
              rows: neutralRows,
            },
            {
              id: "chromatic-palettes",
              heading: `Chromatic palettes · ${chromaticRows.length} families × ${chromaticShades.length} stops`,
              shadeOrder: chromaticShades,
              rows: chromaticRows,
            },
          ].map((group) => (
            <Stack key={group.id} className="guide-color-group">
              <Text className="guide-color-group-label" variant="meta">
                {group.heading}
              </Text>
              <Stack
                className="guide-color-matrix"
                gap={4}
                style={cssVars({ "--guide-shades": group.shadeOrder.length })}
              >
                <Grid gap={8} className="guide-color-row guide-color-header" aria-hidden="true">
                  <Text className="guide-color-family" variant="meta">
                    Family
                  </Text>
                  <Grid className="guide-color-steps" gap={2}>
                    {group.shadeOrder.map((shade) => (
                      <Text key={shade} variant="meta">
                        {shade}
                      </Text>
                    ))}
                  </Grid>
                </Grid>
                {group.rows.map((row) => (
                  <Grid gap={8} className="guide-color-row" key={row.family}>
                    <Text className="guide-color-family" aria-hidden="true" variant="help">
                      {row.label}
                    </Text>
                    <RadioGroup
                      label={`${row.label} shades`}
                      presentation="swatches"
                      hiddenLabel
                      columns={group.shadeOrder.length}
                      value={row.family === family ? step : ""}
                      options={row.samples}
                      onValueChange={(step) => select({ family: row.family, step })}
                    />
                  </Grid>
                ))}
              </Stack>
            </Stack>
          ))}
        </Stack>
      </ScrollArea>
    </Stack>
  );
}
