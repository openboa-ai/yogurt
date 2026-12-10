import motionCatalog from "../../catalog/motion-components.json";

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
  ...motionCatalog.components.flatMap(({ id, examples }) => {
    const preview = examples.find((example) => owners.has(example));
    const component = preview && owners.get(preview);
    return component && preview ? [[id, { component, preview }] as const] : [];
  }),
  ["motion-spring-dropdown", { component: "select" }],
  ["motion-storage-meter", { component: "meter" }],
  ["motion-activity-island", { component: "activity-island" }],
  ["result", { component: "empty-result" }],
]);

export const motionDestinations = new Map(
  motionCatalog.components.flatMap(({ id, examples }) =>
    examples.map((example) => [example, id] as const),
  ),
);
for (const [example, id] of owners) motionDestinations.set(example, id);

export const legacyMotionPreviews: Readonly<Record<string, string>> = {
  "focus-mode": "focus-options",
  "plan-switch": "plan-options",
};
