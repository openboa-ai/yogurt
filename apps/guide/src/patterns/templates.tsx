import "@openboa/yogurt/agent-kit.css";
import {
  Button,
  CausalShutter,
  Heading,
  Icon,
  Inline,
  Link,
  PageHeader,
  Stack,
  Surface,
  Text,
} from "@openboa/yogurt";
import blocks from "@openboa/yogurt/blocks";
import { lazy, useState } from "react";
import { PatternGallery } from "./template-directory";
import "./templates.css";

const TemplateDetail = lazy(() =>
  import("./template-detail").then((m) => ({ default: m.TemplateDetail })),
);
const BlockExample = lazy(() =>
  import("../examples/specimens/block-examples").then((m) => ({ default: m.BlockExample })),
);

const fullWidthBlocks = new Set([
  "collection-browser",
  "agent-workspace",
  "project-workspace",
  "agent-sidebar",
  "project-sidebar",
]);

type CatalogBlock = (typeof blocks)[number];

const studioBlockIds = new Set([
  "agent-workspace",
  "agent-sidebar",
  "work-direction",
  "agent-profile",
]);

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
  return <TemplateDetail id={id} appearance={appearance} />;
}
