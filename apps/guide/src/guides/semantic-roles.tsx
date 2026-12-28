import {
  Badge,
  cssVars,
  Grid,
  Heading,
  Inline,
  Stack,
  Surface,
  Table,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import {
  BRAND_DAY_INK,
  BRAND_ORANGE,
  DANGER_FILL,
  MATTE_CHARCOAL,
  MATTE_PORCELAIN,
  SUCCESS_FILL,
  WARNING_FILL,
} from "../brand/brand-colors";
import { formatRoleRef, getRoleSpec, resolveTokenColor, uiRoles } from "./palette";

const semanticRoleTiers = [
  {
    id: "tier-surfaces",
    title: "Tier 1 · Surface luminance ladder",
    caption: "Light and Dark surface bindings",
    description:
      "Keep panels close to the page color. Recess the track and lift the selected item. Check both appearances before adding an edge.",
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
        purpose: "Resting panels and secondary surfaces",
      },
      {
        key: "raised",
        label: "Raised",
        token: "--yg-raised",
        purpose: "Subtle cards and explicitly raised panels",
      },
      {
        key: "group-surface",
        label: "Group",
        token: "--yg-group-surface",
        purpose: "Default cards, tables, run history and approvals",
      },
      {
        key: "edit-surface",
        label: "Editing",
        token: "--yg-edit-surface",
        purpose: "Focused fields on the page. Grouped fields use the thumb fill.",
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
        purpose: "Text inputs, selectors and recessed tracks",
      },
      {
        key: "hover",
        label: "Hover",
        token: "--yg-hover",
        purpose: "Hovered rows and fields",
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

export function SemanticRoles() {
  return (
    <Stack gap={24}>
      <Grid className="guide-tier-preview-grid" gap={12}>
        {(["light", "dark"] as const).map((mode) => (
          <Yogurt key={mode} appearance={mode}>
            <Surface variant="canvas" gap={10}>
              <Inline justify="between" gap={8}>
                <Text variant="label">
                  {mode === "light" ? "Light" : "Dark"} ·{" "}
                  {resolveTokenColor(getRoleSpec(uiRoles, "canvas", mode === "light" ? 0 : 1))}
                </Text>
                <Badge tone="brand">Matte Orange primary</Badge>
              </Inline>
              <div className="guide-tier-surface-strip">
                {(["canvas", "field", "raised", "hover", "popover"] as const).map((roleKey) => (
                  <Stack key={roleKey} gap={4}>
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
                  </Stack>
                ))}
              </div>
              <Inline>
                <Badge tone="brand">Primary brand</Badge>
                <Badge tone="accent">Mineral Coral</Badge>
                <Badge tone="success">Verified</Badge>
                <Badge tone="warning">Flagged</Badge>
                <Badge tone="danger">Error</Badge>
              </Inline>
            </Surface>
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
                        <Text as="code" variant="meta">
                          {token}
                        </Text>
                      </Stack>
                    </th>
                    <td>
                      <Inline wrap={false} gap={8} className="guide-role-swatch-cell">
                        <span
                          className="guide-role-chip"
                          aria-hidden="true"
                          style={cssVars({ "--guide-swatch": lightHex })}
                        />
                        <Stack gap={2}>
                          <Text variant="meta">{formatRoleRef(lightRef)}</Text>
                          <Text as="code" variant="meta">
                            {lightHex}
                          </Text>
                        </Stack>
                      </Inline>
                    </td>
                    <td>
                      <Inline wrap={false} gap={8} className="guide-role-swatch-cell">
                        <span
                          className="guide-role-chip"
                          aria-hidden="true"
                          style={cssVars({ "--guide-swatch": darkHex })}
                        />
                        <Stack gap={2}>
                          <Text variant="meta">{formatRoleRef(darkRef)}</Text>
                          <Text as="code" variant="meta">
                            {darkHex}
                          </Text>
                        </Stack>
                      </Inline>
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
    </Stack>
  );
}
