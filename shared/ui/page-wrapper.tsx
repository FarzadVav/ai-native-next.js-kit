import { cn } from "cn";
import { ComponentProps } from "react";

type PageWrapperProps = Omit<ComponentProps<"div">, "className" | "style"> & {
  withHeaderHeight?: boolean;
};

function PageWrapper({ withHeaderHeight, ...p }: PageWrapperProps) {
  return (
    <div
      className={cn(
        "my-space-lg space-y-section",
        withHeaderHeight ? "min-h-[calc(100dvh-5rem)]" : "min-h-dvh",
      )}
      {...p}
    />
  );
}

export default PageWrapper;
