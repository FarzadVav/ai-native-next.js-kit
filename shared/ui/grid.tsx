import { cn } from "cn";
import type { ComponentProps, CSSProperties } from "react";
import { cva, type VariantProps } from "class-variance-authority";

const gridVariants = cva("grid", {
  variants: {
    gap: {
      sm: "gap-space-sm",
      md: "gap-space-md",
      lg: "gap-space-lg",
      none: "gap-0",
    },
  },
  defaultVariants: {
    gap: "md",
  },
});

const GRID_COLS_CLASS_MAP = {
  base: {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
    5: "grid-cols-5",
    6: "grid-cols-6",
    12: "grid-cols-12",
  },
  mobile: {
    1: "mobile:grid-cols-1",
    2: "mobile:grid-cols-2",
    3: "mobile:grid-cols-3",
    4: "mobile:grid-cols-4",
    5: "mobile:grid-cols-5",
    6: "mobile:grid-cols-6",
    12: "mobile:grid-cols-12",
  },
  sm: {
    1: "sm:grid-cols-1",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
    4: "sm:grid-cols-4",
    5: "sm:grid-cols-5",
    6: "sm:grid-cols-6",
    12: "sm:grid-cols-12",
  },
  md: {
    1: "md:grid-cols-1",
    2: "md:grid-cols-2",
    3: "md:grid-cols-3",
    4: "md:grid-cols-4",
    5: "md:grid-cols-5",
    6: "md:grid-cols-6",
    12: "md:grid-cols-12",
  },
  tablet: {
    1: "tablet:grid-cols-1",
    2: "tablet:grid-cols-2",
    3: "tablet:grid-cols-3",
    4: "tablet:grid-cols-4",
    5: "tablet:grid-cols-5",
    6: "tablet:grid-cols-6",
    12: "tablet:grid-cols-12",
  },
  lg: {
    1: "lg:grid-cols-1",
    2: "lg:grid-cols-2",
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
    5: "lg:grid-cols-5",
    6: "lg:grid-cols-6",
    12: "lg:grid-cols-12",
  },
  desktop: {
    1: "desktop:grid-cols-1",
    2: "desktop:grid-cols-2",
    3: "desktop:grid-cols-3",
    4: "desktop:grid-cols-4",
    5: "desktop:grid-cols-5",
    6: "desktop:grid-cols-6",
    12: "desktop:grid-cols-12",
  },
} as const;

type GridColumns = keyof (typeof GRID_COLS_CLASS_MAP)["base"];
type GridBreakpoint = keyof typeof GRID_COLS_CLASS_MAP;
type ResponsiveGridColumns = Partial<Record<GridBreakpoint, GridColumns>>;

type GridProps = ComponentProps<"div"> &
  VariantProps<typeof gridVariants> & {
    cols?: GridColumns | ResponsiveGridColumns;
    alignItems?: CSSProperties["alignItems"];
    justifyItems?: CSSProperties["justifyItems"];
  };

function getGridColsClasses(cols: GridColumns | ResponsiveGridColumns): string[] {
  if (typeof cols === "number") {
    return [GRID_COLS_CLASS_MAP.base[cols]];
  }

  return (Object.keys(GRID_COLS_CLASS_MAP) as GridBreakpoint[]).flatMap((breakpoint) => {
    const count = cols[breakpoint];
    return count ? [GRID_COLS_CLASS_MAP[breakpoint][count]] : [];
  });
}

function Grid({ cols = 1, gap, alignItems, justifyItems, className, style, ...p }: GridProps) {
  const inlineStyle =
    alignItems !== undefined || justifyItems !== undefined || style !== undefined
      ? {
          ...(alignItems !== undefined ? { alignItems } : {}),
          ...(justifyItems !== undefined ? { justifyItems } : {}),
          ...style,
        }
      : undefined;

  return (
    <div
      style={inlineStyle}
      className={cn(gridVariants({ gap }), getGridColsClasses(cols), className)}
      {...p}
    />
  );
}

export default Grid;
