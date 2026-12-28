import {
  cssVars,
  Heading,
  Inline,
  PageHeader,
  ProjectMark,
  Select,
  Stack,
  Text,
} from "@openboa/yogurt";
import brand from "@openboa/yogurt/brand";
import palette from "@openboa/yogurt/palette";
import language from "@openboa/yogurt/terms";
import ui from "@openboa/yogurt/tokens";
import { useState } from "react";

type RoleToken = string | { readonly token: string; readonly alpha: number };

const paletteColors: Record<string, Record<string, string>> = palette.color;
const roleEntries: Record<string, readonly RoleToken[]> = ui.roles;

function resolveRolePath(entry: RoleToken | undefined): string {
  if (!entry) return "";
  return typeof entry === "string" ? entry : entry.token;
}

function resolveColor(path: string): string {
  const [family, step] = path.split(".");
  if (!family || !step) return "";
  return paletteColors[family]?.[step] ?? "";
}

export function BrandTokens() {
  const [mode, setMode] = useState<"light" | "dark">("light");
  const index = mode === "light" ? 0 : 1;
  return (
    <div className="brand-reference">
      <PageHeader
        className="catalog-intro"
        title="Brand & tokens"
        eyebrow="OpenBoa"
        detail={language.terms.find((term) => term.id === "repository.yogurt")?.description}
      />
      <Stack gap={24}>
        <Stack gap={12}>
          <Heading>{brand.companyLine}</Heading>
          <Inline gap={16}>
            <ProjectMark project="openboa" size={42} />
            <ProjectMark project="yogurt" />
            <ProjectMark project="sourdough" />
            <ProjectMark project="meatball" />
          </Inline>
          <Text>{brand.rules[0]?.body}</Text>
          <Text variant="help">{brand.rules[1]?.body}</Text>
        </Stack>
        <Stack gap={12}>
          <Heading>Palette roles</Heading>
          <div className="brand-mode">
            <Select
              label="Appearance"
              layout="horizontal"
              options={[
                { id: "light", label: "Light" },
                { id: "dark", label: "Dark" },
              ]}
              value={mode}
              onValueChange={(next) => {
                if (next === "light" || next === "dark") setMode(next);
              }}
            />
          </div>
          <div className="brand-role-grid">
            {[
              "canvas",
              "surface",
              "field",
              "text",
              "muted",
              "brand",
              "action",
              "action-soft",
              "danger-fill",
              "danger",
              "success-fill",
              "success",
              "warning-fill",
              "warning",
              "accent",
            ].map((key) => {
              const path = resolveRolePath(roleEntries[key]?.[index]);
              const value = resolveColor(path);
              return (
                <div key={key}>
                  <span style={cssVars({ "--guide-role-swatch": value })} />
                  <div>
                    {key}
                    <small>
                      {path} · {value}
                    </small>
                  </div>
                </div>
              );
            })}
          </div>
        </Stack>
        <Stack gap={12}>
          <Heading>Working rules</Heading>
          <dl>
            {brand.rules.slice(2).map((rule) => (
              <div key={rule.id}>
                <dt>{rule.title}</dt>
                <dd>{rule.body}</dd>
              </div>
            ))}
          </dl>
        </Stack>
        <Stack gap={12}>
          <Heading>Product language</Heading>
          <dl>
            {language.terms
              .filter((t) => t.id.startsWith("action.") || t.id.startsWith("state."))
              .map((t) => (
                <div key={t.id}>
                  <dt>{t.term}</dt>
                  <dd>{t.context}</dd>
                </div>
              ))}
          </dl>
        </Stack>
      </Stack>
    </div>
  );
}
