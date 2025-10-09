import { type HTMLAttributes, forwardRef, type ElementType } from "react";

import { Slot } from "@radix-ui/react-slot";
import { type VariantProps } from "tailwind-variants";

import { textVariants } from "./variants";

interface TextProps
  extends Omit<HTMLAttributes<HTMLElement>, "color">,
    VariantProps<typeof textVariants> {
  as?: ElementType;
  asChild?: boolean;
}

export const Text = forwardRef<HTMLElement, TextProps>(
  (
    {
      size,
      weight,
      color,
      align,
      className,
      as: Component = "p",
      asChild = false,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : Component;

    return (
      <Comp
        ref={ref}
        className={textVariants({ size, weight, color, align, className })}
        {...props}
      />
    );
  }
);

Text.displayName = "Text";
