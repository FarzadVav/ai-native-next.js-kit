"use client";

import { CheckCircle2Icon, StarIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import { Carousel, CarouselContent, CarouselItem } from "@/shared/ui/carousel";
import CarouselFooterBar from "./carousel-controls";
import type { ReviewItem } from "../home.data";

type ReviewsCarouselProps = {
  reviews: ReviewItem[];
};

const NUMBER_FORMATTER = new Intl.NumberFormat("fa-IR");

function ReviewsCarousel({ reviews }: ReviewsCarouselProps) {
  if (reviews.length === 0) {
    return null;
  }

  return (
    <Carousel
      opts={{
        align: "start",
        direction: "rtl",
        loop: true,
      }}
      className="w-full"
    >
      <CarouselContent>
        {reviews.map((review) => (
          <CarouselItem key={review.id} className="mobile:basis-1/2 tablet:basis-1/3">
            <Card className="h-full justify-between">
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
          </CarouselItem>
        ))}
      </CarouselContent>

      <Spacer size="lg" />

      <CarouselFooterBar prevLabel="نظر قبلی" nextLabel="نظر بعدی" />
    </Carousel>
  );
}

export default ReviewsCarousel;
