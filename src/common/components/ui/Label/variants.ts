import { tv } from "tailwind-variants";

export const labelVariants = tv({
  base: "block text-sm font-medium text-text-gray-deep",
  variants: {
    size: {
      sm: "text-xs",
      md: "text-sm",
      lg: "text-base",
    },
    required: {
      true: "after:ml-0.5 after:text-danger after:content-['*']",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

