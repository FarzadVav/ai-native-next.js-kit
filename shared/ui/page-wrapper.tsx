import { cn } from "cn";
import { ComponentProps } from "react";

type PageWrapperProps = ComponentProps<"div"> & {
  withHeaderHeight?: boolean;
};

function PageWrapper({ className, withHeaderHeight, ...p }: PageWrapperProps) {
  return (
    <div
      className={cn(
        "my-space-lg space-y-section",
        withHeaderHeight ? "h-[calc(100dvh-5rem)]" : "h-dvh",
        className,
      )}
      {...p}
    />
  );
}

export default PageWrapper;
