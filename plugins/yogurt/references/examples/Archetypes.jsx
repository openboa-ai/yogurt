// Task-shaped spatial archetypes for Yogurt 3.0. Each screen chooses one cognitive skeleton.
import { Disclosure } from "@openboa/yogurt/accordion";
import { CausalShutter } from "@openboa/yogurt/causal-shutter";
import { Divider } from "@openboa/yogurt/divider";
import { Heading } from "@openboa/yogurt/heading";
import { Inline } from "@openboa/yogurt/inline";
import { Stack } from "@openboa/yogurt/stack";
import { Text } from "@openboa/yogurt/text";
import { Yogurt } from "@openboa/yogurt/yogurt";
import { useEffect } from "react";

function useDocumentTitle(pageTitle) {
  useEffect(() => {
    if (!pageTitle) return;
    const previous = document.title;
    document.title = pageTitle;
    return () => {
      if (document.title === pageTitle) document.title = previous;
    };
  }, [pageTitle]);
}

function ArchetypeHeader({ label, tools, title, intro }) {
  return (
    <>
      {(label || tools) && (
        <header className="work-mast">
          <Inline align="center" justify="between" wrap gap={8}>
            {label && <Text variant="cap">{label}</Text>}
            {tools}
          </Inline>
        </header>
      )}
      {(title || intro) && (
        <div className="work-heading work-archetype-heading">
          {title && (
            <Heading level={1} variant="display" className="work-title">
              {title}
            </Heading>
          )}
          {intro && <div className="work-intro">{intro}</div>}
        </div>
      )}
    </>
  );
}

// Color-bound HTML legend binding --yg-chart-1..4 (or semantic tone) 1:1 between visual marks and controls.
export function EncoderLegend({ items = [] }) {
  if (!items.length) return null;
  return (
    <ul className="work-encoders" aria-label="Series encoders">
      {items.map((item, index) => {
        const slot = Math.min(4, Math.max(1, Number(item.slot) || index + 1));
        return (
          <li
            key={item.id ?? item.label}
            className="work-encoder"
            data-slot={slot}
            data-tone={item.tone || undefined}
          >
            <span className="work-encoder-dot" aria-hidden="true" />
            <span className="work-encoder-label">{item.label}</span>
            {item.value != null && <span className="work-encoder-value">{item.value}</span>}
          </li>
        );
      })}
    </ul>
  );
}

// Archetype 2: Multi-variable calibrated vector/chart instrument + color-bound control rail.
export function InstrumentStage({
  title,
  pageTitle = typeof title === "string" ? title : undefined,
  label,
  intro,
  tools,
  stage,
  encoders,
  telemetry,
  controls,
  caption,
  revision,
  children,
  ...root
}) {
  useDocumentTitle(pageTitle);
  return (
    <Yogurt {...root}>
      <main className="work-spread work-stage-shell">
        <ArchetypeHeader label={label} tools={tools} title={title} intro={intro} />
        {telemetry && <section className="work-telemetry">{telemetry}</section>}
        <div className="work-stage-grid">
          <figure className="work-stage-canvas">
            {encoders?.length ? <EncoderLegend items={encoders} /> : null}
            {stage != null && (
              <CausalShutter mode="dither" triggerKey={revision}>
                <div className="work-stage-frame">{stage}</div>
              </CausalShutter>
            )}
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
          <aside className="work-stage-rail">
            <Stack gap={12}>{controls ?? children}</Stack>
          </aside>
        </div>
        {controls && children ? (
          <section className="work-stage-below">
            <Divider />
            {children}
          </section>
        ) : null}
      </main>
    </Yogurt>
  );
}

// Archetype 3: 2D aligned ledger + single adaptive inspector + optional collapsed Tier-3 flap.
export function Workbench({
  title,
  pageTitle = typeof title === "string" ? title : undefined,
  label,
  intro,
  tools,
  toolbar,
  ledger,
  inspector,
  inspectorTitle,
  secondary,
  secondaryLabel = "Details & diagnostics",
  children,
  ...root
}) {
  useDocumentTitle(pageTitle);
  return (
    <Yogurt {...root}>
      <main className="work-spread work-workbench-shell">
        <ArchetypeHeader label={label} tools={tools} title={title} intro={intro} />
        {toolbar && <section className="work-toolbar">{toolbar}</section>}
        <div className="work-workbench-grid">
          <section className="work-workbench-ledger">{ledger ?? children}</section>
          {inspector && (
            <aside className="work-workbench-inspector">
              <Stack gap={12}>
                {inspectorTitle && <Heading level={2}>{inspectorTitle}</Heading>}
                {inspector}
                {secondary && (
                  <div className="work-disclosure">
                    <Disclosure label={secondaryLabel}>{secondary}</Disclosure>
                  </div>
                )}
              </Stack>
            </aside>
          )}
        </div>
        {!inspector && secondary ? (
          <div className="work-disclosure">
            <Disclosure label={secondaryLabel}>{secondary}</Disclosure>
          </div>
        ) : null}
      </main>
    </Yogurt>
  );
}

// Archetype 5: Ambient periphery + focal human exception + attributed event log (zero chat UI).
export function AutonomousMonitor({
  title,
  pageTitle = typeof title === "string" ? title : undefined,
  label,
  intro,
  tools,
  periphery,
  focal,
  log,
  children,
  ...root
}) {
  useDocumentTitle(pageTitle);
  return (
    <Yogurt {...root}>
      <main className="work-spread work-monitor-shell">
        <ArchetypeHeader label={label} tools={tools} title={title} intro={intro} />
        {periphery && <section className="work-monitor-periphery">{periphery}</section>}
        <section className="work-monitor-focal">{focal ?? children}</section>
        {log && (
          <section className="work-monitor-log">
            <Divider />
            {log}
          </section>
        )}
      </main>
    </Yogurt>
  );
}
