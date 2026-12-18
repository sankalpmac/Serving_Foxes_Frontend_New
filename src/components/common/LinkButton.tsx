import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { buttonClass } from "../../utils/buttonClass";
import type { ButtonSize, ButtonVariant } from "../../utils/buttonClass";

interface LinkButtonProps {
  to: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

// A link to another page that looks like a button:
// <LinkButton to="/marketing" size="sm">Open prospects</LinkButton>
const LinkButton = ({
  to,
  children,
  variant = "default",
  size = "default",
}: LinkButtonProps) => {
  return (
    <Link to={to} className={buttonClass(variant, size)}>
      {children}
    </Link>
  );
};

export default LinkButton;
