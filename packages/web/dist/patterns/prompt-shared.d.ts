import { type ReactNode, type Ref, type TextareaHTMLAttributes } from "react";
type EditorProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value"> & {
    value: string;
    inputRef?: Ref<HTMLTextAreaElement>;
    after?: ReactNode;
};
/** The measurement node is presentation-only; the host continues to own input. */
export declare function PromptEditor({ value, rows, inputRef, after, ...props }: EditorProps): import("react/jsx-runtime").JSX.Element;
type ActionProps = {
    busy: boolean;
    onStop?: () => void;
    renderComposer: (button: Ref<HTMLButtonElement>, stopping: boolean) => ReactNode;
};
/** Separate button identities prevent a Stop click from submitting the form. */
export declare function PromptAction({ busy, onStop, renderComposer }: ActionProps): ReactNode;
export {};
