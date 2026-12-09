import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import SupportStatusBadge from "./support-status-badge";
import { getUserSupportSummary } from "../functions/support.get-user-tickets-summary.function";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

async function UserSupportSummaryCard() {
  const result = await getUserSupportSummary();

  if (!result.success || !result.data) {
    return (
      <div className="bg-card rounded-2xl border p-6">
        <Flex direction="col" gap="sm">
          <Text variant="title">Support</Text>
          <Text variant="sub-text">{result.message}</Text>
        </Flex>
      </div>
    );
  }

  const { totalTickets, openTickets, answeredTickets, latestTicket } = result.data;

  return (
    <div className="bg-card gap-space-md flex flex-col rounded-2xl border p-6">
      <Flex className="w-full" alignItems="center" justifyBetween="space-between" wrap="wrap">
        <Flex direction="col" gap="sm">
          <Text variant="title">Support Summary</Text>
          <Text variant="sub-text">
            {openTickets} {openTickets === 1 ? "open ticket" : "open tickets"} awaiting response
          </Text>
        </Flex>

        <Flex alignItems="center" gap="sm" wrap="wrap">
          <LinkButton href="/user/support" variant="outline">
            View Tickets
          </LinkButton>
          <LinkButton href="/user/support/new">New Ticket</LinkButton>
        </Flex>
      </Flex>

      <div className="gap-space-md grid grid-cols-3">
        <div className="bg-background rounded-xl border p-4">
          <Text variant="sub-text">Total</Text>
          <Text className="mt-1 text-2xl font-bold">{totalTickets}</Text>
        </div>
        <div className="bg-background rounded-xl border p-4">
          <Text variant="sub-text">Open</Text>
          <Text className="mt-1 text-2xl font-bold">{openTickets}</Text>
        </div>
        <div className="bg-background rounded-xl border p-4">
          <Text variant="sub-text">Answered</Text>
          <Text className="mt-1 text-2xl font-bold">{answeredTickets}</Text>
        </div>
      </div>

      {latestTicket ? (
        <>
          <Separator />
          <Flex className="w-full" alignItems="center" justifyBetween="space-between" wrap="wrap">
            <Flex direction="col" gap="sm">
              <Text variant="sub-text">Latest Ticket</Text>
              <Text className="font-medium">{latestTicket.title}</Text>
              <Text variant="sub-text">
                {DATE_FORMATTER.format(new Date(latestTicket.createdAt))}
              </Text>
            </Flex>

            <SupportStatusBadge status={latestTicket.status} />
          </Flex>
        </>
      ) : (
        <>
          <Separator />
          <Text variant="sub-text">You have not submitted any support tickets yet.</Text>
        </>
      )}
    </div>
  );
}

export default UserSupportSummaryCard;
