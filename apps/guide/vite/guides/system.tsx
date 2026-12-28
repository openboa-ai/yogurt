import {
  Badge,
  Button,
  Checkbox,
  CodeBlock,
  cssVars,
  Disclosure,
  EmptyResult,
  GridList,
  Heading,
  Inline,
  Link,
  SearchField,
  Select,
  Stack,
  Surface,
  Table,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import tokens from "@openboa/yogurt/palette";
import { useState } from "react";
import { GuideGrid, GuidePage, GuideSection } from "./layout";
import { Palette } from "./palette";
import { SemanticRoles } from "./semantic-roles";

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
          Use the canvas role for page backgrounds. It follows the appearance of the host. Compare
          the grayscale and color ramps below to choose ink and accents.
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
          Start with Stack or Inline for related controls and Grid for panels. Give each group one
          inset. Let labels wrap and keep errors beside their fields.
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
          <Link href="/components/button">Control height and corners</Link>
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
          Fields and actions share a {tokens.control.regular} px minimum height in forms, toolbars
          and tables. Wrap the row when it runs out of room. Allow larger text to grow the control.
        </Text>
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
