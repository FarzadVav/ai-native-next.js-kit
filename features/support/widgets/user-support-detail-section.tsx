import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Card, CardContent } from "@/shared/ui/card";
import { getUserSupportTicketDetail } from "../functions/support.ticket-detail.function";
import UserSupportTicketThread from "./user-support-ticket-thread";

type UserSupportDetailSectionProps = {
  params: Promise<{ id: string }>;
  currentUserId: string;
};

async function UserSupportDetailSection({ params, currentUserId }: UserSupportDetailSectionProps) {
  const { id: rawId } = await params;
  const ticketId = decodeURIComponent(rawId);
  const result = await getUserSupportTicketDetail(ticketId);

  if (!result.success || !result.data) {
    return (
      <Card>
        <CardContent>
          <Flex direction="col" gap="md">
            <Text variant="title">تیکت یافت نشد</Text>
            <Text variant="sub-text">
              {result.success ? "تیکت پشتیبانی موردنظر وجود ندارد." : result.message}
            </Text>
            <LinkButton href="/user/support" variant="outline">
              بازگشت به تیکت‌های من
            </LinkButton>
          </Flex>
        </CardContent>
      </Card>
    );
  }

  return <UserSupportTicketThread ticket={result.data} currentUserId={currentUserId} />;
}

export default UserSupportDetailSection;
