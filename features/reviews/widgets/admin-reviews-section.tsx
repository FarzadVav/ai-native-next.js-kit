import Text from "@/shared/ui/text";
import { Card, CardContent } from "@/shared/ui/card";
import { getAdminReviews } from "@/features/admin/functions/admin.reviews.function";
import AdminReviewsTable from "./admin-reviews-table";

type AdminReviewsSectionProps = {
  currentUserId: string;
};

async function AdminReviewsSection({ currentUserId }: AdminReviewsSectionProps) {
  const result = await getAdminReviews();

  if (!result.success || !result.data) {
    return (
      <Card>
        <CardContent>
          <Text variant="sub-text">{result.message}</Text>
        </CardContent>
      </Card>
    );
  }

  return <AdminReviewsTable reviews={result.data} currentUserId={currentUserId} />;
}

export default AdminReviewsSection;
