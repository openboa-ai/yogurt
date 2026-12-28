"use client";

import { type ReactNode, useId, useRef, useState } from "react";
import { Button, IconButton } from "../controls/actions.js";
import { KineticGlyph } from "../controls/kinetic-glyph.js";
import { ActionMenu } from "../controls/layers.js";
import { PressTarget } from "../controls/press-target.js";
import { Icon } from "../foundation/foundation.js";
import { MentionOptions, useMention } from "./mention-controller.js";

export { MentionPicker } from "./motion-inputs.js";

import { PromptAction, PromptEditor } from "./prompt-shared.js";

function ComposerAttachment({
  name,
  detail,
  onRemove,
  progress,
}: {
  name: string;
  detail?: string;
  onRemove?: () => void;
  progress?: number;
}) {
  return (
    <div className="yg-attachment">
      <span className="yg-file-name">
        <strong>{name}</strong>
        {detail && <small>{detail}</small>}
      </span>
      {progress !== undefined && (
        <progress aria-label={`Upload ${name}`} value={progress} max={100} />
      )}{" "}
      {onRemove && <IconButton icon="close" label={`Remove ${name}`} onClick={onRemove} />}
    </div>
  );
}

export interface DraftAttachment {
  id: string;
  name: string;
  detail?: string;
  progress?: number;
}

export interface ComposerTool {
  id: string;
  label: string;
  disabled?: boolean;
}

export type ComposerRunState = "idle" | "running" | "paused" | "waiting";

export interface ComposerContextChip {
  id: string;
  label: string;
  tone?: "neutral" | "brand" | "accent" | "warning";
  tokens?: number;
  stale?: boolean;
  onRemove?: () => void;
  onInspect?: () => void;
}

const RUN_STATE_LABEL: Record<Exclude<ComposerRunState, "idle">, string> = {
  running: "Run active",
  paused: "Run paused",
  waiting: "Waiting for guidance",
};

function ComposerRunControlBar({
  runState,
  draft,
  onSteer,
  onPause,
  onResume,
  onFork,
  onTakeover,
  onStop,
}: {
  runState: Exclude<ComposerRunState, "idle">;
  draft: string;
  onSteer?: (guidance: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  onFork?: () => void;
  onTakeover?: () => void;
  onStop?: () => void;
}) {
  const glyphVariant = runState === "paused" ? "minus" : "asterisk";
  const glyphTone =
    runState === "waiting" ? "warning" : runState === "running" ? "brand" : "neutral";
  return (
    <section className="yg-run-control-bar" aria-label="Active run controls">
      <span className="yg-run-control-state" data-running={runState === "running" || undefined}>
        <KineticGlyph variant={glyphVariant} size={11} tone={glyphTone} />
        <span>{RUN_STATE_LABEL[runState]}</span>
      </span>
      <div className="yg-run-control-actions">
        {onSteer && (
          <Button
            emphasis="soft"
            size="compact"
            disabled={!draft.trim()}
            onClick={() => onSteer(draft.trim())}
          >
            Steer
          </Button>
        )}
        {runState === "paused" && onResume && (
          <Button emphasis="quiet" size="compact" onClick={onResume}>
            Resume
          </Button>
        )}
        {runState === "running" && onPause && (
          <Button emphasis="quiet" size="compact" onClick={onPause}>
            Pause
          </Button>
        )}
        {onFork && (
          <Button emphasis="quiet" size="compact" onClick={onFork}>
            Fork
          </Button>
        )}
        {onTakeover && (
          <Button emphasis="quiet" size="compact" onClick={onTakeover}>
            Takeover
          </Button>
        )}
        {onStop && (
          <Button emphasis="quiet" tone="danger" size="compact" onClick={onStop}>
            Abort
          </Button>
        )}
      </div>
    </section>
  );
}

function formatContextTokens(tokens: number): string {
  if (!Number.isFinite(tokens) || tokens < 0) return "—";
  const rounded = Math.round(tokens);
  if (rounded < 1000) return String(rounded);
  const scaled = Math.round(rounded / 100) / 10;
  return `${scaled}k`;
}

/**
 * Legacy prompt/chat composer kept for `@openboa/yogurt@2.0` compatibility.
 * @deprecated Prefer task-scoped `WorkDirection`, `CommandBar`, and `ApprovalFolio` for agent steering.
 */
export function Composer({
  value,
  onValueChange,
  onSend,
  attachments = [],
  onRemoveAttachment,
  onAddAttachment,
  tools = [],
  onTool,
  pending = false,
  onStop,
  runState = "idle",
  onSteer,
  onPause,
  onResume,
  onFork,
  onTakeover,
  label = "Message",
  placeholder,
  toolLabel = "Tools",
  sendTone = "neutral",
  error,
  companion,
  header,
  contextChips,
  shortcutHint,
  mentionPeople,
}: {
  value: string;
  onValueChange: (value: string) => void;
  onSend: (message: { text: string; attachmentIds: string[] }) => void;
  attachments?: readonly DraftAttachment[];
  onRemoveAttachment?: (id: string) => void;
  onAddAttachment?: () => void;
  tools?: readonly ComposerTool[];
  onTool?: (id: string) => void;
  pending?: boolean;
  onStop?: () => void;
  runState?: ComposerRunState;
  onSteer?: (guidance: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  onFork?: () => void;
  onTakeover?: () => void;
  label?: string;
  placeholder?: string;
  toolLabel?: string;
  sendTone?: "brand" | "neutral";
  error?: string;
  companion?: ReactNode;
  header?: ReactNode;
  contextChips?: readonly ComposerContextChip[];
  shortcutHint?: string;
  mentionPeople?: readonly { id: string; label: string }[];
}) {
  const id = useId();
  const mention = useMention({
    people: mentionPeople,
    value,
    onChange: onValueChange,
    collapsedOnly: true,
  });
  const composingRef = useRef(false);
  const [composing, setComposing] = useState(false);
  const text = value.trim();
  const ready =
    !pending &&
    !composing &&
    (text.length > 0 || attachments.length > 0) &&
    attachments.every((item) => item.progress == null || item.progress >= 100);
  const hasHeader = Boolean(header);
  return (
    <form
      className="yg-composer yg-prompt-shared"
      aria-label={`${label} composer`}
      aria-busy={pending || undefined}
      onSubmit={(event) => {
        event.preventDefault();
        if (ready && !composingRef.current)
          onSend({ text, attachmentIds: attachments.map((item) => item.id) });
      }}
    >
      {hasHeader && <div className="yg-composer-header">{header}</div>}
      {runState !== "idle" && (
        <ComposerRunControlBar
          runState={runState}
          draft={value}
          onSteer={onSteer}
          onPause={onPause}
          onResume={onResume}
          onFork={onFork}
          onTakeover={onTakeover}
          onStop={onStop}
        />
      )}
      {attachments.length > 0 && (
        <ul className="yg-composer-sources" aria-label="Attachments">
          {attachments.map((item) => (
            <li key={item.id}>
              <ComposerAttachment
                name={item.name}
                detail={item.detail}
                progress={item.progress}
                onRemove={onRemoveAttachment && (() => onRemoveAttachment(item.id))}
              />
            </li>
          ))}
        </ul>
      )}
      <PromptEditor
        id={id}
        aria-label={label}
        aria-describedby={error ? `${id}-error` : undefined}
        placeholder={placeholder ?? label}
        rows={1}
        value={value}
        {...(mentionPeople === undefined
          ? {
              onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) =>
                onValueChange(event.currentTarget.value),
            }
          : mention.editorProps)}
        onCompositionStart={(event) => {
          composingRef.current = true;
          setComposing(true);
          mention.editorProps.onCompositionStart?.(event);
        }}
        onCompositionEnd={(event) => {
          composingRef.current = false;
          setComposing(false);
          mention.editorProps.onCompositionEnd?.(event);
        }}
        onKeyDown={(event) => {
          if (mentionPeople !== undefined) mention.editorProps.onKeyDown?.(event);
          if (
            !event.defaultPrevented &&
            event.key === "Enter" &&
            (event.metaKey || event.ctrlKey) &&
            !event.nativeEvent.isComposing &&
            !composingRef.current &&
            ready
          ) {
            event.preventDefault();
            onSend({ text, attachmentIds: attachments.map((item) => item.id) });
          }
        }}
        inputRef={mentionPeople === undefined ? undefined : mention.input}
        after={mentionPeople === undefined ? undefined : <MentionOptions mention={mention} />}
      />
      {error && (
        <span className="yg-error" id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
      <div className="yg-composer-footer">
        <div className="yg-composer-tools">
          {onAddAttachment && (
            <IconButton
              icon="plus"
              label="Attach"
              emphasis="soft"
              size="compact"
              onClick={onAddAttachment}
              disabled={pending}
            />
          )}
          {!pending && onTool && tools.length > 0 && (
            <ActionMenu
              label={toolLabel}
              triggerSize="compact"
              items={[...tools]}
              onSelect={onTool}
            />
          )}
          {contextChips?.map((chip) => (
            <span
              key={chip.id}
              className="yg-composer-chip"
              data-tone={chip.stale ? "warning" : (chip.tone ?? "neutral")}
            >
              {chip.onInspect ? (
                <PressTarget
                  type="button"
                  className="yg-composer-chip-trigger"
                  onClick={chip.onInspect}
                >
                  <span>{chip.label}</span>
                  {chip.tokens !== undefined && (
                    <span className="yg-meta">{formatContextTokens(chip.tokens)}</span>
                  )}
                </PressTarget>
              ) : (
                <>
                  <span>{chip.label}</span>
                  {chip.tokens !== undefined && (
                    <span className="yg-meta">{formatContextTokens(chip.tokens)}</span>
                  )}
                </>
              )}
              {chip.onRemove && (
                <PressTarget
                  type="button"
                  className="yg-composer-chip-remove"
                  aria-label={`Remove ${chip.label}`}
                  onClick={chip.onRemove}
                >
                  <Icon name="close" size={14} />
                </PressTarget>
              )}
            </span>
          ))}
        </div>
        <div className="yg-composer-tools">
          {companion}
          {shortcutHint && (
            <span className="yg-composer-hint" aria-hidden="true">
              {shortcutHint}
            </span>
          )}
          <PromptAction
            busy={pending}
            onStop={onStop}
            renderComposer={(button, stopping) =>
              stopping ? (
                <Button
                  key="stop"
                  ref={button}
                  className="yg-shared-action"
                  emphasis="soft"
                  size="compact"
                  onClick={onStop}
                >
                  Stop
                </Button>
              ) : (
                <Button
                  key="send"
                  ref={button}
                  className="yg-shared-action yg-composer-send"
                  data-icon-only=""
                  aria-label="Send"
                  tone={sendTone}
                  size="compact"
                  type="submit"
                  disabled={!ready}
                  pending={pending}
                >
                  <Icon name="send" />
                </Button>
              )
            }
          />
        </div>
      </div>
    </form>
  );
}

export type VoiceState = "idle" | "recording" | "review" | "unavailable";

export function VoiceControl({
  state,
  duration,
  preview,
  onStart,
  onStop,
  onSend,
  onDiscard,
}: {
  state: VoiceState;
  duration?: string;
  preview?: ReactNode;
  onStart?: () => void;
  onStop?: () => void;
  onSend?: () => void;
  onDiscard?: () => void;
}) {
  const labels: Record<VoiceState, string> = {
    idle: "Ready to record",
    recording: "Recording",
    review: "Review voice note",
    unavailable: "Voice unavailable",
  };
  return (
    <section className="yg-voice" aria-label="Voice note" data-state={state}>
      <span className="yg-voice-state" role="status">
        {labels[state]}
      </span>
      {duration && (
        <span className="yg-meta">
          <span className="yg-sr-only">Duration </span>
          {duration}
        </span>
      )}
      {state === "review" && preview}
      {state === "idle" && onStart && (
        <Button emphasis="soft" onClick={onStart}>
          Record
        </Button>
      )}
      {state === "recording" && onStop && (
        <Button emphasis="soft" onClick={onStop}>
          Stop recording
        </Button>
      )}
      {state === "review" && onSend && <Button onClick={onSend}>Send voice note</Button>}
      {state !== "idle" && state !== "unavailable" && onDiscard && (
        <Button emphasis="quiet" onClick={onDiscard}>
          Discard voice note
        </Button>
      )}
    </section>
  );
}
