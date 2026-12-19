import Text from "@/shared/ui/text";
import { Card, CardContent } from "@/shared/ui/card";
import { getAdminArticles } from "@/features/admin/functions/admin.articles.function";
import AdminArticlesTable from "./admin-articles-table";

type AdminArticlesSectionProps = {
  currentUserId: string;
};

async function AdminArticlesSection({ currentUserId }: AdminArticlesSectionProps) {
  const result = await getAdminArticles();

  if (!result.success || !result.data) {
    return (
      <Card>
        <CardContent>
          <Text variant="sub-text">{result.message}</Text>
        </CardContent>
      </Card>
    );
  }

  return <AdminArticlesTable articles={result.data} currentUserId={currentUserId} />;
}

export default AdminArticlesSection;
