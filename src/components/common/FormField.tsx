import type { ChangeEvent } from "react";
import Input from "./Input";
import Label from "./Label";

interface FormFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}

// A label with its input, used in every form:
// <FormField label="Email" name="email" type="email" value={formData.email} onChange={onChange} />
const FormField = ({ label, name, value, onChange, type = "text", placeholder, autoComplete, required = true }: FormFieldProps) => {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
      />
    </div>
  );
};

export default FormField;
