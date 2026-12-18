import type { ButtonHTMLAttributes } from "react";
import { buttonClass } from "../../utils/buttonClass";
import type { ButtonSize, ButtonVariant } from "../../utils/buttonClass";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

// <Button>Save</Button>
// <Button variant="outline" size="sm" onClick={...}>Cancel</Button>
const Button = ({
  variant = "default",
  size = "default",
  className,
  type = "button",
  ...props
}: ButtonProps) => {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      {...props}
    />
  );
};

export default Button;
