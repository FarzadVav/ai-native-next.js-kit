import { cn } from "cn";
import type { ComponentProps, CSSProperties } from "react";
import { cva, type VariantProps } from "class-variance-authority";

const flexVariants = cva("flex", {
  variants: {
    direction: {
      row: "flex-row",
      col: "flex-col",
    },
    wrap: {
      "no-wrap": "flex-nowrap",
      wrap: "flex-wrap",
    },
    gap: {
      sm: "gap-space-sm",
      md: "gap-space-md",
      lg: "gap-space-lg",
      none: "gap-0",
    },
  },
  defaultVariants: {
    direction: "row",
    wrap: "no-wrap",
    gap: "md",
  },
});

type FlexProps = Omit<ComponentProps<"div">, "wrap"> &
  VariantProps<typeof flexVariants> & {
    alignItems?: CSSProperties["alignItems"];
    justifyBetween?: CSSProperties["justifyContent"];
  };

function Flex({
  className,
  style,
  direction,
  alignItems = "start",
  justifyBetween = "start",
  wrap,
  gap,
  ...props
}: FlexProps) {
  return (
    <div
      {...props}
      className={cn(flexVariants({ direction, wrap, gap }), className)}
      style={{
        ...style,
        alignItems,
        justifyContent: justifyBetween,
      }}
    />
  );
}

export default Flex;
