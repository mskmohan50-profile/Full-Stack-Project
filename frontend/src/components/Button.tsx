import { forwardRef, ButtonHTMLAttributes } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ isLoading, children, ...props }, ref) => {
    return (
      <button ref={ref} disabled={isLoading} {...props}>
        {isLoading ? "Loading..." : children}
      </button>
    );
  }
);