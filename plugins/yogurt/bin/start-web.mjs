import { lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, sep } from "node:path";
import { embed } from "./inline-image.mjs";
import { resolveSdk } from "./resolve-sdk.mjs";

// Inspect known entry points without walking the project or reading app contents.
function inspect() {
  const { project, version } = resolveSdk(".", "web");
  const stat = (path) => lstatSync(join(project, path), { throwIfNoEntry: false });
  const entries = [];
  const existing = [];
  for (const folder of ["", "src/", "app/", "src/app/", "pages/", "src/pages/"]) {
    if (
      folder &&
      !folder
        .split("/")
        .filter(Boolean)
        .every((_, i, parts) => stat(parts.slice(0, i + 1).join("/"))?.isDirectory())
    )
      continue;
    const names = folder.endsWith("app/")
      ? ["page", "layout"]
      : folder.endsWith("pages/")
        ? ["index", "_app"]
        : ["App", "main", "index"];
    for (const name of names) {
      for (const ext of ["jsx", "tsx", "js", "ts"]) {
        const path = `${folder}${name}.${ext}`;
        if (stat(path)?.isFile()) entries.push(path);
      }
    }
    const target = `${folder}yogurt`;
    if (stat(target)) existing.push(target);
  }
  const notes = ["README.md", "AGENTS.md", "package.json"].filter((path) => stat(path)?.isFile());
  console.log(JSON.stringify({ sdk: version, entries, notes, occupied: existing }));
}

function start(directory) {
  const { project, version } = resolveSdk(".", "web");
  const supported = new Set(["2.0.0", "3.0.0"]);
  if (!supported.has(version)) throw Error("Use the installed SDK's web guide for this version.");
  const parent = realpathSync(directory);
  const path = relative(project, parent);
  if (
    isAbsolute(path) ||
    path.split(sep).some((part) => part.startsWith(".") || part === "node_modules")
  ) {
    throw Error("Choose a source directory inside the project.");
  }

  const sources = [
    "Archetypes.jsx",
    "Spread.jsx",
    "spread.css",
    "CapacityFigure.jsx",
    "Decision.jsx",
    "ReviewedAction.jsx",
  ];
  const files = sources.map((name) => [
    name,
    readFileSync(new URL(`../references/examples/${name}`, import.meta.url)),
  ]);
  const folder = join(parent, "yogurt");
  // Claim a fresh directory. Never mix a generated file with a product's edited copy.
  mkdirSync(folder);
  for (const [name, content] of files) {
    writeFileSync(join(folder, name), content, { flag: "wx" });
  }
  console.log(`Yogurt ${version} ready in ${relative(project, folder)}. Edit app source only. Roots own document title, core.css, and agent-kit.css. Preserve host and build files.
import * as UI from "./yogurt/Spread.jsx"
Choose ONE task-shaped spatial archetype (never a symmetric 4-card KPI grid or card-in-card nesting):
- Focused tool / calculator / limit: <UI.Spread label={ctx} title={title} art={svg} revision={id}>{controls}</UI.Spread> (or meter={{label,used,capacity,unit,balance:true}}).
- Multi-variable simulator / OHLC chart / coupled visual: <UI.InstrumentStage label={ctx} title={title} telemetry={strip} encoders={[{slot:1,label,value}]} stage={chartOrSvg} controls={rail} revision={id}/> (bind 2-4 variables 1:1 to --yg-chart-1..4).
- Collection ledger + adaptive inspector: <UI.Workbench label={ctx} title={title} toolbar={filters} ledger={tableOrList} inspectorTitle={selected} inspector={factsAndEdit} secondaryLabel="Details" secondary={extra}/>.
- Visual comparison: <UI.Compare title={title} label={ctx} group={group} defaultValue={id} options={items} draw={(item,small)=><Art item={item} small={small}/>}/> (optional settings={{key:"Label"}}).
- Versioned approval / receipt: <UI.Review context={desk} title={title} id={id} fields={{name:"Name"}} states={{draft:"ready",sent:"confirmed"}} stateLabels={{draft:"Draft",sent:"Sent"}} draw={(v,s)=><Art item={v} phase={s}/>} read={id=>host.get(id)} label={verb} submit={(id,v)=>host.send(id,v)}/> (omit submit/label for read-only; for nested records import ReviewedRecord or ReviewedAction from "./yogurt/ReviewedAction.jsx").
- Autonomous parallel monitor (zero chat UI): <UI.AutonomousMonitor label={ctx} title={title} periphery={<UI.FleetStrip .../>} focal={exceptionOrEdit} log={<UI.ExecutionTimeline .../>}/>.
- Illustrated document / free-form: <UI.Folio ...><UI.Plate .../></UI.Folio> or <UI.Page pageTitle={title}>...</UI.Page>.
Unlocked UI.* exports from "./yogurt/Spread.jsx" (exact prop signatures — do NOT browse node_modules/@openboa/yogurt or references/*.md):
- Archetypes & layout: Page({pageTitle}), Spread({title,label,intro,tools,art,meter,caption,revision}), InstrumentStage({title,label,intro,tools,telemetry,encoders,stage,controls,caption,revision}), Workbench({title,label,intro,tools,toolbar,ledger,inspectorTitle,inspector,secondaryLabel,secondary}), AutonomousMonitor({title,label,intro,tools,periphery,focal,log}), EncoderLegend({items:[{slot:1..4,tone?:"brand"|"danger"|"ok"|"neutral",label,value}]}), Compare, Folio, Plate, Review, Stack({gap}), Inline({gap,wrap,align,justify}), Grid({columns,gap}), Card({title,description,headerAction,variant:"raised"|"outlined"|"subtle"}), Divider, Accordion, Disclosure({label,initiallyOpen,children}).
- Typography, data & charts: Heading({level:1..6,variant}), Text({variant:"body"|"label"|"help"|"cap"}), Readout({label,value,unit,detail,actions}), MetricCard({label,value,currency,delta,detail}), Meter({label,used,capacity,unit}), Table / DataTable({caption,columns:[{id,label,numeric?,sortValue?}],rows:[{id,cells:{[colId]:value}}],emptyLabel?} — rows MUST wrap values in cells:{...}), RecordFacts({title?,facts:[{id,label,value,unit?}],source,asOf}), Chart({title,series,points:[{id,label,value}],seriesList?:[{id,label,points}],candles?,priceMarkers?,unit,source,asOf,presentation?:"line"|"sparkline"|"ohlc"}), Status({tone,pulse,children}), Progress({label,value,max,valueLabel}), Badge({tone,variant:"soft"|"outline"}), Notice({title,tone,action}), EmptyResult.
- Controls: Button({emphasis:"filled"|"soft"|"quiet",tone:"neutral"|"brand"|"danger",onClick,disabled}), TextField({label,value,inputMode,help,error,onChange}), SearchField, Textarea({label,value,rows,help,error,onChange}), Slider({label,min,max,step,unit?,value,onValueChange}), SegmentedControl({label,options:[{id,label}],value,onValueChange}), Select({label,options:[{id,label}],value,onValueChange}), Tabs({label,items:[{id,label,panel}],value,onValueChange}), Switch({label,checked,onCheckedChange}), Checkbox({label,checked,onCheckedChange}), List, ListRow, Variants, Decision.
- Brand & autonomous client: OpenBoaMark({face,size}), ProjectMark({project:"yogurt"|"sourdough"|"meatball"|"coffee",face,size}), AgentAvatar, LivingCultureAvatar, FleetStrip, AgentMesh, ExecutionTimeline({label,steps,streamState}), WorkEvent, ToolStep, ApprovalFolio, DiffViewer({diff}), Receipt({record,onLookup,pending}), HonestRealityTray, ProvenanceBadge.
- 3-Layer Optical Color Order tokens (zero #ffffff/#000000, zero colored HTML borders): --yg-canvas, --yg-surface-list, --yg-raised, --yg-text, --yg-muted, --yg-border, --yg-border-subtle, --yg-brand (#E27D31 — max 1 commit CTA/zone), --yg-brand-ink, --yg-chart-1 (cobalt/primary), --yg-chart-2 (amber/secondary), --yg-chart-3 (emerald/positive — never alerts), --yg-chart-4 (slate/neutral), --yg-delta-up, --yg-delta-down (alerts/critical), --boa-space-4/8/12/16/24. Table/DataTable already scroll cleanly on mobile; wrap custom <table> in class="work-table-scroll".
- Self-inspection after build: run \`npm run build && node <skill-dir>/bin/inspect-ui.mjs .\` to audit desktop (1440x900), mobile (375x812), philosophy/brand taste invariants, SVG contrast, interactions, and tools.json mount safety, then inspect .yogurt-inspect/desktop.png and .yogurt-inspect/mobile.png with read_file (max 1 polish pass).
Unsupported local image? Run this starter with --inline-image <file> and import the resulting .js file.`);
}

try {
  const [, , arg, path] = process.argv;
  if (arg === "--inspect" && process.argv.length === 3) inspect();
  else if (arg === "--inline-image" && path && process.argv.length === 4) embed(path);
  else if (arg && !arg.startsWith("--") && process.argv.length === 3) start(arg);
  else
    throw Error(
      "Usage: node start-web.mjs --inspect | <source-directory> | --inline-image <local-image>",
    );
} catch (error) {
  console.error(
    error.code === "EEXIST" ? "Source already exists. Inspect and reuse it." : error.message,
  );
  process.exitCode = 1;
}
