// Editable web composition for Yogurt 3.0 (2.0 & 3.0 compatible). Keep interactive content mounted.
import { CausalShutter } from "@openboa/yogurt/causal-shutter";
import { Heading } from "@openboa/yogurt/heading";
import { Inline } from "@openboa/yogurt/inline";
import { Meter } from "@openboa/yogurt/meter";
import { MetricValue } from "@openboa/yogurt/metric-card";
import { Stack } from "@openboa/yogurt/stack";
import { Text } from "@openboa/yogurt/text";
import { Yogurt } from "@openboa/yogurt/yogurt";
import "@openboa/yogurt/core.css";
import "@openboa/yogurt/agent-kit.css";
import { useEffect, useState } from "react";
import { CapacityFigure } from "./CapacityFigure.jsx";
import { ReviewedRecord } from "./ReviewedAction.jsx";
import "./spread.css";

import { Button } from "@openboa/yogurt/button";

export { Accordion, Disclosure, DisclosureRow } from "@openboa/yogurt/accordion";
export { AgentAvatar, LivingCultureAvatar } from "@openboa/yogurt/agent-avatar";
export { AgentMesh } from "@openboa/yogurt/agent-mesh";
export { ApprovalFolio } from "@openboa/yogurt/approval-folio";
export { Badge } from "@openboa/yogurt/badge";
export { Card } from "@openboa/yogurt/card";
export { Chart } from "@openboa/yogurt/chart";
export { Checkbox } from "@openboa/yogurt/checkbox";
export { DiffViewer } from "@openboa/yogurt/diff-viewer";
export { Divider } from "@openboa/yogurt/divider";
export { EmptyResult } from "@openboa/yogurt/empty-result";
export { ExecutionTimeline, ToolStep, WorkEvent } from "@openboa/yogurt/execution-timeline";
export { FleetStrip } from "@openboa/yogurt/fleet-strip";
export { Grid } from "@openboa/yogurt/grid";
export { HonestRealityTray } from "@openboa/yogurt/honest-reality-tray";
export { List } from "@openboa/yogurt/list";
export { ListRow } from "@openboa/yogurt/list-row";
export { MetricCard } from "@openboa/yogurt/metric-card";
export { Notice } from "@openboa/yogurt/notice";
export { Progress } from "@openboa/yogurt/progress";
export { OpenBoaMark, ProjectMark } from "@openboa/yogurt/project-mark";
export { ProvenanceBadge } from "@openboa/yogurt/provenance-badge";
export { Receipt } from "@openboa/yogurt/receipt";
export { RecordFacts } from "@openboa/yogurt/record-facts";
export { SearchField } from "@openboa/yogurt/search-field";
export { SegmentedControl } from "@openboa/yogurt/segmented-control";
export { Select } from "@openboa/yogurt/select";
export { Slider } from "@openboa/yogurt/slider";
export { Status } from "@openboa/yogurt/status";
export { DataTable, Table } from "@openboa/yogurt/table";
export { Tabs } from "@openboa/yogurt/tabs";
export { Textarea } from "@openboa/yogurt/textarea";

import { Switch } from "@openboa/yogurt/switch";

export { TextField } from "@openboa/yogurt/text-field";
export {
  AutonomousMonitor,
  EncoderLegend,
  InstrumentStage,
  Workbench,
} from "./Archetypes.jsx";
export { Decision } from "./Decision.jsx";
export { Button, Heading, Inline, Meter, Stack, Switch, Text, Yogurt };

// Each thumbnail depicts a choice. The parent owns the current value and the large preview.
export function Variants({ label, options, value, onValueChange, preview, disabled }) {
  return (
    <fieldset aria-label={label} className="work-options">
      <div className="work-variants">
        {options.map((item) => (
          <Button
            key={item.id}
            type="button"
            disabled={disabled || item.disabled}
            emphasis="quiet"
            aria-pressed={item.id === value}
            onClick={() => {
              if (value !== item.id) onValueChange(item.id);
            }}
          >
            <span className="work-variant">
              {preview && <span aria-hidden="true">{preview(item)}</span>}
              <span>{item.label}</span>
            </span>
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

// One changing result next to the controls responsible for it.
export function Readout({ label, value, unit, detail, actions, ...format }) {
  const known = typeof value === "string" ? value.trim().length > 0 : Number.isFinite(value);
  return (
    <div className="work-result">
      <Text variant="label">{label}</Text>
      <output aria-label={label} aria-atomic="true">
        {known ? (
          <>
            <MetricValue {...format} value={value} className="work-value" />
            {unit && <span className="work-unit">{unit}</span>}
          </>
        ) : (
          <Text variant="help">Unavailable</Text>
        )}
      </output>
      {detail != null && <div className="work-detail">{detail}</div>}
      {actions && (
        <Inline align="center" wrap gap={8}>
          {actions}
        </Inline>
      )}
    </div>
  );
}

export function Page({ pageTitle, ...root }) {
  useEffect(() => {
    if (!pageTitle) return;
    const previous = document.title;
    document.title = pageTitle;
    return () => {
      if (document.title === pageTitle) document.title = previous;
    };
  }, [pageTitle]);

  return <Yogurt {...root} />;
}

export function Spread({
  title,
  pageTitle = typeof title === "string" ? title : undefined,
  label,
  tools,
  intro,
  art,
  meter,
  caption,
  revision,
  children,
  ...root
}) {
  return (
    <Page pageTitle={pageTitle} {...root}>
      <main className="work-spread">
        {(label || tools) && (
          <header className="work-mast">
            <Inline align="center" justify="between" wrap gap={8}>
              {label && <Text variant="cap">{label}</Text>}
              {tools}
            </Inline>
          </header>
        )}
        <div className="work-body">
          {(title || intro) && (
            <div className="work-heading">
              {title && (
                <Heading level={1} variant="display" className="work-title">
                  {title}
                </Heading>
              )}
              {intro && <div className="work-intro">{intro}</div>}
            </div>
          )}
          {art == null && meter && <CapacityFigure {...meter} />}
          {(art != null || (caption != null && !meter)) && (
            <figure className="work-figure">
              {art != null && (
                <CausalShutter mode="dither" triggerKey={revision}>
                  <div className="work-ink">{art}</div>
                </CausalShutter>
              )}
              {caption && <figcaption>{caption}</figcaption>}
            </figure>
          )}
          <Stack className="work-subject" gap={16}>
            {art != null && meter && <Meter {...meter} />}
            {children}
          </Stack>
        </div>
      </main>
    </Page>
  );
}

// An illustrated sequence in reading order. Each entry owns its figure and caption.
export function Folio({ title, label, intro, children, note, ...root }) {
  return (
    <Page pageTitle={title} {...root}>
      <main className="work-spread">
        {label && (
          <div className="work-mast">
            <Text variant="cap">{label}</Text>
          </div>
        )}
        <header className="folio-lead">
          <Heading level={1} variant="display" className="work-title">
            {title}
          </Heading>
          {intro && <div className="work-intro">{intro}</div>}
        </header>
        <div className="folio-plates">{children}</div>
        {note && <footer className="folio-note">{note}</footer>}
      </main>
    </Page>
  );
}

export function Plate({ title, meta, art, children }) {
  return (
    <section className="folio-plate">
      {meta && <Text variant="cap">{meta}</Text>}
      {art && <div className="folio-art">{art}</div>}
      <Heading level={2}>{title}</Heading>
      {children}
    </section>
  );
}

// Local selections and switches share one source for the art and the live result.
export function Compare({
  options,
  value,
  defaultValue,
  onValueChange,
  settings = {},
  children,
  ...props
}) {
  const [selected, select] = useState(defaultValue);
  const [checks, setChecks] = useState({});
  const flags = Object.fromEntries(Object.keys(settings).map((key) => [key, checks[key] === true]));
  const items = typeof options === "function" ? options(flags) : options;
  function choose(id) {
    if (value === undefined) select(id);
    onValueChange?.(id);
  }
  return (
    <ChoiceView
      {...props}
      options={items}
      value={value === undefined ? selected : value}
      onValueChange={choose}
    >
      {Object.entries(settings).map(([key, label]) => (
        <Switch
          key={key}
          label={label}
          checked={flags[key]}
          onCheckedChange={(next) => setChecks((current) => ({ ...current, [key]: next }))}
        />
      ))}
      {children}
    </ChoiceView>
  );
}

// One controlled choice drives the full view, the result and the thumbnails.
function ChoiceView({
  title,
  label,
  intro,
  group,
  options,
  value,
  onValueChange,
  draw,
  children,
  ...root
}) {
  const item = options.find((option) => option.id === value);
  const illustrated = typeof draw === "function";
  const active = item && !item.disabled ? item : null;
  const result = active?.result ?? active?.label;

  const answer = (
    <div className="work-answer" aria-live="polite" aria-atomic="true">
      {active?.result != null && <Text variant="cap">{active.label}</Text>}
      <strong>{result ?? "Choose an option"}</strong>
      {active?.detail != null && <div>{active.detail}</div>}
    </div>
  );
  return (
    <Spread
      {...root}
      title={title}
      label={label}
      intro={intro}
      revision={active?.id}
      art={illustrated && active ? draw(active, false) : undefined}
      caption={illustrated ? undefined : answer}
    >
      <Variants
        label={group}
        options={options}
        value={active?.id}
        onValueChange={onValueChange}
        preview={illustrated ? (option) => draw(option, true) : undefined}
      />
      {illustrated && answer}
      {children}
    </Spread>
  );
}

// Accept only explicit, own state names. Arrays and display text never grant permission.
function describeRecord(row, fields, states, versionKey, stateLabels) {
  if (
    !row ||
    typeof row !== "object" ||
    Array.isArray(row) ||
    !Object.hasOwn(row, "state") ||
    typeof row.state !== "string" ||
    !row.state.trim() ||
    !states ||
    !Object.hasOwn(states, row.state) ||
    ![versionKey, "id", ...Object.keys(fields)].every((key) => Object.hasOwn(row, key))
  ) {
    return null;
  }
  const state = states[row.state];
  if (!["ready", "confirmed", "pending", "unknown"].includes(state)) return null;
  const text = stateLabels && Object.hasOwn(stateLabels, row.state) ? stateLabels[row.state] : null;
  return {
    message: typeof text === "string" && text.trim() ? text : undefined,
    id: row.id,
    revision: row[versionKey],
    state,
    receipt: row.receipt,
    values: Object.fromEntries(Object.keys(fields).map((key) => [key, row[key]])),
  };
}

// Preflight and compare again on every click. changedLabel customizes the same approval button.
export function Review({
  title,
  context,
  intro,
  appearance,
  art,
  fields,
  states,
  draw,
  stateLabels,
  versionKey = "revision",
  read,
  submit,
  id,
  label,
  refreshLabel,
  changedLabel,
}) {
  const describe = (row) => describeRecord(row, fields, states, versionKey, stateLabels);
  const writable = typeof submit === "function" && typeof label === "string" && label.trim();
  function render(current, controls) {
    const graphic =
      current && typeof draw === "function" ? draw(current.values, current.state) : art;
    return (
      <Spread
        title={title}
        label={context}
        intro={intro}
        appearance={appearance}
        art={graphic ?? <Imprint id={id} />}
      >
        <div className="work-edition">{controls}</div>
      </Spread>
    );
  }
  return (
    <ReviewedRecord
      id={id}
      label={label}
      refreshLabel={refreshLabel}
      changedLabel={changedLabel}
      fields={fields}
      read={async (key) => describe(await read(key))}
      submit={
        writable
          ? async (request) => describe(await submit(request.id, request.revision))
          : undefined
      }
      render={render}
    />
  );
}
// An optical imprint identifies the subject. It never represents proof of approval.
function Imprint({ id }) {
  const code = Array.from(String(id)).reduce((sum, c) => sum + c.codePointAt(0), 0);
  const height = 52 + (code % 45);
  return (
    <svg className="work-imprint" viewBox="0 0 600 400" aria-hidden="true">
      <g transform="translate(300 200)" fill="none" stroke="currentColor">
        {Array.from({ length: 72 }, (_, i) => 5 * i).map((angle) => (
          <ellipse
            key={angle}
            cx={42 + 12 * Math.cos((angle * Math.PI) / 60)}
            cy="0"
            rx="127"
            ry={height}
            strokeWidth={angle % 30 === 0 ? 2.2 : 1.15}
            transform={`rotate(${angle + code})`}
          />
        ))}
        <circle r="189" pathLength="120" strokeDasharray=".18 .82" strokeWidth="4" />
      </g>
    </svg>
  );
}
