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
  if (!pair || !Array.isArray(pair)) throw Error("Missing native surface role: " + key);
  const resolve = (token) => {
    const [family, step] = token.split(".");
    const hex = brand.color[family]?.[step];
    if (!hex) throw Error("Unknown color token for native surface: " + token);
    return hexToSrgbFloats(hex);
  };
  return { light: resolve(pair[0]), dark: resolve(pair[1]) };
}

export function nativeSurfaceArtifacts(brand, ui) {
  const roles = ["z-groove", "z-recessed", "z-ground", "z-raised", "z-thumb", "z-overlay"];
  const materials = {
    neutral: ui.roles,
    ...Object.fromEntries(
      Object.entries(ui.materials).map(([name, over]) => [name, { ...ui.roles, ...over }]),
    ),
  };

  const payload = {
    schemaVersion: 1,
    generatedFrom: ["design/tokens/brand.json", "design/tokens/ui.json"],
    materials: {},
  };

  for (const [matName, matRoles] of Object.entries(materials)) {
    payload.materials[matName] = {};
    for (const role of roles) {
      payload.materials[matName][role] = resolveRole(brand, matRoles, role);
    }
  }

  const headerLines = [
    "/* Generated from design/tokens/brand.json and design/tokens/ui.json. Do not edit manually. */",
    "#ifndef YOGURT_SURFACE_TOKENS_H",
    "#define YOGURT_SURFACE_TOKENS_H",
    "",
  ];
  for (const [matName, matMap] of Object.entries(payload.materials)) {
    const matUpper = matName.toUpperCase();
    for (const role of ["z-recessed", "z-ground", "z-raised"]) {
      const roleUpper = role.replace(/-/g, "_").toUpperCase();
      for (const mode of ["light", "dark"]) {
        const c = matMap[role][mode];
        const prefix = `YOGURT_${matUpper}_${roleUpper}_${mode.toUpperCase()}`;
        headerLines.push(`/* ${matName} ${role} (${mode}): ${c.hex} */`);
        headerLines.push(`#define ${prefix}_R ${c.r.toFixed(6)}`);
        headerLines.push(`#define ${prefix}_G ${c.g.toFixed(6)}`);
        headerLines.push(`#define ${prefix}_B ${c.b.toFixed(6)}`);
      }
    }
    headerLines.push("");
  }
  headerLines.push("#endif /* YOGURT_SURFACE_TOKENS_H */", "");

  return {
    json: JSON.stringify(payload, null, 2) + "\n",
    header: headerLines.join("\n"),
  };
}
