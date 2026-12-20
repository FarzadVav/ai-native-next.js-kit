import { cn } from "cn";
import { ComponentProps } from "react";

type PageWrapperProps = ComponentProps<"div"> & {
  withHeaderHeight?: boolean;
};

function PageWrapper({ withHeaderHeight, className, ...p }: PageWrapperProps) {
  return (
    <div
      className={cn(
        "my-space-lg mobile:space-y-28 tablet:space-y-section space-y-20",
        withHeaderHeight
          ? "mobile:min-h-[calc(100dvh-5rem)] min-h-[calc(100dvh-4rem)]"
          : "min-h-dvh",
        className,
      )}
      {...p}
    />
  );
}

export default PageWrapper;
