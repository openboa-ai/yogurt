"use client";

import {
  AgentAvatar,
  Button,
  ButtonGroup,
  Card,
  FieldError,
  FieldGroup,
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  type Option,
  Select,
  Stack,
  Textarea,
  TextField,
} from "@openboa/yogurt";
import { useId, useRef, useState } from "react";

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    (typeof value === "object" || typeof value === "function") &&
    value !== null &&
    "then" in value &&
    typeof value.then === "function"
  );
}

function formatTokenLabel(token: string): string {
  return token ? `${token.slice(0, 1).toUpperCase()}${token.slice(1)}` : token;
}

const LIVING_CULTURE_OPTIONS: Option[] = LIVING_CULTURE_FORMS.flatMap((form) =>
  LIVING_CULTURE_PIGMENTS.map((pigment) => ({
    id: `${form}-${pigment}`,
    label: `${formatTokenLabel(form)} · ${formatTokenLabel(pigment)}`,
  })),
);

export interface AgentProfileDraft {
  name: string;
  appearance: string;
  scopeId: string;
  instructions: string;
}

interface AgentProfileProps {
  agentId: string;
  draft: AgentProfileDraft;
  saved: AgentProfileDraft;
  scopes: Option[];
  onChange: (draft: AgentProfileDraft) => void;
  onSave: (agentId: string, draft: AgentProfileDraft) => void | Promise<void>;
  pending?: boolean;
  error?: string;
}

export function AgentProfile(props: AgentProfileProps) {
  return <AgentProfileForm key={props.agentId} {...props} />;
}

function AgentProfileForm({
  agentId,
  draft,
  saved,
  scopes,
  onChange,
  onSave,
  pending = false,
  error,
}: AgentProfileProps) {
  const formId = useId();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const savingRef = useRef(false);
  const busy = Boolean(pending || saving);
  const dirty =
    draft.name.trim() !== saved.name.trim() ||
    draft.appearance !== saved.appearance ||
    draft.scopeId !== saved.scopeId ||
    draft.instructions !== saved.instructions;
  const scopeAvailable = scopes.some((scope) => scope.id === draft.scopeId && !scope.disabled);
  const scopeUnavailableError =
    draft.scopeId && !scopeAvailable
      ? "The assigned scope is unavailable. Choose another scope to save."
      : undefined;
  const canSave = dirty && draft.name.trim() !== "" && scopeAvailable;
  const updateDraft = (next: AgentProfileDraft) => {
    if (saveError) setSaveError(null);
    onChange(next);
  };
  return (
    <Card
      title="Agent profile"
      description="Configure agent identity, memory scope, and working instructions."
      headerAction={
        <span aria-hidden="true">
          <AgentAvatar agent={draft.appearance} size={28} />
        </span>
      }
      action={
        <ButtonGroup label="Agent profile actions" justify="end">
          <Button emphasis="quiet" disabled={!dirty || busy} onClick={() => updateDraft(saved)}>
            Discard
          </Button>
          <Button
            type="submit"
            form={formId}
            emphasis="filled"
            tone="brand"
            disabled={!canSave || busy}
            pending={busy}
            pendingLabel="Saving"
          >
            Save profile
          </Button>
        </ButtonGroup>
      }
    >
      <form
        id={formId}
        aria-label="Agent profile"
        onSubmit={(event) => {
          event.preventDefault();
          if (!canSave || busy || savingRef.current) return;
          savingRef.current = true;
          setSaveError(null);
          try {
            const result = onSave(agentId, { ...draft, name: draft.name.trim() });
            if (isPromiseLike(result)) {
              setSaving(true);
              void Promise.resolve(result)
                .catch((err: unknown) => {
                  setSaveError(
                    err instanceof Error && err.message ? err.message : "Could not save profile.",
                  );
                })
                .finally(() => {
                  savingRef.current = false;
                  setSaving(false);
                });
            } else {
              savingRef.current = false;
            }
          } catch (err: unknown) {
            savingRef.current = false;
            setSaveError(
              err instanceof Error && err.message ? err.message : "Could not save profile.",
            );
          }
        }}
      >
        <Stack gap={12}>
          <FieldGroup legend="Identity">
            <TextField
              label="Name"
              value={draft.name}
              disabled={busy}
              required
              onChange={(event) => updateDraft({ ...draft, name: event.target.value })}
            />
            <Select
              label="Living culture"
              value={draft.appearance}
              disabled={busy}
              options={
                LIVING_CULTURE_OPTIONS.some((entry) => entry.id === draft.appearance) ||
                !draft.appearance
                  ? LIVING_CULTURE_OPTIONS
                  : [{ id: draft.appearance, label: draft.appearance }, ...LIVING_CULTURE_OPTIONS]
              }
              onValueChange={(appearance) => {
                if (appearance) updateDraft({ ...draft, appearance });
              }}
            />
          </FieldGroup>
          <FieldGroup legend="Scope & instructions">
            <Select
              label="Memory scope"
              value={scopeAvailable ? draft.scopeId : ""}
              placeholder="Choose an available scope"
              help="Choose where this agent uses its working context."
              error={scopeUnavailableError}
              required
              options={scopes}
              disabled={busy}
              onValueChange={(scopeId) => updateDraft({ ...draft, scopeId })}
            />
            <Textarea
              label="Working instructions"
              value={draft.instructions}
              disabled={busy}
              rows={3}
              onChange={(event) => updateDraft({ ...draft, instructions: event.target.value })}
            />
          </FieldGroup>
          {(error || saveError) && <FieldError role="alert">{error || saveError}</FieldError>}
        </Stack>
      </form>
    </Card>
  );
}
