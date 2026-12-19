import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import { getAdminArticlesSummary } from "@/features/admin/functions/admin.articles.function";

async function AdminArticlesSummaryCard() {
  const result = await getAdminArticlesSummary();

  if (!result.success || !result.data) {
    return (
      <Card className="justify-between">
        <CardHeader>
          <Text variant="title">مقالات</Text>
          <Text variant="sub-text">{result.message}</Text>
        </CardHeader>
      </Card>
    );
  }

  const { totalArticles, publishedArticles, draftArticles } = result.data;

  return (
    <Card className="justify-between">
      <CardHeader>
        <Flex direction="col" gap="sm">
          <Text variant="sub-text">مقالات</Text>
          <Text variant="heading" render="h2">
            {totalArticles}
          </Text>
          <Text variant="sub-text">{publishedArticles} مقاله منتشرشده</Text>
        </Flex>
      </CardHeader>

      <Separator />

      <CardContent>
        <Flex direction="col" gap="sm" alignItems="stretch">
          <Flex alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">منتشرشده</Text>
            <Text>{publishedArticles}</Text>
          </Flex>
          <Flex alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">پیش‌نویس</Text>
            <Text>{draftArticles}</Text>
          </Flex>
        </Flex>
      </CardContent>

      <CardFooter className="gap-space-md flex-wrap justify-between">
        <LinkButton href="/admin/articles" variant="outline">
          مدیریت مقالات
        </LinkButton>
        <LinkButton href="/admin/articles/new" size="sm">
          مقاله جدید
        </LinkButton>
      </CardFooter>
    </Card>
  );
}

export default AdminArticlesSummaryCard;
