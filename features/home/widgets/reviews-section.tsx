import { Suspense } from "react";
import { StarIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import { Card, CardContent } from "@/shared/ui/card";
import { TOP_REVIEWS } from "../home.data";
import ReviewsCarousel from "./reviews-carousel";
import ReviewEligibility from "./review-eligibility";

function ReviewsSection() {
  return (
    <section id="reviews" aria-labelledby="reviews-heading">
      <Container width="desktop" withPadding>
        <Flex direction="col" alignItems="center" gap="md">
          <Badge variant="outline">
            <StarIcon className="text-secondary fill-secondary size-3.5" aria-hidden="true" />
            ۴.۹ از ۵ • بر اساس +۱,۲۰۰ نظر تاییدشده
          </Badge>
          <Text id="reviews-heading" variant="heading" render="h2">
            نظرات مشتریان گت استارز
          </Text>
          <Text variant="sub-text">
            تجربه واقعی خریداران استارز تلگرام از سرعت تحویل، پشتیبانی و قیمت‌گذاری
          </Text>
        </Flex>

        <Spacer size="lg" />

        <ReviewsCarousel reviews={TOP_REVIEWS} />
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
