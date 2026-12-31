import { Button } from "@openboa/yogurt/button";
import { Inline } from "@openboa/yogurt/inline";
import { TextField } from "@openboa/yogurt/text-field";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";

// A single proposed change, submitted only after confirmation. The product owns identity and validation.
export function Decision({ revision, values, ...props }) {
  const [saved, remember] = useState(null);
  const editButton = useRef(null);
  const restore = () => requestAnimationFrame(() => editButton.current?.focus());
  if (typeof revision !== "string" || !revision.trim() || !values || !Object.keys(values).length) {
    return <p role="status">No proposal to review yet.</p>;
  }
  if (!Object.values(values).every(isField)) {
    return <p role="status">The proposal is incomplete.</p>;
  }
  // Field order is presentation. Preserve array order and the exact submitted values.
  const identity = (fields) =>
    JSON.stringify([
      revision,
      Object.keys(fields)
        .sort()
        .map((key) => [key, fields[key]]),
    ]);
  const key = identity(values);
  return (
    <Review
      key={key}
      values={values}
      {...props}
      previous={saved?.key === key ? saved.before : null}
      remember={(next) => remember({ key: identity(next), before: values })}
      editButton={editButton}
      restore={restore}
    />
  );
}

function isField(value) {
  if (typeof value === "string") return true;
  return (
    Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === "string")
  );
}

function receiptOf(reply) {
  if (reply?.success === true && typeof reply.receipt === "string" && reply.receipt.trim()) {
    const text = reply.receipt.trim();
    const message = /^(confirmed|updated|completed|submitted)\b/i.test(text)
      ? text
      : `Confirmed · Receipt ${text}`;
    return { state: "done", message };
  }
  if (reply?.success === false && typeof reply.error === "string" && reply.error.trim()) {
    return { state: "rejected", message: reply.error };
  }
  return {
    state: "unknown",
    message: "Outcome unknown. Check the original request before retrying.",
  };
}

function Review({
  values,
  labels = {},
  fieldHelp,
  previous,
  remember,
  onChange,
  onConfirm,
  onStop,
  onCheck,
  action,
  blocked: reason,
  editButton,
  restore,
}) {
  const blocked = reason || (typeof onConfirm !== "function" ? "Submission unavailable." : "");
  const [editing, edit] = useState(false);
  const [result, set] = useState({ state: "review" });
  const lock = useRef(false);
  const busy = result.state === "sending" || result.state === "checking";
  const unknown = result.state === "unknown" || result.state === "checking";
  const closed = result.state === "done" || result.state === "stopped";

  function stop() {
    if (lock.current) return;
    lock.current = true;
    set({ state: "stopped", message: "Stopped. Nothing was sent." });
    edit(false);
    onStop?.();
  }

  async function run() {
    if (lock.current || editing || closed || (!unknown && blocked)) return;
    lock.current = true;
    set({
      state: unknown ? "checking" : "sending",
      message: unknown ? "Checking…" : "Submitting…",
    });
    let reply;
    try {
      reply = await (unknown ? onCheck(values) : onConfirm(values));
    } catch {
      // Missing acknowledgement does not prove rejection.
    }
    set(receiptOf(reply));
  }

  useLayoutEffect(() => {
    lock.current = ["sending", "checking", "done", "stopped"].includes(result.state);
  }, [result]);

  return (
    <section className="work-decision" aria-label="Review">
      {editing ? (
        <EditValues
          values={values}
          labels={labels}
          fieldHelp={fieldHelp}
          stop={stop}
          cancel={() => {
            edit(false);
            restore();
          }}
          save={(draft) => {
            edit(false);
            set({ state: "review" });
            remember(draft);
            onChange(draft);
            restore();
          }}
        />
      ) : (
        <ReviewFields values={values} labels={labels} previous={!closed && previous} />
      )}
      <div role="status">{result.message || blocked}</div>
      {!(editing || closed || unknown) && (
        <Inline wrap gap={8}>
          <Button type="button" emphasis="filled" disabled={!!blocked || busy} onClick={run}>
            {result.state === "rejected" ? "Retry" : action || "Confirm"}
          </Button>
          {onChange && (
            <Button
              ref={editButton}
              type="button"
              emphasis="soft"
              disabled={busy}
              onClick={() => edit(true)}
            >
              Edit details
            </Button>
          )}
          <Button type="button" emphasis="quiet" disabled={busy} onClick={stop}>
            Stop
          </Button>
        </Inline>
      )}
      {unknown && onCheck && (
        <Button type="button" emphasis="soft" disabled={busy} onClick={run}>
          Check status
        </Button>
      )}
    </section>
  );
}

export function ReviewFields({ values, labels, previous }) {
  return (
    <dl>
      {Object.entries(values).flatMap(([key, value]) =>
        [value].flat().map((item, index) => (
          <Fragment key={JSON.stringify([key, index])}>
            <dt>{fieldLabel(labels, key, value, index)}</dt>
            <dd>
              {previous && <Prior value={previous[key]} index={index} current={item} />}
              <span>{item || "—"}</span>
            </dd>
          </Fragment>
        )),
      )}
    </dl>
  );
}

function Prior({ value, index, current }) {
  const old = Array.isArray(value) ? value[index] : value;
  if (typeof old !== "string" || old === current) return null;
  return (
    <del>
      <span className="yg-sr-only">Previously </span>
      {old || "—"}
    </del>
  );
}

function fieldLabel(labels, key, value, index) {
  return [labels[key] ?? key, Array.isArray(value) ? index + 1 : ""].join(" ").trim();
}

export function EditValues({ values, labels, save, cancel, stop, validate, onDraft, fieldHelp }) {
  const [draft, edit] = useState(values);
  const warning = validate?.(draft);
  const form = useRef(null);
  useEffect(() => {
    form.current?.querySelector("input")?.focus();
  }, []);
  function update(key, index, next) {
    const old = draft[key];
    const value = Array.isArray(old) ? old.map((v, i) => (i === index ? next : v)) : next;
    const updated = { ...draft, [key]: value };
    edit(updated);
    onDraft?.(updated);
  }
  return (
    <form
      ref={form}
      onSubmit={(event) => {
        event.preventDefault();
        if (!warning) save(draft);
      }}
    >
      {Object.entries(draft).flatMap(([key, value]) =>
        [value]
          .flat()
          .map((item, index) => (
            <TextField
              key={JSON.stringify([key, index])}
              label={fieldLabel(labels, key, value, index)}
              help={fieldHelp?.(key, item, index)}
              value={item}
              onChange={(event) => update(key, index, event.target.value)}
            />
          )),
      )}
      {warning && <div role="status">{warning}</div>}
      <Inline wrap gap={8}>
        <Button type="submit" emphasis="soft" disabled={!!warning}>
          Save changes
        </Button>
        <Button type="button" emphasis="quiet" onClick={cancel}>
          Cancel edit
        </Button>
        <Button type="button" emphasis="quiet" onClick={stop}>
          Stop
        </Button>
      </Inline>
    </form>
  );
}
