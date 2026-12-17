"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import { Button } from "@/shared/ui/button";

type CarouselControlsProps = {
  total: number;
  activeIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  prevLabel: string;
  nextLabel: string;
};

function CarouselControls({
  total,
  activeIndex,
  onPrev,
  onNext,
  onSelect,
  prevLabel,
  nextLabel,
}: CarouselControlsProps) {
  return (
    <Flex alignItems="center" justifyBetween="space-between" gap="md" wrap="wrap">
      <Flex alignItems="center" gap="sm">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={prevLabel}
          onClick={onPrev}
          className="rounded-full"
        >
          <ChevronRightIcon className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={nextLabel}
          onClick={onNext}
          className="rounded-full"
        >
          <ChevronLeftIcon className="size-4" aria-hidden="true" />
        </Button>
      </Flex>

      <div className="flex items-center gap-1.5" role="tablist" aria-label="صفحات اسلایدر">
        {Array.from({ length: total }).map((_, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`اسلاید ${index + 1}`}
              onClick={() => onSelect(index)}
              className={
                isActive
                  ? "bg-primary h-2 w-6 cursor-pointer rounded-full transition-all"
                  : "bg-border hover:bg-muted-foreground h-2 w-2 cursor-pointer rounded-full transition-all"
              }
            />
          );
        })}
      </div>
    </Flex>
  );
}

export default CarouselControls;
