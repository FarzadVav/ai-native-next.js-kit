import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { getAdminSupportSummary } from "../functions/support.admin-get-tickets-summary.function";

async function AdminSupportSummaryCard() {
  const result = await getAdminSupportSummary();

  if (!result.success || !result.data) {
    return (
      <Card className="justify-between">
        <CardHeader>
          <Text variant="title">Support</Text>
          <Text variant="sub-text">{result.message}</Text>
        </CardHeader>
      </Card>
    );
  }

  const { totalTickets, openTickets, answeredTickets } = result.data;

  return (
    <Card className="justify-between">
      <CardHeader>
        <Flex direction="col" gap="sm" className="w-full">
          <Text variant="sub-text">Support Tickets</Text>
          <Text variant="heading" render="h2">
            {totalTickets}
          </Text>
          <Text variant="sub-text">
            {openTickets} {openTickets === 1 ? "ticket" : "tickets"} awaiting answer
          </Text>
        </Flex>
      </CardHeader>

      <Separator />

      <CardContent>
        <Flex direction="col" gap="sm" className="w-full">
          <Flex className="w-full" alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">Open</Text>
            <Text>{openTickets}</Text>
          </Flex>
          <Flex className="w-full" alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">Answered</Text>
            <Text>{answeredTickets}</Text>
          </Flex>
        </Flex>
      </CardContent>

      <CardFooter className="gap-space-md flex-wrap justify-between">
        <LinkButton href="/admin/support" variant="outline">
          Manage Support
        </LinkButton>
      </CardFooter>
    </Card>
  );
}

export default AdminSupportSummaryCard;
