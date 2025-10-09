import { type LabelHTMLAttributes, forwardRef } from "react";

import { type VariantProps } from "tailwind-variants";

import { labelVariants } from "./variants";

interface LabelProps
  extends LabelHTMLAttributes<HTMLLabelElement>,
    VariantProps<typeof labelVariants> {}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ size, required, className, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={labelVariants({ size, required, className })}
        {...props}
      />
    );
  }
);

Label.displayName = "Label";
