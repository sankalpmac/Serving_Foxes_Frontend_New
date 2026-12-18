import type { ChangeEvent } from "react";
import { cn } from "../../utils/cn";

interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  label: string; // read out by screen readers
  disabled?: boolean;
  className?: string;
}

// A dropdown with the old app's look (a normal HTML <select>, so it is simple and works on phones).
// <Select value={role} options={[{ value: "member", label: "Team member" }]} onChange={setRole} label="Role" />
const Select = ({ value, options, onChange, label, disabled = false, className }: SelectProps) => {
  return (
    <select
      value={value}
      aria-label={label}
      disabled={disabled}
      onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange(e.target.value)}
      className={cn(
        "flex h-9 w-full cursor-pointer items-center rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};

export default Select;
