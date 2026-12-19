import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { getAdminSupportSummary } from "@/features/admin/functions/admin.get-tickets-summary.function";

async function AdminSupportSummaryCard() {
  const result = await getAdminSupportSummary();

  if (!result.success || !result.data) {
    return (
      <Card className="justify-between">
        <CardHeader>
          <Text variant="title">پشتیبانی</Text>
          <Text variant="sub-text">{result.message}</Text>
        </CardHeader>
      </Card>
    );
  }

  const { totalTickets, openTickets, answeredTickets } = result.data;

  return (
    <Card className="justify-between">
      <CardHeader>
        <Flex direction="col" gap="sm">
          <Text variant="sub-text">تیکت‌های پشتیبانی</Text>
          <Text variant="heading" render="h2">
            {totalTickets}
          </Text>
          <Text variant="sub-text">{openTickets} تیکت در انتظار پاسخ</Text>
        </Flex>
      </CardHeader>

      <Separator />

      <CardContent>
        <Flex direction="col" gap="sm" alignItems="stretch">
          <Flex alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">باز</Text>
            <Text>{openTickets}</Text>
          </Flex>
          <Flex alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">پاسخ‌داده‌شده</Text>
            <Text>{answeredTickets}</Text>
          </Flex>
        </Flex>
      </CardContent>

      <CardFooter className="gap-space-md flex-wrap justify-between">
        <LinkButton href="/admin/support" variant="outline">
          مدیریت پشتیبانی
        </LinkButton>
      </CardFooter>
    </Card>
  );
}

export default AdminSupportSummaryCard;
