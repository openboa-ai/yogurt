import {
  Button,
  CausalShutter,
  Heading,
  Icon,
  Inline,
  Link,
  PageHeader,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarLayout,
  SidebarTrigger,
  Stack,
  Surface,
  Text,
} from "@openboa/yogurt";
import blocks from "@openboa/yogurt/blocks";
import { useState } from "react";
import { BlockExample } from "../examples/block-examples";
import { AccountPreview } from "../examples/templates/account";
import { dashboard, galleryGroups, studies } from "../examples/templates/catalog";
import { DashboardPreview } from "../examples/templates/dashboard";
import { NavigationPreview } from "../examples/templates/navigation";
import { recipeFamilies } from "../examples/templates/recipes";
import { ChartStudy, ComposeStudy, TypeStudy } from "../examples/templates/studies";
import { PatternGallery, TemplateFamily } from "./template-directory";
import "./templates.css";

const paths = (id: string) => `/patterns/${id}`;
const groups = galleryGroups.flatMap((group) => group.items);
const fullWidthBlocks = new Set([
  "agent-workspace",
  "project-workspace",
  "agent-sidebar",
  "project-sidebar",
]);

const variantComponents: Record<string, string[]> = {
  dropdown: ["action-menu"],
  popover: ["popover"],
  dialog: ["dialog"],
  calendar: ["calendar"],
  dual: ["record-facts"],
};

const related = {
  compose: ["card", "button", "switch", "record-facts"],
  type: ["heading", "stack", "text", "execution-timeline"],
  chart: ["chart", "segmented-control"],
  dashboard: ["sidebar-layout", "execution-timeline", "chart", "table", "search-field"],
  account: ["text-field", "button", "notice", "agent-mesh"],
  navigation: ["sidebar-layout", "card", "textarea"],
  variants: variantComponents,
};

type CatalogBlock = (typeof blocks)[number];

const studioBlockIds = new Set([
  "agent-workspace",
  "agent-sidebar",
  "work-direction",
  "agent-profile",
]);

function relatedComponentsFor(id: string, account: boolean): string[] {
  if (id === dashboard.id) return related.dashboard;
  if (account) return related.account;
  if (id === "compose" || id === "type" || id === "chart") return related[id];
  return [...related.navigation, ...(related.variants[id] ?? [])];
}

function StudyPatternStage({
  id,
  appearance,
  account,
}: {
  id: string;
  appearance: "light" | "dark";
  account: boolean;
}) {
  if (id === "compose") return <ComposeStudy key={appearance} guideAppearance={appearance} />;
  if (id === "type") return <TypeStudy />;
  if (id === "chart") return <ChartStudy />;
  if (id === dashboard.id) return <DashboardPreview />;
  if (account) return <AccountPreview id={id} />;
  return <NavigationPreview id={id} />;
}

function BlockPatternView({
  block,
  id,
  reset,
  onReset,
}: {
  block: CatalogBlock;
  id: string;
  reset: number;
  onReset: () => void;
}) {
  return (
    <main className="guide-templates pattern-detail">
      <Stack gap={16}>
        <PageHeader
          className="pattern-detail-header"
          title={block.name}
          detail={block.description}
          action={
            <Link href="/patterns" emphasis="quiet">
              <Icon name="back" size={14} />
              All patterns
            </Link>
          }
        />
        <div className="template-preview">
          <Inline justify="between" className="template-preview-heading">
            <Heading variant="label" level={2}>
              Sample preview
            </Heading>
            <Button emphasis="quiet" onClick={onReset}>
              <Icon name="refresh" size={14} />
              Reset preview
            </Button>
          </Inline>
          <Surface
            variant={fullWidthBlocks.has(id) ? "raised" : "recessed"}
            className="template-stage"
            data-layout={fullWidthBlocks.has(id) ? "full" : "centered"}
            data-pattern-stage={id}
          >
            <CausalShutter triggerKey={`${id}:${reset}`}>
              <BlockExample key={`${id}:${reset}`} id={id} />
            </CausalShutter>
          </Surface>
        </div>
        <div className="pattern-notes">
          <Stack gap={8}>
            <Heading level={2}>When to use it</Heading>
            <Text>{block.guidance}</Text>
            {studioBlockIds.has(id) && <Link href="/examples">See it in Sourdough Studio</Link>}
          </Stack>
          <Stack gap={8}>
            <Heading level={2}>Components used</Heading>
            <Inline className="template-component-links">
              {block.components.map((component) => (
                <Link key={component} emphasis="soft" href={`/components/${component}`}>
                  {component}
                </Link>
              ))}
            </Inline>
          </Stack>
        </div>
      </Stack>
    </main>
  );
}

export function Templates({ id = "", appearance }: { id?: string; appearance: "light" | "dark" }) {
  const [reset, setReset] = useState(0);
  if (!id) return <PatternGallery />;
  const block = blocks.find((item) => item.id === id);
  if (block) {
    return (
      <BlockPatternView
        block={block}
        id={id}
        reset={reset}
        onReset={() => setReset((value) => value + 1)}
      />
    );
  }
  const family = recipeFamilies.find(
    (group) => group.id === id || group.recipes.some((recipe) => recipe.id === id),
  );
  if (family) return <TemplateFamily family={family} initialId={id} appearance={appearance} />;
  const entry = groups.find((item) => item.id === id);
  const group = galleryGroups.find((itemGroup) => itemGroup.items.some((item) => item.id === id));
  if (!entry || !group)
    return (
      <main className="guide-templates">
        <PageHeader
          title="Pattern not found"
          action={<Link href="/patterns">Browse patterns</Link>}
        />
      </main>
    );
  const account = id.startsWith("signin-") || id.startsWith("signup-");
  const components = relatedComponentsFor(id, account);

  return (
    <main className="guide-templates">
      <SidebarLayout
        label="Pattern directory"
        variant="flat"
        width="13rem"
        drawerAt={810}
        navigation={
          <SidebarContent label="Pattern directory">
            <SidebarGroup label="Patterns">
              <SidebarItem label="All patterns" href="/patterns" />
              {studies.map((item) => (
                <SidebarItem
                  key={item.id}
                  label={item.title}
                  active={item.id === id}
                  href={paths(item.id)}
                />
              ))}
            </SidebarGroup>
            {group.label !== "Studies" && group.items.length > 1 && (
              <SidebarGroup label={group.label}>
                {group.items.map((item) => (
                  <SidebarItem
                    key={item.id}
                    label={item.title}
                    active={item.id === id}
                    href={paths(item.id)}
                  />
                ))}
              </SidebarGroup>
            )}
          </SidebarContent>
        }
      >
        <Stack gap={24} className="template-detail">
          <PageHeader title={entry.title} detail={entry.detail} eyebrow={group.label} />
          <div className="template-preview">
            <Inline justify="between" className="template-preview-heading">
              <Inline>
                <SidebarTrigger label="Browse patterns" />
                <Heading variant="label" level={2}>
                  Sample preview
                </Heading>
              </Inline>
              <Button emphasis="quiet" onClick={() => setReset((value) => value + 1)}>
                Reset preview
              </Button>
            </Inline>
            <Surface className="template-stage">
              <CausalShutter mode="dither" triggerKey={reset}>
                <StudyPatternStage
                  key={`${id}:${reset}`}
                  id={id}
                  appearance={appearance}
                  account={account}
                />
              </CausalShutter>
            </Surface>
          </div>
          <Stack gap={8}>
            <Heading level={2}>Components used</Heading>
            <Inline className="template-component-links">
              {components.map((item) => (
                <Link key={item} emphasis="soft" href={`/components/${item}`}>
                  {item}
                </Link>
              ))}
            </Inline>
            {studies.some((item) => item.id === id) && (
              <Text variant="help">
                Use these building blocks in the full workspace example.{" "}
                <Link href="/examples/sourdough">Open Sourdough</Link>
              </Text>
            )}
          </Stack>
        </Stack>
      </SidebarLayout>
    </main>
  );
}
