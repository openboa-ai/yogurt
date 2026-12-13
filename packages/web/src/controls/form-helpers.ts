export type FieldLayout = "vertical" | "horizontal" | "responsive";

export interface FieldInfo {
  id?: string;
  label: string;
  help?: string;
  error?: string;
  layout?: FieldLayout;
  hiddenLabel?: boolean;
}

export interface FieldAttributes {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

export function describedBy(...values: (string | undefined | false)[]) {
  const ids = values.flatMap((value) =>
    typeof value === "string" ? value.trim().split(/\s+/).filter(Boolean) : [],
  );
  return [...new Set(ids)].join(" ") || undefined;
}
