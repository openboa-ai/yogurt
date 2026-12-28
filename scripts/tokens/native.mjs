function hexToSrgbFloats(hex) {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  return {
    hex,
    r: Number(r.toFixed(6)),
    g: Number(g.toFixed(6)),
    b: Number(b.toFixed(6)),
    a: 1.0,
  };
}

function resolveRole(brand, roles, key) {
  const pair = roles[key];
  if (!pair || !Array.isArray(pair)) throw Error(`Missing native surface role: ${key}`);
  const resolve = (token) => {
    const [family, step] = token.split(".");
    const hex = brand.color[family]?.[step];
    if (!hex) throw Error(`Unknown color token for native surface: ${token}`);
    return hexToSrgbFloats(hex);
  };
  return { light: resolve(pair[0]), dark: resolve(pair[1]) };
}

export function nativeSurfaceArtifacts(brand, ui) {
  const roles = [
    "canvas",
    "z-groove",
    "z-recessed",
    "z-ground",
    "z-raised",
    "z-thumb",
    "z-overlay",
  ];
  const payload = {
    schemaVersion: 2,
    generatedFrom: ["design/tokens/brand.json", "design/tokens/ui.json"],
    roles: Object.fromEntries(roles.map((role) => [role, resolveRole(brand, ui.roles, role)])),
  };

  const headerLines = [
    "/* Generated from design/tokens/brand.json and design/tokens/ui.json. Do not edit manually. */",
    "#ifndef YOGURT_SURFACE_TOKENS_H",
    "#define YOGURT_SURFACE_TOKENS_H",
    "",
  ];
  for (const role of roles) {
    const roleUpper = role.replace(/-/g, "_").toUpperCase();
    for (const mode of ["light", "dark"]) {
      const c = payload.roles[role][mode];
      const prefix = `YOGURT_${roleUpper}_${mode.toUpperCase()}`;
      headerLines.push(`/* ${role} (${mode}): ${c.hex} */`);
      headerLines.push(`#define ${prefix}_R ${c.r.toFixed(6)}`);
      headerLines.push(`#define ${prefix}_G ${c.g.toFixed(6)}`);
      headerLines.push(`#define ${prefix}_B ${c.b.toFixed(6)}`);
    }
  }
  headerLines.push("");
  headerLines.push("#endif /* YOGURT_SURFACE_TOKENS_H */", "");

  return {
    json: `${JSON.stringify(payload, null, 2)}\n`,
    header: headerLines.join("\n"),
  };
}
