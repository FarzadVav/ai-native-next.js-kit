import { cn } from "cn";
import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";

const spacerVariants = cva("shrink-0", {
  variants: {
    size: {
      sm: "",
      md: "",
      lg: "",
      element: "",
      section: "",
    },
    orientation: {
      x: "h-full",
      y: "w-full",
    },
    withBorder: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      orientation: "x",
      size: "sm",
      className: "w-space-sm",
    },
    {
      orientation: "x",
      size: "md",
      className: "w-space-md",
    },
    {
      orientation: "x",
      size: "lg",
      className: "w-space-lg",
    },
    {
      orientation: "x",
      size: "element",
      className: "w-element",
    },
    {
      orientation: "x",
      size: "section",
      className: "w-section",
    },
    {
      orientation: "y",
      size: "sm",
      className: "h-space-sm",
    },
    {
      orientation: "y",
      size: "md",
      className: "h-space-md",
    },
    {
      orientation: "y",
      size: "lg",
      className: "h-space-lg",
    },
    {
      orientation: "y",
      size: "element",
      className: "h-element",
    },
    {
      orientation: "y",
      size: "section",
      className: "h-section",
    },
    {
      withBorder: true,
      orientation: "x",
      className: "border-t border-current",
    },
    {
      withBorder: true,
      orientation: "y",
      className: "border-l border-current",
    },
  ],
  defaultVariants: {
    size: "lg",
    orientation: "y",
    withBorder: false,
  },
});

type SpacerProps = ComponentProps<"div"> & VariantProps<typeof spacerVariants>;

function Spacer({ size, orientation, withBorder, className, ...props }: SpacerProps) {
  return (
    <div
      aria-hidden="true"
      {...props}
      className={cn(
        spacerVariants({
          size,
          orientation,
          withBorder,
        }),
        className,
      )}
    />
  );
}

export default Spacer;
