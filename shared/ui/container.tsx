import { cn } from "cn";
import { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";

const containerVariants = cva("", {
  variants: {
    width: {
      auto: "max-w-full",
      mobile: "mobile:max-w-[40rem]",
      tablet: "tablet:max-w-[64rem]",
      desktop: "desktop:max-w-[96rem]",
    },
    withPadding: {
      true: "px-space-md",
      false: "",
    },
    withSpacing: {
      x: "space-x-element",
      y: "space-y-element",
      false: "",
    },
  },
  defaultVariants: {
    width: "auto",
    withPadding: false,
    withSpacing: false,
  },
});

type ContainerProps = ComponentProps<"div"> & VariantProps<typeof containerVariants>;

function Container({ width, withPadding, withSpacing, className, ...p }: ContainerProps) {
  return (
    <div
      className={cn(
        containerVariants({
          width,
          withPadding,
          withSpacing,
        }),
        "w-full",
        width !== "auto" && "mx-auto",
        className,
      )}
      {...p}
    />
  );
}

export default Container;
