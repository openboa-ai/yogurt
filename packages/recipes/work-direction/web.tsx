"use client";
import {
  Button,
  ButtonGroup,
  Card,
  CausalShutter,
  FieldError,
  Stack,
  Text,
  Textarea,
} from "@openboa/yogurt";
import { type ReactNode, useId } from "react";

export interface DirectionDraft {
  objectId: string;
  revision: string;
  value: string;
}

// Host controls keep their own focus and motion. Only resolve a replacement sentence.
function DirectionCopy({ children }: { children: ReactNode }) {
  return typeof children === "string" ? (
    <CausalShutter triggerKey={children}>{children}</CausalShutter>
  ) : (
    children
  );
}

/** A host-owned edit to an identified object. Saving is conditional on the observed revision. */
export function WorkDirection({
  title,
  label,
  observed,
  draft,
  scope,
  unchanged,
  pending = false,
  error,
  onChange,
  onDiscard,
  onSave,
}: {
  title: string;
  label: string;
  observed: DirectionDraft;
  draft: DirectionDraft;
  scope: ReactNode;
  unchanged?: ReactNode;
  pending?: boolean;
  error?: string;
  onChange: (next: DirectionDraft) => void;
  onDiscard: () => void;
  onSave: (next: DirectionDraft) => void;
}) {
  const context = useId();
  if (draft.objectId !== observed.objectId) {
    return (
      <Card className="yg-direction">
        <Stack gap={12}>
          <FieldError role="alert">
            This edit belongs to another item. Return to that item or discard this draft to
            continue.
          </FieldError>
          <ButtonGroup label="Draft actions" justify="end">
            <Button
              type="button"
              size="compact"
              emphasis="quiet"
              disabled={pending}
              onClick={onDiscard}
            >
              Discard
            </Button>
          </ButtonGroup>
        </Stack>
      </Card>
    );
  }
  const stale = draft.revision !== observed.revision;
  const changed = draft.value !== observed.value;
  const previous = changed && !stale ? observed.value : "";
  const ready = !stale && !pending && draft.value.trim().length > 0 && changed;
  const revisionCopy = stale
    ? `Revision ${draft.revision} · current ${observed.revision}`
    : `Revision ${draft.revision}`;
  return (
    <form
      aria-label={title}
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) onSave(draft);
      }}
    >
      <Card className="yg-direction">
        <Stack gap={12}>
          <div className="yg-direction-heading">
            <Text variant="label">{title}</Text>
            <CausalShutter triggerKey={revisionCopy}>
              <Text variant="meta" mono>
                {revisionCopy}
              </Text>
            </CausalShutter>
          </div>
          <Stack gap={4}>
            <Textarea
              label={label}
              rows={2}
              className="yg-direction-line"
              aria-describedby={context}
              value={draft.value}
              readOnly={pending || stale}
              onChange={(event) => onChange({ ...draft, value: event.target.value })}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing || event.shiftKey)
                  return;
                event.preventDefault();
                if (ready) event.currentTarget.form?.requestSubmit();
              }}
            />
            <CausalShutter triggerKey={previous}>
              {previous && (
                <div className="yg-direction-row">
                  <span aria-hidden="true">−</span>
                  <Text variant="help">
                    <span className="yg-sr-only">Previous value </span>
                    <del>{previous}</del>
                  </Text>
                </div>
              )}
            </CausalShutter>
          </Stack>
          <div id={context}>
            <Stack gap={6}>
              {stale ? (
                <FieldError role="alert">
                  The original changed to revision {observed.revision}. Your draft is preserved.
                  Discard it to review the current version.
                </FieldError>
              ) : (
                <>
                  <div className="yg-direction-row">
                    <span aria-hidden="true">+</span>
                    <DirectionCopy>{scope}</DirectionCopy>
                  </div>
                  {unchanged && (
                    <div className="yg-direction-row" data-retained="">
                      <span aria-hidden="true">=</span>
                      <DirectionCopy>{unchanged}</DirectionCopy>
                    </div>
                  )}
                </>
              )}
              {error && <FieldError role="alert">{error}</FieldError>}
            </Stack>
          </div>
          <ButtonGroup label="Draft actions" justify="end">
            <Button
              type="button"
              size="compact"
              emphasis="quiet"
              disabled={pending}
              onClick={onDiscard}
            >
              Discard
            </Button>
            <Button
              type="submit"
              size="compact"
              tone="neutral"
              emphasis="filled"
              disabled={!ready}
              pending={pending}
              pendingLabel="Saving"
            >
              Save change
            </Button>
          </ButtonGroup>
        </Stack>
      </Card>
    </form>
  );
}
