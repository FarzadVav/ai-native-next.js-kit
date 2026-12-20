import { cn } from "cn";
import type { ComponentProps, CSSProperties } from "react";
import { cva, type VariantProps } from "class-variance-authority";

const flexVariants = cva("flex items-start justify-start", {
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
  direction,
  alignItems,
  justifyBetween,
  wrap,
  gap,
  className,
  style,
  ...props
}: FlexProps) {
  const inlineStyle =
    alignItems !== undefined || justifyBetween !== undefined || style !== undefined
      ? {
          ...(alignItems !== undefined ? { alignItems } : {}),
          ...(justifyBetween !== undefined ? { justifyContent: justifyBetween } : {}),
          ...style,
        }
      : undefined;

  return (
    <div
      {...props}
      className={cn(flexVariants({ direction, wrap, gap }), className)}
      style={inlineStyle}
    />
  );
}

export default Flex;
