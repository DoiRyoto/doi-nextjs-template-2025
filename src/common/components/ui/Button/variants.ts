import { tv } from "tailwind-variants";

export const buttonVariants = tv({
  base: "inline-flex cursor-pointer items-center justify-center rounded px-4 py-2 font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-text",
  variants: {
    variant: {
      primary:
        "bg-primary text-text-white hover:bg-primary-hover focus-visible:ring-primary",
      secondary:
        "border border-secondary bg-white text-text-gray-deep hover:bg-secondary-hover focus-visible:ring-secondary",
      tertiary:
        "bg-transparent text-text-gray-deep hover:bg-secondary-hover focus-visible:ring-secondary",
      danger:
        "bg-danger text-text-white hover:bg-danger-hover focus-visible:ring-danger",
      text: "bg-transparent text-text-gray-deep hover:bg-secondary-hover focus-visible:ring-secondary",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});
