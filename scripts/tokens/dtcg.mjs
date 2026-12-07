function resolveColorHex(brand, token) {
  const [family, step] = token.split(".");
  const hex = brand.color[family]?.[step];
  if (!hex) throw Error("Unknown color token in DTCG export: " + token);
  return hex;
}

function formatRoleSpec(brand, spec) {
  if (typeof spec === "string") {
    return `{color.${spec}}`;
  }
  const hex = resolveColorHex(brand, spec.token);
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${spec.alpha})`;
}

export function dtcgTokens(brand, ui) {
  const color = {};
  for (const [family, steps] of Object.entries(brand.color)) {
    color[family] = { $type: "color" };
    for (const [step, hex] of Object.entries(steps)) {
      color[family][step] = { $value: hex };
    }
  }

  const dimensionGroup = (obj) => {
    const out = { $type: "dimension" };
    for (const [k, v] of Object.entries(obj)) {
      out[k] = { $value: { value: v, unit: "px" } };
    }
    return out;
  };

  const semantic = { $type: "color" };
  for (const [role, [light, dark]] of Object.entries(ui.roles)) {
    semantic[role] = {
      $value: formatRoleSpec(brand, light),
      $extensions: {
        "ai.openboa.modes": {
          light: formatRoleSpec(brand, light),
          dark: formatRoleSpec(brand, dark),
        },
      },
    };
  }

  const duration = { $type: "duration" };
  for (const [k, v] of Object.entries(ui.motion)) {
    duration[k] = { $value: { value: v, unit: "ms" } };
  }

  const easing = { $type: "cubicBezier" };
  for (const [k, v] of Object.entries(ui.easing)) {
    const match = v.match(/cubic-bezier\(([^)]+)\)/);
    easing[k] = {
      $value: match ? match[1].split(",").map((n) => Number(n.trim())) : v,
    };
  }

  return (
    JSON.stringify(
      {
        $schema: "https://www.designtokens.org/schemas/2025.10/format.json",
        $description: "OpenBoa Yogurt 1.0 canonical design tokens (W3C DTCG 2025.10).",
        color,
        space: dimensionGroup(brand.space),
        radius: dimensionGroup(brand.radius),
        control: dimensionGroup(brand.control),
        container: dimensionGroup(brand.container),
        layer: Object.fromEntries(
          Object.entries(brand.layer ?? {}).map(([k, v]) => [k, { $type: "number", $value: v }]),
        ),
        typography: {
          family: {
            $type: "fontFamily",
            sans: { $value: [brand.type.family, "Yogurt CJK", "Pretendard Variable", "system-ui", "sans-serif"] },
            mono: { $value: ["JetBrains Mono", "SF Mono", "ui-monospace", "Menlo", "monospace"] },
          },
          size: dimensionGroup(brand.type.size),
          lineHeight: dimensionGroup(brand.type.lineHeight),
        },
        motion: {
          duration,
          easing,
        },
        semantic,
      },
      null,
      2,
    ) + "\n"
  );
}
