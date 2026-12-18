import type { ChangeEvent } from "react";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string; // read out by screen readers
}

// <Checkbox checked={isTicked} onChange={setIsTicked} label="Select lead" />
const Checkbox = ({ checked, onChange, label }: CheckboxProps) => {
  return (
    <input
      type="checkbox"
      checked={checked}
      aria-label={label}
      onChange={(e: ChangeEvent<HTMLInputElement>) =>
        onChange(e.target.checked)
      }
      className="size-4 cursor-pointer accent-primary"
    />
  );
};

export default Checkbox;
