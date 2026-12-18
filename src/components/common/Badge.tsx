import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

const VARIANTS = {
  default: "border-transparent bg-primary text-primary-foreground shadow",
  secondary: "border-transparent bg-secondary text-secondary-foreground",
  destructive:
    "border-transparent bg-destructive text-destructive-foreground shadow",
  success: "border-transparent bg-success text-success-foreground shadow",
  warning: "border-transparent bg-warning text-warning-foreground shadow",
  outline: "text-foreground",
};

interface BadgeProps {
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
}

// <Badge variant="success">Approved</Badge>
const Badge = ({ children, variant = "default" }: BadgeProps) => {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors",
        VARIANTS[variant],
      )}
    >
      {children}
    </span>
  );
};

export default Badge;
