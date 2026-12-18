import type { ChangeEvent, FormEvent } from "react";
import Button from "../common/Button";
import FormField from "../common/FormField";

export interface RequestAccessData {
  fullName: string;
  email: string;
  password: string;
}

interface RequestAccessFormProps {
  formData: RequestAccessData;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: FormEvent) => void;
  loading: boolean;
}

const RequestAccessForm = ({
  formData,
  onChange,
  onSubmit,
  loading,
}: RequestAccessFormProps) => {
  return (
    <form className="mt-5 space-y-4" onSubmit={onSubmit}>
      <FormField
        label="Full name"
        name="fullName"
        value={formData.fullName}
        onChange={onChange}
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={formData.email}
        onChange={onChange}
      />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        value={formData.password}
        onChange={onChange}
      />
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Your team will review your access request.
      </p>
    </form>
  );
};

export default RequestAccessForm;
