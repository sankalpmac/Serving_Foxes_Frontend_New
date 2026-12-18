import type { LabelHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

// <Label htmlFor="email">Email</Label>
const Label = ({ className, ...props }: LabelHTMLAttributes<HTMLLabelElement>) => {
  return <label className={cn("text-sm font-medium leading-none", className)} {...props} />;
};

export default Label;
