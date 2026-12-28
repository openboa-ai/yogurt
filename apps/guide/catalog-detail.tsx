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
import { type ComponentType, useCallback } from "react";
import {
  byId,
  type CatalogEntry,
  type GuidanceInfo,
  installSnippet,
  previewLayout,
  previewName,
  variants,
} from "./catalog-index";
import { BlockExample } from "./examples/block-examples";
import { scopedExamples } from "./examples/scoped-examples";
import { Example } from "./examples/ui-examples";
import { sectionHref } from "./routing";

// The embedded guide can run local form examples while its frame blocks navigation.
function submitPreviewForm(event: globalThis.MouseEvent, container: HTMLDivElement) {
  if (event.defaultPrevented || !(event.target instanceof Element)) return;
  const submitter = event.target.closest("button, input");
  if (
    !(submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement) ||
    (submitter.type !== "submit" && submitter.type !== "image") ||
    submitter.matches(":disabled")
  )
    return;
  const form = submitter.form;
  if (!form || !container.contains(form)) return;
  event.preventDefault();
  if (!form.noValidate && !submitter.formNoValidate && !form.reportValidity()) return;
  form.dispatchEvent(new SubmitEvent("submit", { bubbles: true, cancelable: true, submitter }));
}

function SpecimenStage({
  id,
  entry,
  appearance,
  inlinePreview,
  activePreview,
  motionPreview: MotionPreview,
}: {
  id: string;
  entry: CatalogEntry;
  appearance: "light" | "dark";
  inlinePreview: boolean;
  activePreview: string | undefined;
  motionPreview?: ComponentType<{ id: string }>;
}) {
  const ScopedExample = scopedExamples[id];

  const attachPreviewRef = useCallback(
    (container: HTMLDivElement | null) => {
      if (!inlinePreview || !container) return;
      const handleClick = (event: globalThis.MouseEvent) => submitPreviewForm(event, container);
      container.addEventListener("click", handleClick);
      return () => container.removeEventListener("click", handleClick);
    },
    [inlinePreview],
  );

  function renderPreview() {
    if (MotionPreview && activePreview) return <MotionPreview id={activePreview} />;
    if (entry.family === "Blocks") return <BlockExample id={id} />;
    if (ScopedExample) return <ScopedExample id={id} />;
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
      <div ref={attachPreviewRef} className="specimen-inner">
        {renderPreview()}
      </div>
    </Yogurt>
  );
}

function CatalogGuidanceSection({
  guidance,
  onGo,
}: {
  guidance: GuidanceInfo;
  onGo: (next: string) => void;
}) {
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
              <Link
                key={companion}
                emphasis="soft"
                href={sectionHref("components", companion)}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  onGo(companion);
                }}
              >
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
  ["button-group", "ButtonGroup"],
  ["action-menu", "ActionMenu"],
  ["toggle", "Toggle"],
  ["confirm-dialog", "ConfirmDialog"],
] as const;

const offlineButtonActions = [
  ["copy-button", "Copy"],
  ["hold-button", "Hold to confirm"],
  ["icon-button", "IconButton"],
  ["action-menu", "ActionMenu"],
  ["confirm-dialog", "ConfirmDialog"],
] as const;

function RelatedButtonActions({ hosted }: { hosted: boolean }) {
  const actions = hosted ? hostedButtonActions : offlineButtonActions;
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

function CatalogDeprecationNotice({
  replacedBy,
  onGo,
}: {
  replacedBy: readonly string[];
  onGo: (next: string) => void;
}) {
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
                <Link
                  key={targetId}
                  emphasis="soft"
                  href={sectionHref("components", targetId)}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    onGo(targetId);
                  }}
                >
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
  inlinePreview,
  motionPreview,
  showCode,
  onToggleCode,
  hosted,
  onGo,
}: {
  id: string;
  entry: CatalogEntry;
  appearance: "light" | "dark";
  previewChoices: readonly string[] | undefined;
  activePreview: string | undefined;
  inlinePreview: boolean;
  motionPreview?: ComponentType<{ id: string }>;
  showCode: boolean;
  onToggleCode: () => void;
  hosted: boolean;
  onGo: (next: string) => void;
}) {
  const guidance =
    "guidance" in entry && typeof entry.guidance === "object" ? entry.guidance : undefined;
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
          {replacedBy && <CatalogDeprecationNotice replacedBy={replacedBy} onGo={onGo} />}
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
                {"tier" in entry
                  ? "Load the stylesheet once at the app root. Mount the component inside Yogurt."
                  : "Add the editable block to your project."}
              </Text>
              <CodeBlock
                language={entry.family === "Blocks" ? "Shell" : "TypeScript"}
                code={installSnippet(entry, activePreview)}
              />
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
            inlinePreview={inlinePreview}
            activePreview={activePreview}
            motionPreview={motionPreview}
          />
        </div>
        {guidance && <CatalogGuidanceSection guidance={guidance} onGo={onGo} />}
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
      {id === "button" && <RelatedButtonActions hosted={hosted} />}
    </>
  );
}
