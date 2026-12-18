import type { ChangeEvent, FormEvent } from "react";
import type { LoginData } from "../../types";
import Button from "../common/Button";
import FormField from "../common/FormField";

interface LoginFormProps {
  formData: LoginData;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: FormEvent) => void;
  loading: boolean;
}

const LoginForm = ({ formData, onChange, onSubmit, loading }: LoginFormProps) => {
  return (
    <form className="mt-5 space-y-4" onSubmit={onSubmit}>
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
        autoComplete="current-password"
        value={formData.password}
        onChange={onChange}
      />
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
};

export default LoginForm;
