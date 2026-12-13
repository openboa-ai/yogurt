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
export declare function describedBy(...values: (string | undefined | false)[]): string | undefined;
