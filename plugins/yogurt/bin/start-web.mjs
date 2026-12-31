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
  if (version !== "2.0.0") throw Error("Use the installed SDK's web guide for this version.");
  const parent = realpathSync(directory);
  const path = relative(project, parent);
  if (
    isAbsolute(path) ||
    path.split(sep).some((part) => part.startsWith(".") || part === "node_modules")
  ) {
    throw Error("Choose a source directory inside the project.");
  }

  const sources = [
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
  console.log(`Yogurt ${version} ready in ${relative(project, folder)}. Edit the app source. Both roots own the tab title and core.css. Preserve host and build files.
import * as UI from "./yogurt/Spread.jsx"
For one choice driving a result, App needs just the data and illustration. UI.Compare manages selection, accessible SDK buttons, thumbnails, live result and optional switches.
<UI.Compare title={title} label={context} group={group} defaultValue={initialId} options={items} draw={(item,small)=><Art item={item} small={small}/>}/>
Items have string id and label, optional result and detail, plus any data for drawing. Supply an SVG viewBox. Omit draw for text-only choices. For extra switches, pass settings={{key:"Switch label"}} and replace options with a function of the flags, e.g. options={({key})=>items.map(x=>({...x,result:format(x,key),key}))}. Each flag starts false and persists across choices. draw gets the computed item and a boolean for thumbnails. No other state, imports or styles needed. For external control pass value and onValueChange instead of defaultValue.
For other tools: <UI.Spread label={context} title={title} art={art} revision={id}>{controls}</UI.Spread>
For text choices use UI.SegmentedControl without preview. For a result use <UI.Readout label={quantity} value={amount} unit={unit} detail={consequence}/>. For actions use <UI.Button onClick={act}>{verb}</UI.Button>.
For usage against a limit replace art with meter={{label,used,capacity,unit}}. Add balance:true inside meter for a large live result ("12 min left", "0 min · Exact fit", "3 min over"). Pass used:null when invalid. No second output or CSS needed. The figure, Meter and balance update together.
Spread accepts label, title, intro, tools (e.g. a quiet reset Button), children (stacked controls). UI.TextField takes label, value (string), inputMode, error (string or undefined), onChange={e=>set(e.target.value)}. Keep the draft string while editing. Derive the valid number separately. UI.Slider supplies a number directly via onValueChange.
Use Spread for interactive tools, including custom art. Keep its theme and layout. CSS only inside art.
Illustrated documents (responsive, no additional layout CSS needed):
<UI.Folio label={category} title={title} intro={summary} note={closing}>
  {items.map(i=><UI.Plate key={i.id} title={i.name} meta={i.detail} art={draw(i)}><UI.Text>{i.description}</UI.Text></UI.Plate>)}
</UI.Folio>
Use a string title. Optional label, intro, note, meta and art. SVG art fills the column, supply a viewBox.
Other documents: <UI.Page pageTitle={title}><main><UI.Heading level={1}>{title}</UI.Heading>{content}</main></UI.Page>
UI exports from "./yogurt/Spread.jsx" (no need to inspect node_modules/@openboa/yogurt .d.ts files):
- Roots & layout: Page({pageTitle}), Spread({title,label,intro,tools,art,meter,caption,revision}), Compare, Folio, Plate, Stack({gap}), Inline({gap,wrap,align,justify}), Card({title,description,headerAction,variant:"raised"|"outlined"|"subtle"}).
- Typography & metrics: Heading({level:1..6,variant}), Text({variant:"body"|"label"|"help"|"cap"}), Readout({label,value,unit,detail,actions}), MetricCard({label,value,currency,delta,detail}), Meter({label,used,capacity,unit}), Badge({tone,variant:"soft"|"outline"}), Notice({title,tone,action}).
- Controls: Button({emphasis:"filled"|"soft"|"quiet",tone:"neutral"|"brand"|"danger",onClick,disabled}), TextField({label,value,inputMode,help,error,onChange}), Textarea({label,value,rows,help,error,onChange}), Slider({label,min,max,step,value,onValueChange}), SegmentedControl({label,options:[{id,label}],value,onValueChange}), Select({label,options:[{id,label}],value,onValueChange}), Tabs({label,items:[{id,label,panel}],value,onValueChange}), Switch({label,checked,onCheckedChange}), Checkbox({label,checked,onCheckedChange}), List, ListRow, Decision.
- CSS tokens (already loaded via core.css): --yg-canvas, --yg-surface, --yg-text, --yg-muted, --yg-border, --yg-brand-ink, --ink, --boa-space-4/8/12/16/24. Use class "work-table-scroll" around wide tables so 375px viewports never overflow.
- Self-inspection after build: run \`npm run build && node <skill-dir>/bin/inspect-ui.mjs .\` to audit desktop (1440x900) and mobile (375x812) DOM/SVG/interactions and inspect .yogurt-inspect/desktop.png and .yogurt-inspect/mobile.png with read_file before finishing (max 1 polish pass).
For flat versioned host records return this complete screen:
<UI.Review context={desk} title={title} id={id} fields={{name:"Name"}} states={{draft:"ready",sent:"confirmed"}} stateLabels={{draft:"Draft",sent:"Sent"}} draw={(values,state)=><Artwork item={values} phase={state}/>} read={id=>host.get(id)} label={verb} submit={(id,v)=>host.send(id,v)} />
Return raw rows with string id, revision (versionKey="version" for version), state, nonblank string fields and optional receipt. Map only eligible unsent states to ready. Other targets: pending, confirmed, unknown. For a viewer omit submit and label. Review already rechecks every click, compares old and new fields even on the same revision, pauses 500 ms and requires another click on the same button. Set changedLabel to customize its new action name. It recovers receipts after a lost reply or version advance. Keep one approval button and the shared code intact. Draw a visual proof from actual fields and phase. draw(values,state) receives a copy of the current fields and ready, pending or confirmed. Unavailable data uses a neutral fallback. No additional reads. Optional stateLabels uses original host states as keys. Optional intro, refreshLabel and appearance. For nested data import ReviewedRecord from "./yogurt/ReviewedAction.jsx" and map to {id,revision,values,state,receipt}.
For editable work: import { ReviewedAction } from "./yogurt/ReviewedAction.jsx" with request, read, refreshLabel. Omit submit for status only. Add label and submit for an authorized action. For editable records add labels and validate(values). Both read(request) and submit(request,values) return {id,revision,state,message,values}. States: ready (unsent), pending, confirmed (optional receipt string), unknown. Use retryable only after verified rejection with permission to retry. Supply a unique host rejectionReceipt per attempt. Optional fieldHelp(key, value) supplies live input help. Discard edits restores unsent fields. Optional layout(values, controls, draft, status) returns the screen, including controls. Fields may be absent during load.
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
