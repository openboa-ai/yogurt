import {
  Badge,
  Button,
  Checkbox,
  CodeBlock,
  CopyButton,
  cssVars,
  Disclosure,
  EmptyResult,
  Grid,
  GridList,
  Heading,
  Inline,
  Link,
  type Material,
  RadioGroup,
  ScrollArea,
  SearchField,
  SegmentedControl,
  Select,
  Stack,
  Surface,
  Table,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import { useState } from "react";
import tokens from "../../../../design/tokens/brand.json";
import uiTokens from "../../../../design/tokens/ui.json";
import { GuideGrid, GuidePage, GuideSection } from "./layout";

const chapters = [
  ["color", "Color"],
  ["semantic-roles", "Semantic roles"],
  ["type", "Typography"],
  ["dimensions", "Dimensions"],
  ["screen-composition", "Composition"],
  ["controls", "Controls"],
  ["catalog", "Catalog"],
  ["components", "Agent roster"],
  ["handoff", "Use in an app"],
] as const;

const roles = [
  ["Headline", "headline", "heading", "display"],
  ["Key metric", "value", "value", "value"],
  ["Title", "title", "heading", "heading"],
  ["Section", "section", "heading", "heading"],
  ["Subheading", "subheading", "heading", "heading"],
  ["Body", "body", "body", "body"],
  ["Editor", "editor", "body", "body"],
  ["Interface body", "interface", "body", "body"],
  ["Regular action", "ui", "ui", "label"],
  ["Interface label", "help", "ui", "label"],
  ["Supporting text", "help", "body", "body"],
  ["Caption", "caption", "caption", "meta"],
] as const;
const palette: Record<string, Record<string, string>> = tokens.color;
const NEUTRAL_MATERIAL_IDS = new Set(["neutral", "paper", "mist"]);
const colorFamilies = Object.keys(palette).map((id) => ({ id, label: id.replaceAll("-", " ") }));
const neutralFamilies = colorFamilies.filter(({ id }) => NEUTRAL_MATERIAL_IDS.has(id));
const chromaticFamilies = colorFamilies.filter(({ id }) => !NEUTRAL_MATERIAL_IDS.has(id));
const neutralShades = [
  ...new Set(neutralFamilies.flatMap(({ id }) => Object.keys(palette[id] ?? {}))),
].sort((a, b) => Number(a) - Number(b));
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
const uiRoles: Record<string, readonly RoleSpec[]> = uiTokens.roles;
const uiMaterials: Record<string, Record<string, readonly RoleSpec[]>> = uiTokens.materials;

function getRoleSpec(
  source: Record<string, readonly RoleSpec[]>,
  key: string,
  index: 0 | 1,
): RoleSpec {
  return source[key]?.[index] ?? "";
}

function formatRoleRef(ref: RoleSpec): string {
  return typeof ref === "string" ? ref : `${ref.token} · ${Math.round(ref.alpha * 1000) / 10}%`;
}

function resolveTokenColor(ref: RoleSpec): string {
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

const BRAND_ORANGE = tokens.color.orange["500"];
const BRAND_DAY_INK = tokens.color.orange["700"];
const MATTE_CHARCOAL = tokens.color.neutral["850"];
const MATTE_PORCELAIN = tokens.color.neutral["0"];
const DANGER_FILL = tokens.color.red["500"];
const SUCCESS_FILL = tokens.color.sage["600"];
const WARNING_FILL = tokens.color.ochre["500"];

const semanticRoleTiers = [
  {
    id: "tier-surfaces",
    title: "Tier 1 · Surface luminance ladder",
    caption: "Light and Dark surface bindings",
    description:
      "Flat tonal steps separate canvas, sidebars, cards, recessed fields and floating popovers without drop shadows or gradients.",
    roles: [
      {
        key: "canvas",
        label: "Canvas",
        token: "--yg-canvas",
        purpose: "Primary page and workspace background",
      },
      {
        key: "surface",
        label: "Surface",
        token: "--yg-surface",
        purpose: "Secondary rails, recessed tracks and sidebars",
      },
      {
        key: "raised",
        label: "Raised",
        token: "--yg-raised",
        purpose: "Static cards, tables and active panels",
      },
      {
        key: "elevated",
        label: "Elevated",
        token: "--yg-elevated",
        purpose: "Dialogs, sheets and floating modal planes",
      },
      {
        key: "field",
        label: "Field",
        token: "--yg-field",
        purpose: "Secondary buttons, subtle fills and dark inputs",
      },
      {
        key: "hover",
        label: "Hover",
        token: "--yg-hover",
        purpose: "Hovered rows and pressed soft fills",
      },
      {
        key: "popover",
        label: "Popover",
        token: "--yg-popover",
        purpose: "Transient menus, selects and popovers",
      },
    ],
  },
  {
    id: "tier-text-borders",
    title: "Tier 2 & 3 · 4-level text and border hierarchy",
    caption: "Light and Dark text and border bindings",
    description:
      "Four text levels and four border tiers separate hairline architecture from ≥ 3:1 interactive indicator and focus boundaries.",
    roles: [
      {
        key: "text",
        label: "Primary text",
        token: "--yg-text",
        purpose: "Headings, body copy and active labels (≥ 4.5:1)",
      },
      {
        key: "muted",
        label: "Secondary text",
        token: "--yg-muted",
        purpose: "Supporting labels, metadata and help copy (≥ 4.5:1)",
      },
      {
        key: "text-subtle",
        label: "Subtle text",
        token: "--yg-text-subtle",
        purpose: "Placeholders, micro-indices and quiet captions",
      },
      {
        key: "text-disabled",
        label: "Disabled text",
        token: "--yg-text-disabled",
        purpose: "Unavailable control labels",
      },
      {
        key: "border-subtle",
        label: "Border subtle",
        token: "--yg-border-subtle",
        purpose: "Hairline dividers and static card frames",
      },
      {
        key: "border-control",
        label: "Border control",
        token: "--yg-border-control",
        purpose: "Resting input, select and outlined control edges",
      },
      {
        key: "border-strong",
        label: "Border strong",
        token: "--yg-border-strong",
        purpose: "Hovered and emphasized control boundaries (≥ 3:1)",
      },
      {
        key: "border-indicator",
        label: "Border indicator",
        token: "--yg-border-indicator",
        purpose: "Checkbox and radio resting indicators (≥ 3:1)",
      },
      {
        key: "focus-ring",
        label: "Focus ring",
        token: "--yg-focus-ring",
        purpose:
          "Pure achromatic Matte Charcoal / Grey-White keyboard :focus-visible ring (≥ 3:1, zero colored borders)",
      },
    ],
  },
  {
    id: "tier-brand",
    title: "Tier 4A · Monochrome ink, Matte Orange primary & mineral accent",
    caption: "Monochrome ink, primary brand and secondary accent bindings",
    description: `Monochrome Ink drives ordinary controls; Matte Orange (${BRAND_ORANGE}) with Matte Charcoal ink (${MATTE_CHARCOAL}) carries one commitment action per decision zone, and all chromatic fills stay identical across Day and Night.`,
    roles: [
      {
        key: "inverse",
        label: "Monochrome Ink",
        token: "--yg-inverse",
        purpose: "Default buttons, switches, checkboxes and sliders",
      },
      {
        key: "action",
        label: "Primary Matte Orange (Unified UI)",
        token: "--yg-action",
        purpose: `Unified ${BRAND_ORANGE} (orange.500) primary commitment fill paired strictly with ${MATTE_CHARCOAL} Matte Charcoal ink across Day and Night`,
      },
      {
        key: "brand-ink",
        label: "Matte Orange Text & Links",
        token: "--yg-brand-ink",
        purpose: `Adaptive AA brand text (${BRAND_DAY_INK} Day / ${BRAND_ORANGE} Night) for links, labels and charts`,
      },
      {
        key: "action-soft",
        label: "Orange soft well",
        token: "--yg-action-soft",
        purpose: "Tinted brand badges and selected accents (zero colored border)",
      },
      {
        key: "accent",
        label: "Secondary Mineral Coral",
        token: "--yg-accent",
        purpose: "Secondary warm mineral highlight (never primary CTA)",
      },
      {
        key: "accent-soft",
        label: "Coral soft well",
        token: "--yg-accent-soft",
        purpose: "Warm secondary tint for subtle callouts (zero colored border)",
      },
    ],
  },
  {
    id: "tier-signals",
    title: "Tier 4B · Operational status signals",
    caption: "Operational status signal bindings",
    description:
      "Operational semantics stay strictly separate from brand color: unified Day/Night matte enamel fills for buttons, dots and bars paired with adaptive AA inline text.",
    roles: [
      {
        key: "success-fill",
        label: "Success fill (Unified)",
        token: "--yg-success-fill",
        purpose: `Identical Day/Night Matte Botanical Sage (${SUCCESS_FILL}) fill paired with ${MATTE_PORCELAIN} ink`,
      },
      {
        key: "success",
        label: "Success text",
        token: "--yg-success",
        purpose: "Adaptive AA text for verified readings, live runtime and confirmed state",
      },
      {
        key: "success-soft",
        label: "Success soft",
        token: "--yg-success-soft",
        purpose: "Soft positive badge and notice fill",
      },
      {
        key: "warning-fill",
        label: "Warning fill (Unified)",
        token: "--yg-warning-fill",
        purpose: `Identical Day/Night Matte Signal Ochre (${WARNING_FILL}) fill paired with ${MATTE_CHARCOAL} ink`,
      },
      {
        key: "warning",
        label: "Warning text",
        token: "--yg-warning",
        purpose: "Adaptive AA text for flagged gates and items needing attention",
      },
      {
        key: "warning-soft",
        label: "Warning soft",
        token: "--yg-warning-soft",
        purpose: "Soft caution badge and notice fill",
      },
      {
        key: "danger-fill",
        label: "Danger fill (Unified)",
        token: "--yg-danger-fill",
        purpose: `Identical Day/Night Matte Kiln Red (${DANGER_FILL}) destructive fill paired with ${MATTE_PORCELAIN} ink`,
      },
      {
        key: "danger",
        label: "Danger text",
        token: "--yg-danger",
        purpose: "Adaptive AA text for destructive labels and validation errors",
      },
      {
        key: "danger-soft",
        label: "Danger soft",
        token: "--yg-danger-soft",
        purpose: "Soft destructive button and alert fill",
      },
    ],
  },
] as const;

const materialCards: readonly { id: Material; label: string; note: string }[] = [
  {
    id: "neutral",
    label: "Neutral (default)",
    note: "Glare-free matte grey-white Day and matte charcoal Night luminance ladder (zero #FFFFFF / #000000).",
  },
  {
    id: "paper",
    label: "Paper",
    note: "Warm editorial paper tint for reading and documentation surfaces.",
  },
  {
    id: "mist",
    label: "Mist",
    note: "Cool architectural mist tint for analytical and studio panels.",
  },
];

function SemanticRoles() {
  const [materialAppearance, setMaterialAppearance] = useState<"light" | "dark">("light");
  const modeIndex = materialAppearance === "light" ? 0 : 1;
  return (
    <Stack gap={24}>
      <Grid className="guide-tier-preview-grid" gap={12}>
        {(["light", "dark"] as const).map((mode) => (
          <Yogurt key={mode} appearance={mode} className="guide-tier-preview-card">
            <Stack gap={10}>
              <Inline justify="between" align="center" gap={8}>
                <Text className="guide-tier-preview-title">
                  {mode === "light" ? "Day · Matte Grey-White" : "Night · Matte Charcoal"}
                </Text>
                <Badge tone="brand">Matte Orange primary</Badge>
              </Inline>
              <div className="guide-tier-surface-strip">
                {(["canvas", "surface", "raised", "field", "hover"] as const).map((roleKey) => (
                  <div key={roleKey} className="guide-tier-chip-col">
                    <span
                      className="guide-tier-chip-box"
                      aria-hidden="true"
                      style={cssVars({
                        "--guide-swatch": resolveTokenColor(
                          getRoleSpec(uiRoles, roleKey, mode === "light" ? 0 : 1),
                        ),
                      })}
                    />
                    <Text variant="meta">{roleKey}</Text>
                  </div>
                ))}
              </div>
              <Inline gap={6}>
                <Badge tone="brand">Primary brand</Badge>
                <Badge tone="accent">Mineral Coral</Badge>
                <Badge tone="success">Verified</Badge>
                <Badge tone="warning">Flagged</Badge>
                <Badge tone="danger">Error</Badge>
              </Inline>
            </Stack>
          </Yogurt>
        ))}
      </Grid>
      {semanticRoleTiers.map((tier) => (
        <Stack key={tier.id} gap={8}>
          <Stack gap={2}>
            <Heading level={3}>{tier.title}</Heading>
            <Text variant="help">{tier.description}</Text>
          </Stack>
          <Table caption={tier.caption}>
            <thead>
              <tr>
                <th scope="col">Role</th>
                <th scope="col">Light</th>
                <th scope="col">Dark</th>
                <th scope="col">Usage</th>
              </tr>
            </thead>
            <tbody>
              {tier.roles.map(({ key, label, token, purpose }) => {
                const lightRef = getRoleSpec(uiRoles, key, 0);
                const darkRef = getRoleSpec(uiRoles, key, 1);
                const lightHex = resolveTokenColor(lightRef);
                const darkHex = resolveTokenColor(darkRef);
                return (
                  <tr key={key}>
                    <th scope="row">
                      <Stack gap={2}>
                        <Text>{label}</Text>
                        <span className="guide-role-token">{token}</span>
                      </Stack>
                    </th>
                    <td>
                      <span className="guide-role-swatch-cell">
                        <span
                          className="guide-role-chip"
                          aria-hidden="true"
                          style={cssVars({ "--guide-swatch": lightHex })}
                        />
                        <Stack gap={2}>
                          <Text variant="meta">{formatRoleRef(lightRef)}</Text>
                          <span className="guide-role-token">{lightHex}</span>
                        </Stack>
                      </span>
                    </td>
                    <td>
                      <span className="guide-role-swatch-cell">
                        <span
                          className="guide-role-chip"
                          aria-hidden="true"
                          style={cssVars({ "--guide-swatch": darkHex })}
                        />
                        <Stack gap={2}>
                          <Text variant="meta">{formatRoleRef(darkRef)}</Text>
                          <span className="guide-role-token">{darkHex}</span>
                        </Stack>
                      </span>
                    </td>
                    <td>
                      <Text variant="help">{purpose}</Text>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Stack>
      ))}
      <Stack gap={12}>
        <Inline justify="between" align="center" gap={12}>
          <Stack gap={4}>
            <Heading level={3}>Materials: Neutral, Paper and Mist</Heading>
            <Text variant="help">
              Every material overrides the complete surface, ink, inverse and border role set across
              Light and Dark appearances.
            </Text>
          </Stack>
          <SegmentedControl
            label="Material comparison appearance"
            value={materialAppearance}
            onValueChange={(next) => {
              if (next === "light" || next === "dark") setMaterialAppearance(next);
            }}
            options={[
              { id: "light", label: "Light" },
              { id: "dark", label: "Dark" },
            ]}
          />
        </Inline>
        <Grid className="guide-material-grid" gap={16}>
          {materialCards.map(({ id, label, note }) => {
            const roleSource = id === "neutral" ? uiRoles : { ...uiRoles, ...uiMaterials[id] };
            return (
              <Yogurt
                key={id}
                appearance={materialAppearance}
                material={id}
                className="guide-material-card"
              >
                <Stack gap={12}>
                  <Inline justify="between" align="center" gap={8}>
                    <Heading level={4}>{label}</Heading>
                    <Badge tone="neutral" variant="outline">
                      {materialAppearance}
                    </Badge>
                  </Inline>
                  <Text variant="help">{note}</Text>
                  <div className="guide-material-surface">
                    <Stack gap={8}>
                      <Text variant="meta">
                        Surface · {formatRoleRef(getRoleSpec(roleSource, "surface", modeIndex))}
                      </Text>
                      <div className="guide-material-raised">
                        <Inline justify="between" align="center" gap={8}>
                          <Stack gap={2}>
                            <Text>Raised card</Text>
                            <Text variant="meta">
                              {formatRoleRef(getRoleSpec(roleSource, "raised", modeIndex))}
                            </Text>
                          </Stack>
                          <Button size="compact" tone="brand">
                            Action
                          </Button>
                        </Inline>
                      </div>
                    </Stack>
                  </div>
                  <div className="guide-material-swatches">
                    {(["canvas", "surface", "raised", "field"] as const).map((roleKey) => {
                      const ref = getRoleSpec(roleSource, roleKey, modeIndex);
                      const hex = resolveTokenColor(ref);
                      return (
                        <div key={roleKey} className="guide-material-swatch">
                          <span aria-hidden="true" style={cssVars({ "--guide-swatch": hex })} />
                          <Text variant="meta">{roleKey}</Text>
                        </div>
                      );
                    })}
                  </div>
                </Stack>
              </Yogurt>
            );
          })}
        </Grid>
      </Stack>
    </Stack>
  );
}

function Palette() {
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
              id: "neutral-materials",
              heading: `Neutral material depth ramps · ${neutralRows.length} families × ${neutralShades.length} stops`,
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
            <Stack key={group.id} className="guide-color-group" gap={6}>
              <Text className="guide-color-group-label" variant="meta">
                {group.heading}
              </Text>
              <Stack
                className="guide-color-matrix"
                gap={4}
                style={cssVars({ "--guide-shades": group.shadeOrder.length })}
              >
                <Grid className="guide-color-row guide-color-header" gap={8} aria-hidden="true">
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
                  <Grid className="guide-color-row" gap={8} key={row.family}>
                    <Text className="guide-color-family" aria-hidden="true" variant="help">
                      {row.label}
                    </Text>
                    <RadioGroup
                      label={`${row.label} shades`}
                      presentation="swatches"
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

const agents = [
  { id: "014", name: "Arch · Sage", state: "Ready" },
  { id: "021", name: "Pear · Ochre", state: "Working" },
];
function Roster() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [dark, setDark] = useState(false);
  const results = agents.filter(
    (agent) =>
      (status === "All" || agent.state === status) &&
      `${agent.name} ${agent.id}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function clear() {
    setQuery("");
    setStatus("All");
    document.getElementById("agent-search")?.focus();
  }
  return (
    <Yogurt appearance={dark ? "dark" : "light"}>
      <Surface className="guide-panel" id="roster">
        <Stack gap={16}>
          <Inline gap={16}>
            <Heading level={3}>Agent roster</Heading>
            <Checkbox
              label="Dark surface"
              checked={dark}
              onCheckedChange={(value) => setDark(value === true)}
            />
          </Inline>
          <GuideGrid>
            <SearchField
              id="agent-search"
              label="Find an agent"
              placeholder="Name or ID"
              value={query}
              onValueChange={setQuery}
            />
            <Select
              id="agent-status"
              label="Status"
              value={status}
              options={["All", "Ready", "Working"].map((id) => ({ id, label: id }))}
              onValueChange={setStatus}
            />
          </GuideGrid>
          <Stack gap={4} id="agent-list">
            {results.map((agent) => (
              <Disclosure key={agent.id} label={`${agent.name} · ${agent.state}`}>
                <Text>Agent ID {agent.id}</Text>
              </Disclosure>
            ))}
            {!results.length && (
              <EmptyResult title="No matching agents.">Try another name, ID or status.</EmptyResult>
            )}
          </Stack>
          <Inline gap={12}>
            <Text role="status">
              {results.length} {results.length === 1 ? "agent" : "agents"}
            </Text>
            <Button emphasis="soft" disabled={!query && status === "All"} onClick={clear}>
              Clear filters
            </Button>
          </Inline>
        </Stack>
      </Surface>
    </Yogurt>
  );
}

export function SystemGuide() {
  return (
    <GuidePage
      title="Tokens"
      detail="The colors, type and dimensions behind OpenBoa products. See how they come together in the live agent roster."
      chapters={chapters}
    >
      <GuideSection id="color" title="Color">
        <Text>
          Compare lightness across all 21 color families: 3 calibrated 15-stop neutral material
          ramps (0–950) and 18 chromatic 11-stop families (50–950). Each color keeps its value
          across themes.
        </Text>
        <Palette />
        <Text>
          Check foreground and background together. Use a readable status word, such as{" "}
          <Badge tone="success">Ready</Badge>, alongside the color.
        </Text>
        <Link href="/tokens/brand.json" download>
          Download tokens
        </Link>
      </GuideSection>
      <GuideSection id="semantic-roles" title="Semantic roles">
        <Text>
          Four semantic tiers separate flat tonal surfaces, text and hairline borders, OpenBoa Matte
          Orange primary plus Mineral Coral secondary accents, and unified Day/Night operational
          status fills across Day and Night appearances.
        </Text>
        <SemanticRoles />
      </GuideSection>
      <GuideSection id="type" title="Typography">
        <Text>
          Choose the role first. A title introduces a page, body text explains it, and an interface
          label names an action or value.
        </Text>
        <Table caption="Rethink Sans type scale">
          <thead>
            <tr>
              <th scope="col">Role</th>
              <th scope="col">Size and line height</th>
              <th scope="col">Weight</th>
            </tr>
          </thead>
          <tbody>
            {roles.map(([name, size, role, tracking]) => {
              const weight =
                role === "caption" ? "var(--boa-weight-regular)" : `var(--boa-role-weight-${role})`;
              return (
                <tr key={name}>
                  <th scope="row">
                    <Text
                      className="guide-type-sample"
                      style={cssVars({
                        "--guide-type-size": `var(--boa-size-${size})`,
                        "--guide-type-line-height": `var(--boa-line-height-${size})`,
                        "--guide-type-weight": weight,
                        "--guide-type-tracking": `var(--boa-tracking-${tracking})`,
                      })}
                    >
                      {name}
                    </Text>
                  </th>
                  <td>
                    {tokens.type.size[size]} / {tokens.type.lineHeight[size]}
                  </td>
                  <td>
                    {role === "caption" ? tokens.type.weight.regular : tokens.type.roleWeight[role]}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
        <Text>
          Use tabular figures on comparable IDs, times and amounts.{" "}
          <Link href="/#logo">Choose a logo master</Link>.
        </Text>
      </GuideSection>
      <GuideSection id="dimensions" title="Dimensions">
        <Text>
          Use 4–6 px within a label group, 8–10 px between related controls and 24 px between
          groups.
        </Text>
        <GridList
          label="Spacing scale in pixels"
          minWidth={76}
          items={Object.keys(tokens.space).map((step) => ({
            id: step,
            content: (
              <Stack className="guide-spacing-sample" gap={8}>
                <span
                  aria-hidden="true"
                  style={cssVars({ "--guide-space-sample": `var(--boa-space-${step})` })}
                />
                <Text variant="meta">{step} px</Text>
              </Stack>
            ),
          }))}
        />
        <Inline gap={16}>
          <Link href="/components/button">Control sizes and corners</Link>
          <Link href="/components/disclosure-row">Surface motion</Link>
        </Inline>
      </GuideSection>
      <GuideSection id="screen-composition" title="Screen composition">
        <Text>
          Use PageHeader for the screen’s title and context. Align the title, body and actions to
          one reading edge.
        </Text>
        <Text>
          In an action group, put alternatives first and the single filled action last. Use links to
          open destinations and buttons to change state.
        </Text>
        <Inline gap={16}>
          <Link href="/components/top">Inspect PageHeader</Link>
          <Link href="/docs/design-system-rules.md">React composition rules</Link>
        </Inline>
      </GuideSection>
      <GuideSection id="controls" title="Controls">
        <Text>
          Keep the field label visible as someone types. Use Select for a short fixed list, Checkbox
          for an independent choice and Disclosure for details that can open in place.
        </Text>
        <Text>
          Name a button’s effect with a verb and an object. Pair status color with a visible word.
        </Text>
      </GuideSection>
      <GuideSection id="catalog" title="Component catalog">
        <Text>
          Begin with a familiar control. Compose around the task and document what happens when the
          data, available width or input changes.
        </Text>
        <Inline gap={16}>
          <Link href="/components">Component library</Link>
          <Link href="/patterns">Patterns</Link>
        </Inline>
      </GuideSection>
      <GuideSection id="components" title="Find an agent">
        <Text>
          Search narrows the list by name or ID. Status filters the same results. Open a row to
          reveal the agent’s ID.
        </Text>
        <Roster />
        <Disclosure label="Keyboard and recovery">
          <Text>
            Search for 014 and choose Working. Clear filters restores both agents and returns focus
            to the search field.
          </Text>
        </Disclosure>
      </GuideSection>
      <GuideSection id="handoff" title="Use in an app">
        <CodeBlock
          language="TSX"
          code={'import { Button } from "@openboa/yogurt";\n\n<Button>Save changes</Button>'}
        />
        <Inline gap={16}>
          <Link href="/adoption#platforms">Browser and desktop setup</Link>
          <Link href="/#files">Files and font license</Link>
        </Inline>
      </GuideSection>
    </GuidePage>
  );
}
