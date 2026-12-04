import { cn } from "cn";
import { ComponentProps } from "react";

type ContainerProps = ComponentProps<"div"> & {};

function Container({ className, ...p }: ContainerProps) {
  return <div className={cn("px-6", className)} {...p} />;
}

export default Container;
