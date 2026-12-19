import { cn } from "cn";
import { ComponentProps } from "react";

type PageWrapperProps = Omit<ComponentProps<"div">, "className" | "style"> & {
  withHeaderHeight?: boolean;
};

function PageWrapper({ withHeaderHeight, ...p }: PageWrapperProps) {
  return (
    <div
      className={cn(
        "my-space-lg mobile:space-y-28 tablet:space-y-section space-y-20",
        withHeaderHeight
          ? "mobile:min-h-[calc(100dvh-5rem)] min-h-[calc(100dvh-4rem)]"
          : "min-h-dvh",
      )}
      {...p}
    />
  );
}

export default PageWrapper;
