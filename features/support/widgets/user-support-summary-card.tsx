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

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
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
          <CardTitle>پشتیبانی</CardTitle>
          <CardDescription>{result.message}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const { totalTickets, openTickets, answeredTickets, latestTicket } = result.data;

  return (
    <Card>
      <CardHeader>
        <CardTitle>خلاصه پشتیبانی</CardTitle>
        <CardDescription>{openTickets} تیکت باز در انتظار پاسخ</CardDescription>
        <CardAction>
          <Flex alignItems="center" gap="sm" wrap="wrap">
            <LinkButton href="/user/support" variant="outline">
              مشاهده تیکت‌ها
            </LinkButton>
            <LinkButton href="/user/support/new">تیکت جدید</LinkButton>
          </Flex>
        </CardAction>
      </CardHeader>

      <CardContent>
        <Grid cols={{ base: 1, mobile: 3 }}>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">کل</Text>
                <Text variant="title">{totalTickets}</Text>
              </Flex>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">باز</Text>
                <Text variant="title">{openTickets}</Text>
              </Flex>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">پاسخ‌داده‌شده</Text>
                <Text variant="title">{answeredTickets}</Text>
              </Flex>
            </CardContent>
          </Card>
        </Grid>
      </CardContent>

      <Separator />

      <CardFooter className="gap-space-md flex-wrap justify-between">
        {latestTicket ? (
          <>
            <Flex direction="col" gap="sm">
              <Text variant="sub-text">آخرین تیکت</Text>
              <Text>{latestTicket.title}</Text>
              <Text variant="sub-text">
                {DATE_FORMATTER.format(new Date(latestTicket.createdAt))}
              </Text>
            </Flex>

            <SupportStatusBadge status={latestTicket.status} />
          </>
        ) : (
          <Text variant="sub-text">هنوز هیچ تیکت پشتیبانی ثبت نکرده‌اید.</Text>
        )}
      </CardFooter>
    </Card>
  );
}

export default UserSupportSummaryCard;
