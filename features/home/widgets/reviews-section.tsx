import { Suspense } from "react";
import { StarIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import { Card, CardContent } from "@/shared/ui/card";
import { listFeaturedReviews } from "@/features/reviews/functions/reviews.public.function";
import ReviewsCarousel from "./reviews-carousel";
import ReviewEligibility from "./review-eligibility";

async function ReviewsListContent() {
  const result = await listFeaturedReviews();
  const reviews = result.success ? (result.data ?? []) : [];

  if (reviews.length === 0) {
    return (
      <Card>
        <CardContent>
          <Text variant="sub-text">
            {result.success ? "هنوز نظر برگزیده‌ای برای نمایش انتخاب نشده است." : result.message}
          </Text>
        </CardContent>
      </Card>
    );
  }

  return <ReviewsCarousel reviews={reviews} />;
}

function ReviewsSection() {
  return (
    <section id="reviews" aria-labelledby="reviews-heading">
      <Container width="desktop" withPadding>
        <div className="text-center">
          <Flex direction="col" alignItems="center" gap="md">
            <Badge variant="outline">
              <StarIcon className="text-secondary fill-secondary size-3.5" aria-hidden="true" />
              تجربه واقعی خریداران تاییدشده
            </Badge>
            <Text id="reviews-heading" variant="heading" render="h2">
              نظرات مشتریان گت استارز
            </Text>
            <Text variant="sub-text">
              دیدگاه خریداران استارز تلگرام از سرعت تحویل، پشتیبانی و قیمت‌گذاری
            </Text>
          </Flex>
        </div>

        <Spacer size="lg" />

        <Suspense
          fallback={
            <Card>
              <CardContent>
                <Text variant="sub-text">در حال بارگذاری نظرات...</Text>
              </CardContent>
            </Card>
          }
        >
          <ReviewsListContent />
        </Suspense>
      </Container>

      <Spacer size="element" />

      <Container width="tablet" withPadding>
        <Suspense
          fallback={
            <Card>
              <CardContent>
                <Text variant="sub-text">در حال بررسی وضعیت خرید شما...</Text>
              </CardContent>
            </Card>
          }
        >
          <ReviewEligibility />
        </Suspense>
      </Container>
    </section>
  );
}

export default ReviewsSection;
