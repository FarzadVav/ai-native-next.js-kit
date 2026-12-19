import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { getUsersSummary } from "../functions/admin.get-users-summary.function";

async function AdminUsersSummaryCard() {
  const result = await getUsersSummary();

  if (!result.success || !result.data) {
    return (
      <Card className="justify-between">
        <CardHeader>
          <Text variant="title">کاربران</Text>
          <Text variant="sub-text">{result.message}</Text>
        </CardHeader>
      </Card>
    );
  }

  const { totalUsers, adminCount, regularUserCount, blockedUserCount } = result.data;

  return (
    <Card className="justify-between">
      <CardHeader>
        <Flex direction="col" gap="sm">
          <Text variant="sub-text">کاربران و مشتریان</Text>
          <Text variant="heading" render="h2">
            {totalUsers}
          </Text>
          <Text variant="sub-text">حساب کاربری ثبت‌شده</Text>
        </Flex>
      </CardHeader>

      <Separator />

      <CardContent>
        <Flex direction="col" gap="sm" alignItems="stretch">
          <Flex alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">مدیران</Text>
            <Text>{adminCount}</Text>
          </Flex>
          <Flex alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">مشتریان</Text>
            <Text>{regularUserCount}</Text>
          </Flex>
          <Flex alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">مسدودشده</Text>
            <Text>{blockedUserCount}</Text>
          </Flex>
        </Flex>
      </CardContent>

      <CardFooter className="gap-space-md flex-wrap justify-between">
        <LinkButton href="/admin/users" variant="outline">
          مدیریت کاربران
        </LinkButton>
        <LinkButton href="/admin/users/new" size="sm">
          افزودن کاربر
        </LinkButton>
      </CardFooter>
    </Card>
  );
}

export default AdminUsersSummaryCard;
