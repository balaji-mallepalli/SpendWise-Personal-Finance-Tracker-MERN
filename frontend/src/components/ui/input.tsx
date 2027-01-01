import * as React from "react";
import { cn } from "@/lib/utils";

// The base look of every field lives in index.css, so plain inputs and selects match
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(className)} {...props} />,
);
Input.displayName = "Input";

export { Input };
