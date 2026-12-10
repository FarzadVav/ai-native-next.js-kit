import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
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
      <Card>
        <CardHeader>
          <CardTitle>Support</CardTitle>
          <CardDescription>{result.message}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const { totalTickets, openTickets, answeredTickets, latestTicket } = result.data;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Support Summary</CardTitle>
        <CardDescription>
          {openTickets} {openTickets === 1 ? "open ticket" : "open tickets"} awaiting response
        </CardDescription>
        <CardAction>
          <Flex alignItems="center" gap="sm" wrap="wrap">
            <LinkButton href="/user/support" variant="outline">
              View Tickets
            </LinkButton>
            <LinkButton href="/user/support/new">New Ticket</LinkButton>
          </Flex>
        </CardAction>
      </CardHeader>

      <CardContent>
        <Grid cols={3}>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">Total</Text>
                <Text variant="title">{totalTickets}</Text>
              </Flex>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">Open</Text>
                <Text variant="title">{openTickets}</Text>
              </Flex>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">Answered</Text>
                <Text variant="title">{answeredTickets}</Text>
              </Flex>
            </CardContent>
          </Card>
        </Grid>
      </CardContent>

      <Separator />

      <CardFooter>
        {latestTicket ? (
          <Flex className="w-full" alignItems="center" justifyBetween="space-between" wrap="wrap">
            <Flex direction="col" gap="sm">
              <Text variant="sub-text">Latest Ticket</Text>
              <Text>{latestTicket.title}</Text>
              <Text variant="sub-text">
                {DATE_FORMATTER.format(new Date(latestTicket.createdAt))}
              </Text>
            </Flex>

            <SupportStatusBadge status={latestTicket.status} />
          </Flex>
        ) : (
          <Text variant="sub-text">You have not submitted any support tickets yet.</Text>
        )}
      </CardFooter>
    </Card>
  );
}

export default UserSupportSummaryCard;
