export interface BinaryGateProps {
    id?: string;
    label: string;
    name?: string;
    value?: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    offLabel?: string;
    onLabel?: string;
    description?: string;
    onFocus?: React.FocusEventHandler<HTMLButtonElement>;
    onBlur?: React.FocusEventHandler<HTMLButtonElement>;
    className?: string;
}
export declare function BinaryGate({ id, label, name, value, checked, onCheckedChange, disabled, required, invalid, offLabel, onLabel, description, onFocus, onBlur, className, }: BinaryGateProps): import("react/jsx-runtime").JSX.Element;
