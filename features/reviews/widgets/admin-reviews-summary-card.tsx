import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import { getAdminReviewsSummary } from "@/features/admin/functions/admin.reviews.function";

async function AdminReviewsSummaryCard() {
  const result = await getAdminReviewsSummary();

  if (!result.success || !result.data) {
    return (
      <Card className="justify-between">
        <CardHeader>
          <Text variant="title">نظرات مشتریان</Text>
          <Text variant="sub-text">{result.message}</Text>
        </CardHeader>
      </Card>
    );
  }

  const { totalReviews, pendingReviews, approvedReviews, featuredReviews } = result.data;

  return (
    <Card className="justify-between">
      <CardHeader>
        <Flex direction="col" gap="sm">
          <Text variant="sub-text">نظرات مشتریان</Text>
          <Text variant="heading" render="h2">
            {totalReviews}
          </Text>
          <Text variant="sub-text">{pendingReviews} نظر در انتظار تایید</Text>
        </Flex>
      </CardHeader>

      <Separator />

      <CardContent>
        <Flex direction="col" gap="sm" alignItems="stretch">
          <Flex alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">تاییدشده</Text>
            <Text>{approvedReviews}</Text>
          </Flex>
          <Flex alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">برگزیده در صفحه اصلی</Text>
            <Text>{featuredReviews}</Text>
          </Flex>
        </Flex>
      </CardContent>

      <CardFooter className="gap-space-md flex-wrap justify-between">
        <LinkButton href="/admin/reviews" variant="outline">
          مدیریت نظرات
        </LinkButton>
      </CardFooter>
    </Card>
  );
}

export default AdminReviewsSummaryCard;
