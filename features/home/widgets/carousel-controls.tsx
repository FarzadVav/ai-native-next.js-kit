"use client";

import { useCallback, useSyncExternalStore } from "react";

import Flex from "@/shared/ui/flex";
import { CarouselNext, CarouselPrevious, useCarousel } from "@/shared/ui/carousel";

type CarouselFooterBarProps = {
  prevLabel: string;
  nextLabel: string;
};

function CarouselFooterBar({ prevLabel, nextLabel }: CarouselFooterBarProps) {
  const { api } = useCarousel();

  const subscribe = useCallback(
    (listener: () => void) => {
      if (!api) return () => {};
      api.on("reInit", listener);
      api.on("select", listener);
      return () => {
        api.off("reInit", listener);
        api.off("select", listener);
      };
    },
    [api],
  );

  const selectedIndex = useSyncExternalStore(
    subscribe,
    () => (api ? api.selectedScrollSnap() : 0),
    () => 0,
  );

  const snapCount = useSyncExternalStore(
    subscribe,
    () => (api ? api.scrollSnapList().length : 0),
    () => 0,
  );

  return (
    <Flex alignItems="center" justifyBetween="space-between" gap="md" wrap="wrap">
      <Flex alignItems="center" gap="sm">
        <CarouselPrevious
          size="icon"
          aria-label={prevLabel}
          className="static inset-auto m-0 translate-x-0 rounded-full rtl:translate-x-0"
        />
        <CarouselNext
          size="icon"
          aria-label={nextLabel}
          className="static inset-auto m-0 translate-x-0 rounded-full rtl:translate-x-0"
        />
      </Flex>

      {snapCount > 1 ? (
        <div className="flex items-center gap-1.5" role="tablist" aria-label="صفحات اسلایدر">
          {Array.from({ length: snapCount }).map((_, index) => {
            const isActive = index === selectedIndex;
            return (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`اسلاید ${index + 1}`}
                onClick={() => api?.scrollTo(index)}
                className={
                  isActive
                    ? "bg-primary h-2 w-6 cursor-pointer rounded-full transition-all"
                    : "bg-border hover:bg-muted-foreground h-2 w-2 cursor-pointer rounded-full transition-all"
                }
              />
            );
          })}
        </div>
      ) : null}
    </Flex>
  );
}

export default CarouselFooterBar;
