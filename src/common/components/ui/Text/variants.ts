import { tv } from "tailwind-variants";

export const textVariants = tv({
  base: "",
  variants: {
    size: {
      xs: "text-xs",
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
      xl: "text-xl",
      "2xl": "text-2xl",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
    },
    color: {
      default: "text-text-gray-deep",
      muted: "text-text-gray",
      primary: "text-text-primary",
      danger: "text-text-danger",
      white: "text-text-white",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
  },
  defaultVariants: {
    size: "md",
    weight: "normal",
    color: "default",
    align: "left",
  },
});
