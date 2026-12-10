function declarations(group, values, unit = "") {
  return Object.entries(values).map(
    ([name, value]) => `    --boa-${group}-${name}: ${value}${unit};`,
  );
}

export function brandCss({ color, type, space, radius, stroke, control, container, layer }) {
  const familyStack = type.cjkFamily
    ? `${JSON.stringify(type.family)}, ${type.cjkFamily}, system-ui, sans-serif`
    : `${JSON.stringify(type.family)}, system-ui, sans-serif`;

  return [
    "/* Generated from design/tokens/brand.json by scripts/tokens/brand.mjs. */",
    "@font-face {",
    '  font-family: "Yogurt CJK";',
    '  src: local("Pretendard Variable"), local("Pretendard"), local("Apple SD Gothic Neo"), local("Noto Sans KR");',
    "  font-weight: 100 900;",
    "  font-style: normal;",
    "  font-display: swap;",
    "  size-adjust: 95%;",
    "  ascent-override: 96%;",
    "  descent-override: 24%;",
    "  line-gap-override: 0%;",
    "  unicode-range: U+1100-11FF, U+3130-318F, U+A960-A97F, U+AC00-D7A3, U+D7B0-D7FF, U+20A9, U+2713;",
    "}",
    "@layer theme.yg {",
    "  :root {",
    `    --boa-palette-hues: ${Object.keys(color).join(" ")};`,
    `    --boa-spacing-steps: ${Object.keys(space).join(" ")};`,
    `    --boa-palette-steps: ${[...new Set(Object.values(color).flatMap(Object.keys))]
      .map(Number)
      .sort((a, b) => a - b)
      .join(" ")};`,
    ...Object.entries(color).flatMap(([hue, steps]) => declarations(`color-${hue}`, steps)),
    `    --boa-font-family: ${familyStack};`,
    ...(type.monoFamily ? [`    --boa-font-mono: ${type.monoFamily};`] : []),
    ...declarations("weight", type.weight),
    ...declarations("role-weight", type.roleWeight),
    ...declarations("size", type.size, "px"),
    ...declarations("line-height", type.lineHeight, "px"),
    ...declarations("tracking", type.tracking, "em"),
    ...declarations("space", space, "px"),
    ...declarations("radius", radius, "px"),
    ...declarations("stroke", stroke, "px"),
    ...declarations("control", control, "px"),
    ...(container ? declarations("container", container, "px") : []),
    ...(layer ? declarations("layer", layer) : []),
    "  }",
    "}",
    "",
  ].join("\n");
}
