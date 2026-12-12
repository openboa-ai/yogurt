const variants: Readonly<Record<string, Readonly<Record<string, string | null>>>> = {
  "input-otp": { otp: null },
  tabs: { "tab-pill": null, "smooth-tabs": null, "bottom-bar": null },
  "segmented-control": { "segmented-control": null },
  switch: { "toggle-switch": null },
  "sidebar-layout": { "sidebar-collapse": null },
  "action-menu": { "dynamic-menu": null },
  "text-field": { "spring-input": null },
  slider: { "range-slider": "Slider" },
};

export const componentPreviews = Object.fromEntries(
  Object.entries(variants).map(([component, previews]) => [component, Object.keys(previews)]),
);

export function previewExport(component: string, preview: string) {
  return variants[component]?.[preview];
}

const owners = new Map(
  Object.entries(componentPreviews).flatMap(([component, previews]) =>
    previews.map((preview) => [preview, component] as const),
  ),
);

export const componentAliases = new Map<string, { component: string; preview?: string }>([
  ["motion-spring-dropdown", { component: "select" }],
  ["motion-storage-meter", { component: "meter" }],
  ["motion-activity-island", { component: "activity-island" }],
  ["motion-copy-button", { component: "copy-button" }],
  ["motion-file-drop", { component: "file-drop" }],
  ["motion-hold-button", { component: "hold-button" }],
  ["motion-mention-picker", { component: "composer" }],
  ["motion-meter", { component: "meter" }],
  ["motion-metric-card", { component: "metric-card" }],
  ["motion-streaming-reply", { component: "streaming-reply" }],
  ["motion-task-list", { component: "task-list" }],
  ["motion-thinking-indicator", { component: "agent-avatar" }],
  ["thinking-indicator", { component: "agent-avatar" }],
  ["agent-glyph", { component: "agent-avatar" }],
  ["binary-gate", { component: "switch" }],
  ["coordinate-rail", { component: "segmented-control" }],
  ["disclosure-row", { component: "accordion" }],
  ["data-table", { component: "table" }],
  ["sheet", { component: "dialog" }],
  ["label", { component: "field" }],
  ["help-text", { component: "field" }],
  ["field-error", { component: "field" }],
  ["button-group", { component: "button" }],
  ["toggle-group", { component: "toggle" }],
  ["filter-bar", { component: "list" }],
  ["list-header", { component: "list" }],
  ["selection-list", { component: "list" }],
  ["grid-list", { component: "list" }],
  ["resource-row", { component: "list-row" }],
  ["thread-row", { component: "list-row" }],
  ["routine-row", { component: "list-row" }],
  ["mention-picker", { component: "composer" }],
  ["voice-control", { component: "composer" }],
  ["trace", { component: "execution-timeline" }],
  ["work-event", { component: "execution-timeline" }],
  ["result", { component: "empty-result" }],
]);

export const motionDestinations = new Map<string, string>([
  ["activity-island", "activity-island"],
  ["copy-button", "copy-button"],
  ["file-drop", "file-drop"],
  ["hold-button", "hold-button"],
  ["mention-picker", "composer"],
  ["meter", "meter"],
  ["metric-card", "metric-card"],
  ["streaming-reply", "streaming-reply"],
  ["task-list", "task-list"],
  ...owners,
]);

export const legacyMotionPreviews: Readonly<Record<string, string>> = {
  "focus-mode": "focus-options",
  "plan-switch": "plan-options",
};
