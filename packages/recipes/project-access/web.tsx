"use client";

import {
  ActionMenu,
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  FieldError,
  FormRow,
  Inline,
  List,
  ListRow,
  Select,
  Stack,
  Status,
  TextField,
} from "@openboa/yogurt";
import { useRef, useState } from "react";

export type ProjectRole = "view" | "edit";
type Member = { id: string; name: string; detail?: string; role: ProjectRole | "owner" };
const roles = [
  { id: "view", label: "Can view" },
  { id: "edit", label: "Can edit" },
];

function parseProjectRole(value: string): ProjectRole | undefined {
  return value === "view" || value === "edit" ? value : undefined;
}

export function ProjectAccess({
  project,
  revision,
  members,
  onInvite,
  onChangeRole,
  onRemove,
  pending = false,
  error,
}: {
  project: { id: string; name: string };
  revision: string;
  members: readonly Member[];
  onInvite?: (
    projectId: string,
    email: string,
    role: ProjectRole,
    revision: string,
  ) => void | Promise<void>;
  onChangeRole?: (projectId: string, memberId: string, role: ProjectRole, revision: string) => void;
  onRemove?: (projectId: string, memberId: string, revision: string) => void | Promise<void>;
  pending?: boolean;
  error?: string;
}) {
  return (
    <AccessForm
      key={project.id}
      {...{ project, revision, members, onInvite, onChangeRole, onRemove, pending, error }}
    />
  );
}

type AccessProps = Parameters<typeof ProjectAccess>[0];

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    (typeof value === "object" || typeof value === "function") &&
    value !== null &&
    "then" in value &&
    typeof value.then === "function"
  );
}

function buildRemoveDecision(
  review: { id: string; name: string; revision: string },
  liveMember: Member | undefined,
  revision: string,
  hasRemove: boolean,
  pending: boolean,
) {
  return {
    id: review.id,
    revision: liveMember && hasRemove ? revision : `${review.revision}:removed`,
    title: `Remove ${liveMember?.name ?? review.name}?`,
    consequence: !hasRemove
      ? "Removing members is no longer permitted."
      : liveMember
        ? "They will lose access to this project."
        : "This member is no longer in the access list.",
    confirmLabel: "Remove access",
    available: !pending && Boolean(liveMember && hasRemove),
    destructive: true,
  };
}

function AccessForm({
  project,
  revision,
  members,
  onInvite,
  onChangeRole,
  onRemove,
  pending,
  error,
}: AccessProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ProjectRole>("view");
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const invitingRef = useRef(false);
  const [review, setReview] = useState<{ id: string; name: string; revision: string }>();
  const [copyFeedback, setCopyFeedback] = useState<{ id: string; state: "copied" | "failed" }>();
  const copyRequestSeq = useRef(0);
  const liveMember = review
    ? members.find((item) => item.id === review.id && item.role !== "owner")
    : undefined;
  const inviteBusy = Boolean(pending || inviting);

  async function copyMemberId(id: string) {
    const seq = ++copyRequestSeq.current;
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      setCopyFeedback({ id, state: "failed" });
      return;
    }
    try {
      await navigator.clipboard.writeText(id);
      if (copyRequestSeq.current === seq) {
        setCopyFeedback({ id, state: "copied" });
      }
    } catch {
      if (copyRequestSeq.current === seq) {
        setCopyFeedback({ id, state: "failed" });
      }
    }
  }

  return (
    <Card
      title={`${project.name} access`}
      description="Invite collaborators and manage project permissions."
      headerAction={
        <Badge tone="neutral" dot={false}>
          {members.length} {members.length === 1 ? "member" : "members"}
        </Badge>
      }
    >
      <Stack gap={16}>
        {onInvite && (
          <form
            aria-label="Invite to project"
            onSubmit={(event) => {
              event.preventDefault();
              const trimmed = email.trim();
              if (inviteBusy || invitingRef.current || !trimmed) return;
              invitingRef.current = true;
              setInviteError(null);
              try {
                const result = onInvite(project.id, trimmed, role, revision);
                if (isPromiseLike(result)) {
                  setInviting(true);
                  void Promise.resolve(result)
                    .then(() => {
                      setEmail("");
                    })
                    .catch((err: unknown) => {
                      setInviteError(
                        err instanceof Error && err.message
                          ? err.message
                          : "Could not send invite.",
                      );
                    })
                    .finally(() => {
                      invitingRef.current = false;
                      setInviting(false);
                    });
                } else {
                  invitingRef.current = false;
                  setEmail("");
                }
              } catch (err: unknown) {
                invitingRef.current = false;
                setInviteError(
                  err instanceof Error && err.message ? err.message : "Could not send invite.",
                );
              }
            }}
          >
            <FormRow className="yg-access-invite" align="end">
              <TextField
                label="Email"
                type="email"
                placeholder="name@openboa.ai"
                autoComplete="email"
                required
                disabled={inviteBusy}
                value={email}
                onChange={(event) => {
                  setEmail(event.currentTarget.value);
                  if (inviteError) setInviteError(null);
                }}
              />
              <Select
                label="Role"
                className="yg-access-role-select"
                value={role}
                disabled={inviteBusy}
                options={roles}
                onValueChange={(next) => {
                  const parsed = parseProjectRole(next);
                  if (parsed) {
                    setRole(parsed);
                    if (inviteError) setInviteError(null);
                  }
                }}
              />
              <Button
                type="submit"
                emphasis="filled"
                tone="brand"
                pending={inviteBusy}
                pendingLabel="Inviting"
                disabled={!email.trim()}
              >
                Invite
              </Button>
            </FormRow>
          </form>
        )}
        {(error || inviteError) && <FieldError role="alert">{error || inviteError}</FieldError>}
        <List label="People with access" divided className="yg-access-list">
          {members.map((item) => (
            <ListRow
              key={item.id}
              leading={<Avatar label={item.name} size={28} />}
              title={item.name}
              inlineMeta={
                item.role === "owner" ? (
                  <Badge tone="neutral" variant="soft">
                    Owner
                  </Badge>
                ) : undefined
              }
              description={item.detail}
              value={
                item.role === "owner"
                  ? "Full control"
                  : !onChangeRole
                    ? roles.find((entry) => entry.id === item.role)?.label
                    : undefined
              }
              actions={
                item.role === "owner" ? undefined : (
                  <Inline gap={6} wrap={false} className="yg-access-member-controls">
                    {onChangeRole && (
                      <Select
                        label={`Access for ${item.name}`}
                        hiddenLabel
                        size="compact"
                        className="yg-access-role-select"
                        value={item.role}
                        options={roles}
                        disabled={pending}
                        onValueChange={(next) => {
                          const parsed = parseProjectRole(next);
                          if (parsed) onChangeRole(project.id, item.id, parsed, revision);
                        }}
                      />
                    )}
                    <ActionMenu
                      label={`Actions for ${item.name}`}
                      triggerVariant="more"
                      triggerSize="compact"
                      onSelect={(actionId) => {
                        if (actionId === "copy-id") void copyMemberId(item.id);
                        else if (actionId === "remove")
                          setReview({ id: item.id, name: item.name, revision });
                      }}
                      items={[
                        { id: "copy-id", label: "Copy member ID" },
                        ...(onRemove
                          ? [
                              {
                                id: "remove",
                                label: "Remove",
                                tone: "danger" as const,
                                separatorBefore: true,
                              },
                            ]
                          : []),
                      ]}
                    />
                  </Inline>
                )
              }
            />
          ))}
        </List>
        {copyFeedback?.state === "copied" && (
          <Status tone="success">Copied member ID: {copyFeedback.id}</Status>
        )}
        {copyFeedback?.state === "failed" && (
          <Status tone="danger">
            Could not copy member ID ({copyFeedback.id}). Select it manually.
          </Status>
        )}
        {review && (
          <ConfirmDialog
            open
            pending={pending}
            onOpenChange={(open) => {
              if (!open) setReview(undefined);
            }}
            decision={buildRemoveDecision(
              review,
              liveMember,
              revision,
              Boolean(onRemove),
              Boolean(pending),
            )}
            onConfirm={(original) => {
              if (pending || !liveMember || !onRemove) return;
              return onRemove(project.id, original.id, original.revision);
            }}
          />
        )}
      </Stack>
    </Card>
  );
}
