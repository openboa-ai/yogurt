import assert from "node:assert/strict";
export function checkPalette(base, ui, { parseHex, luma }) {
  assert(!Object.hasOwn(base.color, "gray-green"), "legacy gray-green ramp must be removed");
  assert(!Object.hasOwn(base.color, "coral"), "legacy coral ramp must be replaced by terracotta");

  // A single grayscale ramp and eighteen chromatic families
  const EXPECTED_CHROMATIC_FAMILIES = [
    "slate",
    "blue",
    "indigo",
    "violet",
    "purple",
    "magenta",
    "rose",
    "red",
    "terracotta",
    "orange",
    "ochre",
    "yellow",
    "lime",
    "green",
    "sage",
    "teal",
    "cyan",
    "earth",
  ];
  const EXPECTED_NEUTRAL_STEPS = [
    "0",
    "50",
    "75",
    "100",
    "150",
    "200",
    "300",
    "400",
    "500",
    "600",
    "700",
    "750",
    "800",
    "850",
    "900",
    "950",
  ];
  const EXPECTED_CHROMATIC_STEPS = [
    "50",
    "100",
    "200",
    "300",
    "400",
    "500",
    "600",
    "700",
    "800",
    "900",
    "950",
  ];

  assert.deepEqual(
    Object.keys(base.color),
    ["neutral", "canvas", ...EXPECTED_CHROMATIC_FAMILIES],
    "the palette contains a canvas pair, one numbered scale for ink and depth and eighteen color families",
  );
  assert.deepEqual(Object.keys(base.color.neutral), EXPECTED_NEUTRAL_STEPS);
  assert.deepEqual(Object.keys(base.color.canvas), ["0", "950"]);
  assert(!Object.hasOwn(ui, "materials"), "appearance alone determines the canvas");
  assert.deepEqual(ui.roles.canvas.map(parseHex), [
    [252, 252, 253],
    [18, 19, 22],
  ]);
  for (const family of EXPECTED_CHROMATIC_FAMILIES) {
    const keys = Object.keys(base.color[family]).sort((a, b) => Number(a) - Number(b));
    assert.deepEqual(
      keys,
      EXPECTED_CHROMATIC_STEPS,
      `chromatic family ${family} must share exact 11 uniform steps`,
    );
    for (const step of keys) {
      assert(
        keys.includes(String(1000 - Number(step))),
        `color family ${family} step ${step} must have palindromic twin ${1000 - Number(step)}`,
      );
    }
  }

  // Yogurt 2.0 (Flat Matte Atelier) Matte Orange (#E27D31), Matte Kiln Red (#C24740), Matte Charcoal (#1A1A18), Zero #FFFFFF/#000000 & Unified Day/Night Fills
  for (const [family, steps] of Object.entries(base.color)) {
    for (const [step, hex] of Object.entries(steps)) {
      const up = hex.toUpperCase();
      assert.notEqual(up, "#FFFFFF", `${family}.${step} must never use pure glare #FFFFFF`);
      assert.notEqual(up, "#000000", `${family}.${step} must never use pure void #000000`);
    }
  }
  assert.equal(
    base.color.orange["500"],
    "#E27D31",
    "Unified Day/Night Matte Orange primary #E27D31 must live at orange.500",
  );
  assert.equal(
    base.color.orange["600"],
    "#CC6A22",
    "Matte Orange hover/press #CC6A22 must live at orange.600",
  );
  assert.equal(
    base.color.orange["700"],
    "#994A10",
    "Day AA inline Matte Orange ink #994A10 must live at orange.700",
  );
  assert.equal(
    base.color.red["500"],
    "#C24740",
    "Unified Day/Night Matte Kiln Red danger fill #C24740 must live at red.500",
  );
  assert.equal(
    base.color.sage["600"],
    "#537957",
    "Unified Day/Night Matte Botanical Sage success fill #537957 must live at sage.600",
  );
  assert.equal(
    base.color.ochre["500"],
    "#C69A48",
    "Unified Day/Night Matte Signal Ochre warning fill #C69A48 must live at ochre.500",
  );
  assert.equal(
    base.color.neutral["0"],
    "#F6F7F9",
    "Cool matte porcelain surface #F6F7F9 (non-#FFFFFF) must live at neutral.0",
  );
  assert.equal(
    base.color.neutral["100"],
    "#E9ECF0",
    "Cool focus ink #E9ECF0 must live at neutral.100",
  );
  assert.equal(
    base.color.neutral["850"],
    "#181A1E",
    "Cool obsidian raised surface and primary ink #181A1E must live at neutral.850",
  );
  assert.equal(
    base.color.terracotta["600"],
    "#A14635",
    "canonical Light mineral coral terracotta.600",
  );
  assert.equal(
    base.color.terracotta["300"],
    "#D58673",
    "canonical Dark mineral coral terracotta.300",
  );
  for (const [role, expectedToken] of [
    ["brand", "orange.500"],
    ["action", "orange.500"],
    ["signal-brand", "orange.500"],
    ["danger-fill", "red.500"],
    ["success-fill", "sage.600"],
    ["warning-fill", "ochre.500"],
    ["accent-fill", "terracotta.300"],
  ]) {
    assert.deepEqual(
      ui.roles[role],
      [expectedToken, expectedToken],
      `--yg-${role} must stay identical single matte hex (${expectedToken}) across Day and Night`,
    );
  }
  assert.deepEqual(
    ui.roles["focus-ring"],
    ["neutral.850", "neutral.100"],
    "--yg-focus-ring must remain strictly pure achromatic neutral ink (zero colored focus rings)",
  );
  for (const inkRole of ["on-brand", "on-action", "on-warning-fill", "on-accent-fill"]) {
    assert.deepEqual(
      ui.roles[inkRole],
      ["neutral.850", "neutral.850"],
      `--yg-${inkRole} must lock to Matte Charcoal ink (#1A1A18) across Day and Night`,
    );
  }
  for (const inkRole of ["on-danger-fill", "on-success-fill"]) {
    assert.deepEqual(
      ui.roles[inkRole],
      ["neutral.0", "neutral.0"],
      `--yg-${inkRole} must lock to Matte Porcelain white (#F7F7F5) across Day and Night`,
    );
  }
  assert.deepEqual(
    ui.roles["brand-ink"],
    ["orange.700", "orange.500"],
    "--yg-brand-ink must adapt for AA inline text (#994A10 Day / #E27D31 Night)",
  );
  assert.deepEqual(
    ui.roles.accent,
    ["terracotta.600", "terracotta.300"],
    "canonical Light/Dark mineral coral accent",
  );
  for (const borderRole of [
    "brand-border",
    "action-border",
    "accent-border",
    "danger-border",
    "success-border",
    "warning-border",
  ]) {
    for (const spec of ui.roles[borderRole]) {
      const token = typeof spec === "string" ? spec : spec.token;
      assert(
        token.startsWith("neutral."),
        `${borderRole} must remain pure achromatic neutral (zero colored borders, got ${token})`,
      );
    }
  }

  // Strict Luminance Monotonicity across all families
  for (const hue of Object.keys(base.color)) {
    const steps = Object.keys(base.color[hue])
      .map(Number)
      .sort((a, b) => a - b);
    for (let i = 1; i < steps.length; i++) {
      assert(
        luma(`${hue}.${steps[i]}`) < luma(`${hue}.${steps[i - 1]}`),
        `palette monotonicity failed: ${hue}.${steps[i - 1]} -> ${hue}.${steps[i]}`,
      );
    }
  }
}
