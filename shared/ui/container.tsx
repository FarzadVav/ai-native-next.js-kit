import { cn } from "cn";
import { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";

const containerVariants = cva("", {
  variants: {
    width: {
      mobile: "mobile:w-[40rem]",
      tablet: "tablet:w-[64rem]",
      desktop: "desktop:w-[96rem]",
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
    withPadding: false,
    withSpacing: false,
  },
});

type ContainerProps = ComponentProps<"div"> & VariantProps<typeof containerVariants>;

function Container({ className, width, withPadding, withSpacing, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        containerVariants({
          width,
          withPadding,
          withSpacing,
        }),
        width && "mx-auto",
        className,
      )}
      {...props}
    />
  );
}

export default Container;
