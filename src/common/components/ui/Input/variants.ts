import { tv } from "tailwind-variants";

export const inputVariants = tv({
  base: "block w-full rounded border px-3 py-2 text-sm transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-text",
  variants: {
    variant: {
      default:
        "border-secondary bg-white text-text-gray-deep focus-visible:ring-primary",
      error:
        "border-danger bg-white text-text-gray-deep focus-visible:ring-danger",
    },
    size: {
      sm: "px-2 py-1 text-xs",
      md: "px-3 py-2 text-sm",
      lg: "px-4 py-3 text-base",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});
