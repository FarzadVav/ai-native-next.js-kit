"use client";

import { useState } from "react";
import { CheckCircle2Icon, StarIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import CarouselControls from "./carousel-controls";
import type { ReviewItem } from "../home.data";

type ReviewsCarouselProps = {
  reviews: ReviewItem[];
};

const NUMBER_FORMATTER = new Intl.NumberFormat("fa-IR");

function ReviewsCarousel({ reviews }: ReviewsCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (reviews.length === 0) {
    return null;
  }

  const visibleSlots = [0, 1, 2].map((offset) => ({
    offset,
    review: reviews[(activeIndex + offset) % reviews.length],
  }));

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % reviews.length);
  };

  return (
    <div>
      <Grid cols={{ base: 1, mobile: 2, tablet: 3 }} gap="md">
        {visibleSlots.map(({ offset, review }) => {
          const visibilityClass =
            offset === 1 ? "hidden mobile:flex" : offset === 2 ? "hidden tablet:flex" : "flex";

          return (
            <Card key={`${review.id}-${offset}`} className={`${visibilityClass} justify-between`}>
              <CardHeader>
                <Flex alignItems="center" justifyBetween="space-between" gap="sm">
                  <Flex alignItems="center" gap="sm">
                    <div className="bg-primary/15 border-primary/30 text-primary flex size-10 shrink-0 items-center justify-center rounded-full border text-sm font-bold">
                      {review.authorName.charAt(0)}
                    </div>
                    <Flex direction="col" gap="none">
                      <Flex alignItems="center" gap="sm">
                        <Text variant="title">{review.authorName}</Text>
                        <CheckCircle2Icon
                          className="text-primary size-4 shrink-0"
                          aria-hidden="true"
                        />
                      </Flex>
                      <Text variant="sub-text" dir="ltr" inline>
                        {review.telegramHandle}
                      </Text>
                    </Flex>
                  </Flex>
                </Flex>

                <Flex alignItems="center" gap="sm">
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`امتیاز ${review.rating} از ۵`}
                  >
                    {Array.from({ length: review.rating }).map((_, starIndex) => (
                      <StarIcon
                        key={starIndex}
                        className="text-secondary fill-secondary size-3.5"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <Badge variant="outline">
                    خریدار {NUMBER_FORMATTER.format(review.purchasedStars)} استارز
                  </Badge>
                </Flex>
              </CardHeader>

              <CardContent>
                <Text>{review.comment}</Text>
              </CardContent>

              <CardFooter className="pt-space-md justify-between border-t">
                <Text variant="sub-text" inline>
                  خرید تاییدشده گت استارز
                </Text>
                <Text variant="sub-text" inline>
                  {review.dateLabel}
                </Text>
              </CardFooter>
            </Card>
          );
        })}
      </Grid>

      <Spacer size="lg" />

      <CarouselControls
        total={reviews.length}
        activeIndex={activeIndex}
        onPrev={handlePrev}
        onNext={handleNext}
        onSelect={setActiveIndex}
        prevLabel="نظر قبلی"
        nextLabel="نظر بعدی"
      />
    </div>
  );
}

export default ReviewsCarousel;
