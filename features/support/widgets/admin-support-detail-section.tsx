import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Card, CardContent } from "@/shared/ui/card";
import { getAdminSupportTicketDetail } from "@/features/admin/functions/admin.support-detail.function";
import AdminSupportTicketThread from "./admin-support-ticket-thread";

type AdminSupportDetailSectionProps = {
  params: Promise<{ id: string }>;
  currentUserId: string;
};

async function AdminSupportDetailSection({
  params,
  currentUserId,
}: AdminSupportDetailSectionProps) {
  const { id: rawId } = await params;
  const ticketId = decodeURIComponent(rawId);
  const result = await getAdminSupportTicketDetail(ticketId);

  if (!result.success || !result.data) {
    return (
      <Card>
        <CardContent>
          <Flex direction="col" gap="md">
            <Text variant="title">تیکت یافت نشد</Text>
            <Text variant="sub-text">
              {result.success ? "تیکت پشتیبانی موردنظر وجود ندارد." : result.message}
            </Text>
            <LinkButton href="/admin/support" variant="outline">
              بازگشت به لیست تیکت‌ها
            </LinkButton>
          </Flex>
        </CardContent>
      </Card>
    );
  }

  return <AdminSupportTicketThread ticket={result.data} currentUserId={currentUserId} />;
}

export default AdminSupportDetailSection;
