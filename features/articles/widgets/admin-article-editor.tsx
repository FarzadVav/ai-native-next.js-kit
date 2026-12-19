import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { getAdminArticleById } from "@/features/admin/functions/admin.articles.function";
import ArticleForm from "../forms/article-form";

type AdminArticleEditorProps = {
  editId?: string;
  currentUserId: string;
};

async function AdminArticleEditor({ editId, currentUserId }: AdminArticleEditorProps) {
  if (!editId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>انتشار مقاله جدید</CardTitle>
        </CardHeader>
        <CardContent>
          <ArticleForm key="new" mode="create" currentUserId={currentUserId} />
        </CardContent>
      </Card>
    );
  }

  const result = await getAdminArticleById(editId);

  if (!result.success || !result.data) {
    return (
      <Card>
        <CardContent>
          <Flex direction="col" gap="md">
            <Text variant="sub-text">
              {result.success ? "مقاله موردنظر یافت نشد." : result.message}
            </Text>
            <LinkButton href="/admin/articles" variant="outline">
              بازگشت به لیست مقالات
            </LinkButton>
          </Flex>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>ویرایش مقاله: {result.data.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ArticleForm
          key={result.data.id}
          mode="edit"
          initialArticle={result.data}
          currentUserId={currentUserId}
        />
      </CardContent>
    </Card>
  );
}

export default AdminArticleEditor;
