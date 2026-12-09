import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { getAdminSupportSummary } from "../functions/support.admin-get-tickets-summary.function";

async function AdminSupportSummaryCard() {
  const result = await getAdminSupportSummary();

  if (!result.success || !result.data) {
    return (
      <div className="bg-card flex flex-col justify-between rounded-2xl border p-6">
        <Flex direction="col" gap="sm">
          <Text variant="title">Support</Text>
          <Text variant="sub-text">{result.message}</Text>
        </Flex>
      </div>
    );
  }

  const { totalTickets, openTickets, answeredTickets } = result.data;

  return (
    <div className="bg-card gap-space-md flex flex-col justify-between rounded-2xl border p-6">
      <Flex direction="col" gap="sm" className="w-full">
        <Text variant="sub-text">Support Tickets</Text>
        <Text variant="heading" render="h2">
          {totalTickets}
        </Text>
        <Text variant="sub-text">
          {openTickets} {openTickets === 1 ? "ticket" : "tickets"} awaiting answer
        </Text>
      </Flex>

      <Separator />

      <Flex direction="col" gap="sm" className="w-full">
        <Flex className="w-full" alignItems="center" justifyBetween="space-between">
          <Text variant="sub-text">Open</Text>
          <Text className="text-sm font-medium">{openTickets}</Text>
        </Flex>
        <Flex className="w-full" alignItems="center" justifyBetween="space-between">
          <Text variant="sub-text">Answered</Text>
          <Text className="text-sm font-medium">{answeredTickets}</Text>
        </Flex>
      </Flex>

      <Flex className="w-full pt-2" alignItems="center" justifyBetween="space-between" wrap="wrap">
        <LinkButton href="/admin/support" variant="outline">
          Manage Support
        </LinkButton>
      </Flex>
    </div>
  );
}

export default AdminSupportSummaryCard;
