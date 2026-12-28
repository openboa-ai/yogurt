"use client";
import { Textarea as SDKTextarea } from "@ui-sdk/react/textarea";
import { MentionOptions, useMention } from "./mention-controller.js";

export function MentionPicker({
  label,
  people,
  value,
  onChange,
}: {
  label: string;
  people: { id: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  const mention = useMention({ people, value, onChange });
  return (
    <div className="yg-mention">
      <label className="yg-label" htmlFor={mention.id}>
        {label}
      </label>
      <div className="yg-mention-surface">
        <SDKTextarea
          id={mention.id}
          ref={mention.input}
          value={value}
          rows={2}
          placeholder="Write a comment"
          aria-describedby={`${mention.id}-hint`}
          {...mention.editorProps}
        />
        <span className="yg-mention-hint" id={`${mention.id}-hint`}>
          Type @ to mention
        </span>
        <MentionOptions mention={mention} />
      </div>
    </div>
  );
}
