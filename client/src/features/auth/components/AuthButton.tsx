import Button from "components/ui/Button";
import React, { type JSX } from "react";

export interface AuthButtonProps {
  onClick: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  /** Whether what the button started is still going. It can't be clicked again until then. */
  isLoading?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * A styled button used in authentication flows, with a neumorphic look.
 *
 * @param props - Component props
 * @returns A styled button element
 */
export default function AuthButton({
  onClick,
  disabled = false,
  isLoading = false,
  className = "",
  children,
}: AuthButtonProps): JSX.Element {
  return (
    <Button
      className={`neumorphic-button mb-1r ${className}`}
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
    >
      {children}
    </Button>
  );
}
