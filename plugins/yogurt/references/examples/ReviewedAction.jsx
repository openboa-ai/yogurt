// Editable host adapter. The host owns permission, revision checks and deduplication.
import { Button } from "@openboa/yogurt/button";
import { Inline } from "@openboa/yogurt/inline";
import { Stack } from "@openboa/yogurt/stack";
import { useLayoutEffect, useRef, useState } from "react";

import { EditValues, ReviewFields } from "./Decision.jsx";

// Only a local review can provide the earlier values.
const priorReview = Symbol("prior review");

const interruptedReview = Symbol("interrupted review");

function fieldKey(labels, values) {
  if (!labels || !values) return null;
  const keys = Object.keys(labels).sort();
  if (
    !keys.length ||
    keys.length !== Object.keys(values).length ||
    !keys.every((key) => Object.hasOwn(values, key) && typeof values[key] === "string")
  )
    return null;
  return JSON.stringify(keys.map((key) => [key, values[key]]));
}

const unknown = { state: "unknown", message: "Check the outcome before continuing." };

function matches(request, response) {
  return (
    response?.id === request.id &&
    (request.revision === undefined
      ? typeof response.revision === "string" && !!response.revision.trim()
      : response.revision === request.revision) &&
    ["ready", "retryable", "pending", "unknown", "confirmed"].includes(response.state) &&
    typeof response.message === "string" &&
    response.message.trim().length > 0
  );
}

function rejection(status) {
  const receipt = status.rejectionReceipt;
  return status.state === "retryable" && typeof receipt === "string" ? receipt.trim() : "";
}

function approveRetry(status, next, spent) {
  if (status.revision !== next.revision || status.reviewKey !== next.reviewKey) return false;
  const key = rejection(next);
  if (key !== rejection(status)) return false;
  if (key) spent.add(key);
  return true;
}

function reviewMessage(next, previous, fields) {
  const names =
    previous && fields
      ? Object.keys(fields)
          .filter((key) => previous[key] !== next.values[key])
          .map((key) => fields[key])
      : [];
  if (fields && next.state === "ready" && next.message === "Ready for your review.") {
    return names.length
      ? `Review changes to ${names.join(", ")} before continuing.`
      : "A new version is ready for review.";
  }
  const review = names.length ? `Review again: ${names.join(", ")}.` : "Review again.";
  return `Status changed. ${review} ${next.message}`;
}

function changedReview(status, next, fields) {
  const changed = status.reviewKey && status.reviewKey !== next.reviewKey;
  return {
    ...next,
    [priorReview]: changed ? status.values : null,
    message: reviewMessage(next, changed && status.values, fields),
  };
}

// A fast host can replace the reviewed details between taps of one double tap.
function useReviewHold(status) {
  const [held, hold] = useState(false);
  useLayoutEffect(() => {
    if (!Object.hasOwn(status, priorReview)) {
      hold(false);
      return;
    }
    hold(true);
    const timer = setTimeout(() => hold(false), 500);
    return () => clearTimeout(timer);
  }, [status]);
  return held;
}

function retryStatus(status, spent, requireReceipt) {
  if (status.state !== "retryable") return status;
  const key = rejection(status);
  if (key ? spent.has(key) : requireReceipt) return unknown;
  return status;
}

// A stale replica cannot make accepted work eligible for submission.
function reconcileStatus(status, next, retain) {
  const keepReceipt = status.state === "confirmed" && next.state !== "confirmed";
  const keepPending =
    status.state === "pending" && (next.state === "ready" || next.state === "unknown");
  if (keepReceipt || keepPending) return { ...status, stale: true };
  if (retain && status.values && next.state === "unknown" && !next.values) {
    return { ...next, values: status.values, reviewed: true };
  }
  return next;
}

// Supply an immutable request. Change its revision on edits or replaced evidence.
export function ReviewedAction({ request, ...props }) {
  if (![request?.id, request?.revision].every((key) => typeof key === "string" && key.trim())) {
    return <p role="status">Review the current details first.</p>;
  }
  return (
    <Attempt key={JSON.stringify([request.id, request.revision])} request={request} {...props} />
  );
}

// Only supply missing presentation text. Keep the host state and evidence unchanged.
function recordMessage(row) {
  if (row.message !== undefined) return row.message;
  switch (row.state) {
    case "ready":
      return "Ready for your review.";
    case "pending":
      return "Awaiting confirmation.";
    case "confirmed":
      return "Confirmed.";
    default:
      return undefined;
  }
}

// The first lookup supplies the host revision. Bind every displayed field to the approval.
export function ReviewedRecord({
  id,
  fields,
  read,
  submit,
  label,
  refreshLabel,
  changedLabel,
  render,
}) {
  if (typeof id !== "string" || !id.trim() || !fields || !Object.keys(fields).length) {
    return <p role="status">Review the current details first.</p>;
  }
  function snapshot(row) {
    const reviewKey = fieldKey(fields, row?.values);
    if (!reviewKey || Object.values(row.values).some((value) => !value.trim())) return unknown;
    return { ...row, message: recordMessage(row), values: { ...row.values }, reviewKey };
  }
  async function commit(request) {
    return snapshot(await submit(request));
  }
  return (
    <Attempt
      key={id}
      request={{ id }}
      read={async () => snapshot(await read(id))}
      submit={typeof submit === "function" ? commit : undefined}
      label={label}
      changedLabel={changedLabel}
      refreshLabel={refreshLabel}
      fields={fields}
      render={render}
    />
  );
}

function actionLabel(fields, status, label, changedLabel) {
  if (!fields || !Object.hasOwn(status, priorReview)) return label;
  if (typeof changedLabel === "string" && changedLabel.trim()) return changedLabel.trim();
  return typeof label === "string" ? `Confirm & ${label}` : label;
}

// The drawing receives a disposable copy, never the object used to approve a write.
function currentRecord(status, busy) {
  if (
    busy ||
    status.stale ||
    !status.values ||
    !["ready", "pending", "confirmed"].includes(status.state)
  )
    return null;
  return { values: { ...status.values }, state: status.state };
}

function Attempt({
  render,
  fields,
  request,
  read,
  submit,
  label,
  changedLabel,
  labels,
  validate,
  fieldHelp,
  refreshLabel = "Check status",
  onStop,
  children,
  layout = (_, content) => content,
}) {
  const [status, show] = useState({ state: "checking" });
  const live = useRef(false);
  const canSubmit = typeof submit === "function";
  const permission = useRef(0);
  const refresh = useRef(null);
  const submitButton = useRef(null);
  const follow = useRef(null);
  const locked = useRef(false);
  const attempted = useRef(false);
  const unresolved = useRef(false);
  const spent = useRef(new Set());
  const initial = useRef({ request, read });

  useLayoutEffect(() => {
    live.current = true;
    let current = true;
    const start = initial.current;
    void Promise.resolve()
      .then(() => start.read(start.request))
      .then((next) => {
        if (current) show(matches(start.request, next) ? next : unknown);
      })
      .catch(() => {
        if (current) show(unknown);
      });
    return () => {
      current = false;
      live.current = false;
    };
  }, []);

  const [draft, save] = useState(null);
  const [preview, edit] = useState(null);
  const editing = !!preview;
  const [stopped, stop] = useState(false);
  const editButton = useRef(null);
  const proposal = describe(status, draft, labels, canSubmit, stopped, validate);
  const { base, ready, conflict, values, blocked } = proposal;
  const held = useReviewHold(status);
  // A changed snapshot is never submitted by the click that discovered it.
  // Once the hold expires the same button requires a fresh click and rechecks it.
  const eligible = ready && !held && !blocked && !editing;
  // Restoring permission or validity must not revive a click awaiting lookup.
  useLayoutEffect(() => {
    if (!eligible) permission.current += 1;
  }, [eligible]);
  const restore = useRef(false);
  useLayoutEffect(() => {
    if (!editing && restore.current) {
      restore.current = false;
      editButton.current?.focus();
    }
  }, [editing]);
  const [activity, setActivity] = useState("");
  const busy = !!activity || status.state === "checking";

  useLayoutEffect(() => {
    if (busy || held || !follow.current) return;
    const trigger = follow.current;
    follow.current = null;
    if (document.activeElement === document.body) {
      (trigger.isConnected ? trigger : refresh.current)?.focus({ preventScroll: true });
    }
  }, [busy, held]);

  async function lookup() {
    const next = await read(request);
    if (!matches(request, next) || (attempted.current && next.state === "ready")) return unknown;
    // A queue snapshot can predate a lost acknowledgement.
    return retryStatus(next, spent.current, unresolved.current);
  }

  // A manual lookup can discover a replacement before the user presses submit.
  async function refreshReview() {
    const next = await lookup();
    const prior = status[interruptedReview] ?? status;
    if (!fields || !canSubmit || prior.state !== "ready" || next.state !== "ready") return next;
    if (prior.revision !== next.revision || prior.reviewKey !== next.reviewKey) {
      return changedReview(prior, next, fields);
    }
    if (!Object.hasOwn(prior, priorReview)) return next;
    const previous = prior[priorReview];
    return { ...next, [priorReview]: previous, message: reviewMessage(next, previous, fields) };
  }

  async function confirm() {
    if (!eligible) return unknown;
    const grant = permission.current;
    const next = await lookup();
    if (grant !== permission.current) return next;
    if (!live.current || next.state !== status.state) return next;
    if (labels && fieldKey(labels, next.values) !== base) return next;
    if (!approveRetry(status, next, spent.current)) return changedReview(status, next, fields);
    if (labels && !draft) save({ base, values });
    attempted.current = true;
    setActivity("Submitting…");
    unresolved.current = true;
    return send();
  }

  async function send() {
    const approved = fields ? { id: request.id, revision: status.revision } : request;
    // Bind the reply to the approval before handing the request to the host.
    // A new revision is a separate status lookup, even if marked confirmed.
    const expected = { id: approved.id, revision: approved.revision };
    const result = labels ? await submit(approved, values) : await submit(approved);
    if (!matches(expected, result) || result.state === "ready") return unknown;
    if (fields && result.reviewKey !== status.reviewKey) return unknown;
    const outcome = retryStatus(result, spent.current, false);
    if (outcome.state === "retryable") unresolved.current = false;
    return outcome;
  }

  function resolveLookup(next) {
    const prior = status[interruptedReview] ?? status;
    if (
      fields &&
      canSubmit &&
      !attempted.current &&
      prior.state === "ready" &&
      next.state === "unknown"
    ) {
      return {
        state: "unknown",
        message: "Could not verify the latest details. Check status before approving.",
        values: prior.values,
        reviewed: true,
        [interruptedReview]: prior,
      };
    }
    return reconcileStatus(status, next, fields && attempted.current);
  }

  async function run(operation) {
    if (!live.current || locked.current) return;
    const active = document.activeElement;
    follow.current = active === submitButton.current || active === refresh.current ? active : null;
    locked.current = true;
    setActivity("Checking…");
    let next = unknown;
    try {
      next = await operation();
    } catch {
      // A lost acknowledgement is never permission to send again.
    } finally {
      if (live.current) {
        show(resolveLookup(next));
        setActivity("");
      }
      locked.current = false;
    }
  }

  function finish(next) {
    if (next) save({ base, values: next, previous: status.values });
    edit(null);
    restore.current = true;
  }
  function cancel() {
    stop(true);
    edit(null);
    save(null);
    onStop?.();
  }
  const controls =
    editing && ready ? (
      <section className="work-decision" aria-label="Edit">
        <EditValues
          values={values}
          labels={labels}
          validate={validate}
          fieldHelp={fieldHelp}
          onDraft={edit}
          save={finish}
          cancel={() => finish()}
          stop={cancel}
        />
      </section>
    ) : (
      <Stack gap={8}>
        {children}
        <RecordFields fields={fields} status={status} />
        <Details
          proposal={proposal}
          labels={labels}
          status={status}
          busy={busy}
          reset={() => save(null)}
        />
        <Outcome status={status} activity={activity} stopped={stopped} />
        <Inline gap={8} wrap>
          {ready && (
            <Button
              ref={submitButton}
              type="button"
              emphasis="filled"
              disabled={busy || held || !!blocked}
              onKeyDown={(event) => {
                if (event.repeat && event.key === "Enter") event.preventDefault();
              }}
              onClick={(event) => {
                // A multi-click can outlast the hold. Only a fresh gesture can approve a replacement.
                if (Object.hasOwn(status, priorReview) && event.detail > 1) return;
                return run(confirm);
              }}
            >
              {actionLabel(fields, status, label, changedLabel)}
            </Button>
          )}
          {labels && ready && !conflict && (
            <Button
              ref={editButton}
              type="button"
              emphasis="soft"
              disabled={busy}
              onClick={() => edit(values)}
            >
              Edit details
            </Button>
          )}
          <Button
            ref={refresh}
            type="button"
            emphasis="soft"
            disabled={busy}
            onClick={() => run(refreshReview)}
          >
            {refreshLabel}
          </Button>
          {(onStop || labels) && ready && (
            <Button
              type="button"
              emphasis="quiet"
              disabled={busy}
              onClick={labels ? cancel : onStop}
            >
              Stop
            </Button>
          )}
        </Inline>
      </Stack>
    );
  const visible = ready ? (preview ?? values) : (values ?? undefined);
  if (render) return render(currentRecord(status, busy), controls);
  return layout(values, controls, visible, { state: status.state, stale: !!status.stale });
}

function describe(status, draft, labels, canSubmit, stopped, validate) {
  const confirmed = status.state === "confirmed";
  const base = fieldKey(labels, status.values);
  const settled = confirmed || status.state === "pending";
  const local = labels && canSubmit && !settled && !stopped ? draft : null;
  const ready =
    !stopped &&
    canSubmit &&
    (!labels || !!base) &&
    (status.state === "ready" || status.state === "retryable");
  const conflict = ready && local && base !== local.base;
  const values = local?.values ?? (base ? status.values : null);
  const blocked = conflict
    ? "Details changed. Review the latest version."
    : base && ready
      ? validate?.(values)
      : null;
  return { base, local, values, ready, conflict, blocked };
}

function Outcome({ status, activity, stopped }) {
  const confirmed = status.state === "confirmed";
  const settled = confirmed || status.state === "pending";
  return (
    <div role="status" aria-atomic="true" className="work-outcome" data-phase={status.state}>
      {confirmed && (
        <svg aria-hidden="true" viewBox="0 0 36 36" width="36" height="36">
          <circle
            cx="18"
            cy="18"
            r="16"
            pathLength="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray=".01 .99"
          />
          <path d="m10 18 5 5 11-11" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
      )}
      <div>
        {status.stale && (confirmed ? "Last confirmed result: " : "Last known status: ")}
        {(!activity || confirmed || status.state === "pending") &&
          (stopped && !settled ? "Stopped. Nothing was sent." : status.message || "Checking…")}
        {confirmed && typeof status.receipt === "string" && status.receipt.trim() && (
          <div>
            Receipt <data>{status.receipt}</data>
          </div>
        )}
        {status.stale && <div>Current status unavailable.</div>}
        {activity && <div>{activity}</div>}
      </div>
    </div>
  );
}

function Details({ proposal, labels, status, busy, reset }) {
  const { values, conflict, local, blocked } = proposal;
  if (!values) return null;
  return (
    <section className="work-decision" aria-label="Review">
      <ReviewFields values={values} labels={labels} previous={conflict ? null : local?.previous} />
      {blocked && <div role="status">{blocked}</div>}
      {proposal.ready && local && !conflict && fieldKey(labels, values) !== local.base && (
        <Button type="button" emphasis="quiet" disabled={busy} onClick={reset}>
          Discard edits
        </Button>
      )}
      {conflict && proposal.ready && (
        <>
          <strong>Latest details</strong>
          <ReviewFields values={status.values} labels={labels} />
          <Button type="button" emphasis="soft" disabled={busy} onClick={reset}>
            Use latest details
          </Button>
        </>
      )}
    </section>
  );
}

function RecordFields({ fields, status }) {
  if (!fields) return null;
  if (!status.values) return <div hidden className="work-record" />;
  return (
    <section className="work-record" aria-label="Review" data-phase={status.state}>
      {status.reviewed && <span>Last reviewed</span>}
      <ReviewFields values={status.values} labels={fields} previous={status[priorReview]} />
    </section>
  );
}
