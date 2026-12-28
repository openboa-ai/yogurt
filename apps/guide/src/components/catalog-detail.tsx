import {
  Badge,
  Button,
  CodeBlock,
  Heading,
  Icon,
  Inline,
  Link,
  Notice,
  PageHeader,
  Stack,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import motion from "@openboa/yogurt/motion";
import type { ComponentType } from "react";
import { Example } from "../examples/specimens/ui-examples";
import { sectionHref } from "../routing";
import {
  byId,
  type CatalogEntry,
  type GuidanceInfo,
  installSnippet,
  previewLayout,
  previewName,
  variants,
} from "./catalog-index";
import type { PreviewId } from "./component-previews";

function SpecimenStage({
  id,
  entry,
  appearance,
  activePreview,
  motionPreview: MotionPreview,
}: {
  id: string;
  entry: CatalogEntry;
  appearance: "light" | "dark";
  activePreview: PreviewId | undefined;
  motionPreview?: ComponentType<{ id: PreviewId }>;
}) {
  function renderPreview() {
    if (MotionPreview && activePreview) return <MotionPreview id={activePreview} />;
    return <Example id={id} />;
  }

  return (
    <Yogurt
      appearance={appearance}
      className="specimen"
      data-component={id}
      data-layout={previewLayout(entry)}
      key={id + (activePreview ?? "")}
    >
      <div className="specimen-inner">{renderPreview()}</div>
    </Yogurt>
  );
}

function CatalogGuidanceSection({ guidance }: { guidance: GuidanceInfo }) {
  return (
    <section className="catalog-guidance" aria-label="Component guidance">
      <Stack gap={4}>
        <Heading level={2} variant="label">
          When to use
        </Heading>
        <Text>{guidance.useWhen}</Text>
        <Text variant="help">{guidance.avoid}</Text>
      </Stack>
      <Stack gap={4}>
        <Heading level={2} variant="label">
          Check in your product
        </Heading>
        <Text>{guidance.check}</Text>
        <Text variant="help">{guidance.verify.join(" · ")}</Text>
      </Stack>
      {guidance.combineWith.length > 0 && (
        <Inline className="catalog-guidance-links">
          <Text variant="help">Works with</Text>
          {guidance.combineWith.map((companion) => {
            const component = byId.get(companion);
            return (
              <Link key={companion} emphasis="soft" href={sectionHref("components", companion)}>
                {component?.name ?? companion}
              </Link>
            );
          })}
        </Inline>
      )}
    </section>
  );
}

const hostedButtonActions = [
  ["icon-button", "IconButton"],
  ["copy-button", "Copy"],
  ["action-menu", "ActionMenu"],
  ["toggle", "Toggle"],
  ["confirm-dialog", "ConfirmDialog"],
] as const;

function RelatedButtonActions() {
  const actions = hostedButtonActions;
  return (
    <Stack className="related-actions" gap={8}>
      <Heading variant="label">Related actions</Heading>
      <Text variant="help">Use a dedicated control when the action has its own state or menu.</Text>
      <Inline>
        {actions.map(([targetId, label]) => (
          <Link key={targetId} emphasis="soft" href={sectionHref("components", targetId)}>
            {label}
          </Link>
        ))}
      </Inline>
    </Stack>
  );
}

function deprecationReplacements(entry: CatalogEntry): readonly string[] | null {
  if (!("status" in entry) || entry.status !== "deprecated") return null;
  return "replacedBy" in entry && Array.isArray(entry.replacedBy) ? entry.replacedBy : [];
}

function CatalogDeprecationNotice({ replacedBy }: { replacedBy: readonly string[] }) {
  return (
    <div className="catalog-deprecation">
      <Notice tone="warning" title="Deprecated compatibility entry">
        <Stack>
          <Text variant="help">
            Existing integrations can keep this component. For new work, use one of these
            replacements.
          </Text>
          <Inline className="catalog-guidance-links">
            {replacedBy.map((targetId) => {
              const replacement = byId.get(targetId);
              return (
                <Link key={targetId} emphasis="soft" href={sectionHref("components", targetId)}>
                  {replacement?.name ?? targetId}
                </Link>
              );
            })}
          </Inline>
        </Stack>
      </Notice>
    </div>
  );
}

export function CatalogEntryDetail({
  id,
  entry,
  appearance,
  previewChoices,
  activePreview,
  motionPreview,
  showCode,
  onToggleCode,
}: {
  id: string;
  entry: CatalogEntry;
  appearance: "light" | "dark";
  previewChoices: readonly string[] | undefined;
  activePreview: PreviewId | undefined;
  motionPreview?: ComponentType<{ id: PreviewId }>;
  showCode: boolean;
  onToggleCode: () => void;
}) {
  const guidance = entry.guidance;
  const replacedBy = deprecationReplacements(entry);
  return (
    <>
      <div className="catalog-reference" data-layout={previewLayout(entry)}>
        <div className="catalog-example">
          <PageHeader
            className="catalog-intro"
            title={entry.name}
            detail={entry.description}
            eyebrow={entry.family}
            action={replacedBy ? <Badge tone="warning">Deprecated</Badge> : undefined}
          />
          {replacedBy && <CatalogDeprecationNotice replacedBy={replacedBy} />}
          <Inline className="preview-tools" justify="between">
            <Heading level={2} variant="label">
              Preview
            </Heading>
            <Button emphasis="soft" aria-expanded={showCode} onClick={onToggleCode}>
              Use in a project
              <Icon name={showCode ? "down" : "next"} />
            </Button>
          </Inline>
          {showCode && (
            <Stack className="install-code">
              <Text variant="help">
                Load the stylesheet once at the app root. Mount the component inside Yogurt.
              </Text>
              <CodeBlock language="TypeScript" code={installSnippet(entry)} />
              {motion
                .filter((item) => item.id === id)
                .map((item) => (
                  <Text variant="help" key={item.id}>
                    <strong>{item.role}</strong> · {item.treatment}
                  </Text>
                ))}
            </Stack>
          )}

          {previewChoices && (
            <Inline className="preview-variant-links">
              <Link
                emphasis={activePreview ? "quiet" : "soft"}
                href={sectionHref("components", id)}
                aria-current={!activePreview ? "page" : undefined}
              >
                Default
              </Link>
              {previewChoices.map((key) => (
                <Link
                  key={key}
                  emphasis={activePreview === key ? "soft" : "quiet"}
                  href={`${sectionHref("components", id)}?preview=${key}`}
                  aria-current={activePreview === key ? "page" : undefined}
                >
                  {previewName(key)}
                </Link>
              ))}
            </Inline>
          )}
          <SpecimenStage
            id={id}
            entry={entry}
            appearance={appearance}
            activePreview={activePreview}
            motionPreview={motionPreview}
          />
        </div>
        <CatalogGuidanceSection guidance={guidance} />
      </div>
      {variants.has(id) && (
        <section className="variation">
          <Heading variant="label">Variations</Heading>
          <Yogurt
            appearance={appearance}
            className="specimen variant-body"
            data-variant-component={id}
            data-layout={previewLayout(entry)}
            key={id}
          >
            <div className="specimen-inner">
              <Example id={id} variation />
            </div>
          </Yogurt>
        </section>
      )}
      {id === "button" && <RelatedButtonActions />}
    </>
  );
}
