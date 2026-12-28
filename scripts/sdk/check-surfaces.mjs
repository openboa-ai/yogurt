import assert from "node:assert/strict";
export function checkSurfaces(roles, { resolveColorSpec, cieLstar, contrast }) {
  let pairs = 0;
  for (const pair of Object.values(roles)) pair.forEach(resolveColorSpec);

  // Grouping and editing follow different pairs of depth steps across appearances.
  assert.deepEqual(roles["group-surface"], [roles["z-ground"][0], roles["z-raised"][1]]);
  assert.deepEqual(roles["edit-surface"], [roles["z-ground"][0], roles["z-thumb"][1]]);

  // Unified alias parity (zero split-brain)
  for (const [alias, canonical] of [
    ["backdrop", "z-groove"],
    ["surface-inspector", "z-recessed"],
    ["surface-list", "z-recessed"],
    ["input-surface", "z-recessed"],
    ["field", "z-recessed"],
    ["surface", "z-raised"],
    ["raised", "z-raised"],
    ["state-selected", "z-thumb"],
    ["elevated", "z-overlay"],
    ["popover", "z-overlay"],
  ]) {
    assert.deepEqual(
      roles[alias],
      roles[canonical],
      `${alias} must match canonical Z-role ${canonical}`,
    );
  }

  // Bidirectional Light staircase: z-groove < z-recessed < z-ground < z-raised < z-thumb (== z-overlay)
  const lightChain = ["z-groove", "z-recessed", "z-ground", "z-raised", "z-thumb"];
  for (let i = 1; i < lightChain.length; i++) {
    const prevL = cieLstar(roles[lightChain[i - 1]][0]);
    const currL = cieLstar(roles[lightChain[i]][0]);
    const dL = currL - prevL;
    assert(
      dL >= 1.4 && dL <= 4.5,
      `Light ΔL* out of uniform range [1.4, 4.5]: ${lightChain[i - 1]}(${prevL.toFixed(2)}) -> ${lightChain[i]}(${currL.toFixed(2)}) ΔL*=${dL.toFixed(2)}`,
    );
  }
  assert.equal(
    roles["z-overlay"][0],
    roles["z-thumb"][0],
    `Light z-overlay must sit at the lightest thumb`,
  );

  // Bidirectional Dark staircase: z-groove < z-recessed < z-ground < z-raised < z-thumb < z-overlay
  const darkChain = ["z-groove", "z-recessed", "z-ground", "z-raised", "z-thumb", "z-overlay"];
  for (let i = 1; i < darkChain.length; i++) {
    const prevL = cieLstar(roles[darkChain[i - 1]][1]);
    const currL = cieLstar(roles[darkChain[i]][1]);
    const dL = currL - prevL;
    assert(
      dL >= 1.8 && dL <= 4.5,
      `Dark ΔL* out of uniform range [1.8, 4.5]: ${darkChain[i - 1]}(${prevL.toFixed(2)}) -> ${darkChain[i]}(${currL.toFixed(2)}) ΔL*=${dL.toFixed(2)}`,
    );
  }

  // A uniformly spaced depth scale can still drift too far from the page.
  for (const [mode, chain, limit] of [
    [0, lightChain, 6.7],
    [1, darkChain, 9],
  ]) {
    const page = cieLstar(roles.canvas[mode]);
    for (const step of chain) {
      const distance = Math.abs(cieLstar(roles[step][mode]) - page);
      assert(
        distance <= limit,
        `${step} is ${distance.toFixed(2)} L* from the canvas (max ${limit})`,
      );
    }
  }

  // Disabled surface must stay distinct from both z-ground and z-raised in Light & Dark
  for (let i = 0; i < 2; i++) {
    assert.notEqual(
      roles["state-disabled-bg"][i],
      roles["z-ground"][i],
      `${i === 0 ? "Light" : "Dark"} state-disabled-bg must not collide with z-ground`,
    );
    assert.notEqual(
      roles["state-disabled-bg"][i],
      roles["z-raised"][i],
      `${i === 0 ? "Light" : "Dark"} state-disabled-bg must not collide with z-raised`,
    );
  }

  // Unified Matte Orange (#E27D31) + Matte Charcoal Ink (#1A1A18) contrast invariants
  assert(
    contrast(roles["on-brand"][0], roles.brand[0]) >= 5.5,
    `Day on-brand (#1A1A18) vs Matte Orange (#E27D31) must pass AA+ >= 5.5`,
  );
  assert(
    contrast(roles["on-brand"][1], roles.brand[1]) >= 5.5,
    `Night on-brand (#1A1A18) vs Matte Orange (#E27D31) must pass AA+ >= 5.5`,
  );
  assert(
    contrast(roles["brand-ink"][0], roles["z-ground"][0]) >= 4.5,
    `Day brand-ink (#994A10) vs z-ground must pass AA >= 4.5`,
  );
  assert(
    contrast(roles["brand-ink"][0], roles["z-raised"][0]) >= 4.5,
    `Day brand-ink (#994A10) vs z-raised must pass AA >= 4.5`,
  );
  assert(
    contrast(roles.brand[1], roles["z-ground"][1]) >= 4.5,
    `Night Matte Orange vs z-ground must pass AA >= 4.5`,
  );
  assert(
    contrast(roles.brand[1], roles["z-raised"][1]) >= 4.5,
    `Night Matte Orange vs z-raised must pass AA >= 4.5`,
  );

  // WCAG AA Text (>= 4.5:1) across ALL Z-surfaces + signals + charts + deltas
  for (const [fg, bg] of [
    ["text", "z-groove"],
    ["text", "z-recessed"],
    ["text", "canvas"],
    ["text", "z-ground"],
    ["text", "z-raised"],
    ["text", "z-thumb"],
    ["text", "z-overlay"],
    ["text", "hover"],
    ["muted", "z-groove"],
    ["muted", "z-recessed"],
    ["muted", "canvas"],
    ["muted", "z-ground"],
    ["muted", "z-raised"],
    ["muted", "z-thumb"],
    ["muted", "z-overlay"],
    ["muted", "hover"],
    ["text-subtle", "z-groove"],
    ["text-subtle", "z-recessed"],
    ["text-subtle", "canvas"],
    ["text-subtle", "z-ground"],
    ["text-subtle", "z-raised"],
    ["text-subtle", "z-thumb"],
    ["text-subtle", "z-overlay"],
    ["on-inverse", "inverse"],
    ["on-inverse", "inverse-hover"],
    ["on-inverse", "inverse-press"],
    ["on-brand", "brand"],
    ["on-brand", "brand-press"],
    ["on-brand", "brand-hover"],
    ["brand-ink", "brand-soft"],
    ["brand-ink", "brand-soft-hover"],
    ["brand-ink", "canvas"],
    ["brand-ink", "z-ground"],
    ["brand-ink", "z-raised"],
    ["on-action", "action"],
    ["on-action", "action-press"],
    ["on-action", "action-hover"],
    ["action-ink", "action-soft"],
    ["action-ink", "action-soft-hover"],
    ["action-ink", "canvas"],
    ["action-ink", "z-ground"],
    ["action-ink", "z-raised"],
    ["on-accent", "accent"],
    ["on-accent", "accent-hover"],
    ["on-accent", "accent-press"],
    ["accent", "accent-soft"],
    ["accent", "accent-soft-hover"],
    ["accent", "canvas"],
    ["accent", "z-ground"],
    ["accent", "z-raised"],
    ["on-danger", "danger"],
    ["on-danger", "danger-hover"],
    ["on-danger", "danger-press"],
    ["on-danger-fill", "danger-fill"],
    ["on-danger-fill", "danger-fill-hover"],
    ["on-danger-fill", "danger-fill-press"],
    ["danger", "danger-soft"],
    ["danger", "danger-soft-hover"],
    ["danger", "canvas"],
    ["danger", "z-ground"],
    ["danger", "z-raised"],
    ["on-success", "success"],
    ["on-success-fill", "success-fill"],
    ["on-success-fill", "success-fill-hover"],
    ["success", "success-soft"],
    ["success", "success-soft-hover"],
    ["success", "canvas"],
    ["success", "z-ground"],
    ["success", "z-raised"],
    ["on-warning", "warning"],
    ["on-warning-fill", "warning-fill"],
    ["on-warning-fill", "warning-fill-hover"],
    ["on-accent-fill", "accent-fill"],
    ["warning", "warning-soft"],
    ["warning", "warning-soft-hover"],
    ["warning", "canvas"],
    ["warning", "z-ground"],
    ["warning", "z-raised"],
    ["on-signal-positive", "signal-positive"],
    ["signal-positive", "signal-positive-soft"],
    ["signal-warning", "canvas"],
    ["signal-warning", "z-ground"],
    ["signal-warning", "z-raised"],
    ["signal-limit", "canvas"],
    ["signal-limit", "z-ground"],
    ["signal-limit", "z-raised"],
    ["signal-rating", "canvas"],
    ["signal-rating", "z-ground"],
    ["delta-up", "canvas"],
    ["delta-up", "z-ground"],
    ["delta-up", "z-raised"],
    ["delta-down", "canvas"],
    ["delta-down", "z-ground"],
    ["delta-down", "z-raised"],
    ["delta-flat", "canvas"],
    ["delta-flat", "z-ground"],
    ["delta-flat", "z-raised"],
    ["chart-1", "canvas"],
    ["chart-1", "z-ground"],
    ["chart-2", "canvas"],
    ["chart-2", "z-ground"],
    ["chart-3", "canvas"],
    ["chart-3", "z-ground"],
    ["chart-4", "canvas"],
    ["chart-4", "z-ground"],
    ["chart-5", "canvas"],
    ["chart-5", "z-ground"],
    ["chart-6", "canvas"],
    ["chart-6", "z-ground"],
    ["chart-7", "canvas"],
    ["chart-7", "z-ground"],
    ["chart-8", "canvas"],
    ["chart-8", "z-ground"],
    ["chart-1", "z-raised"],
    ["chart-2", "z-raised"],
    ["chart-3", "z-raised"],
    ["chart-4", "z-raised"],
    ["chart-5", "z-raised"],
    ["chart-6", "z-raised"],
    ["chart-7", "z-raised"],
    ["chart-8", "z-raised"],
  ]) {
    for (let i = 0; i < 2; i++) {
      const ratio = contrast(roles[fg][i], roles[bg][i]);
      assert(
        ratio >= 4.5,
        [
          fg,
          bg,
          i === 0 ? "light" : "dark",
          ratio.toFixed(2),
          JSON.stringify(roles[fg]),
          JSON.stringify(roles[bg]),
        ].join(" "),
      );
      pairs++;
    }
  }

  // Non-text UI boundaries & focus rings (>= 3.0:1)
  for (const [fg, bg] of [
    ["border-control", "canvas"],
    ["border-control", "z-ground"],
    ["border-control", "z-recessed"],
    ["border-control", "z-raised"],
    ["border-indicator", "z-groove"],
    ["border-indicator", "z-recessed"],
    ["border-indicator", "canvas"],
    ["border-indicator", "z-ground"],
    ["border-indicator", "z-raised"],
    ["border-indicator", "hover"],
    ["border-strong", "z-recessed"],
    ["border-strong", "canvas"],
    ["border-strong", "z-ground"],
    ["border-strong", "z-raised"],
    ["border-strong", "hover"],
    ["focus-ring", "canvas"],
    ["focus-ring", "z-ground"],
    ["focus-ring", "z-raised"],
    ["focus-ring", "z-recessed"],
    ["off", "canvas"],
    ["off", "z-ground"],
    ["off", "z-raised"],
    ["thumb", "off"],
  ]) {
    for (let i = 0; i < 2; i++) {
      const ratio = contrast(roles[fg][i], roles[bg][i]);
      assert(
        ratio >= 3,
        [
          "non-text",
          fg,
          bg,
          i === 0 ? "light" : "dark",
          ratio.toFixed(2),
          JSON.stringify(roles[fg]),
          JSON.stringify(roles[bg]),
        ].join(" "),
      );
      pairs++;
    }
  }
  return pairs;
}
