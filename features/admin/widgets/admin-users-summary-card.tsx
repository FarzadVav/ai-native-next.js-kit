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
          <Text variant="title">Users</Text>
          <Text variant="sub-text">{result.message}</Text>
        </CardHeader>
      </Card>
    );
  }

  const { totalUsers, adminCount, regularUserCount } = result.data;

  return (
    <Card className="justify-between">
      <CardHeader>
        <Flex direction="col" gap="sm" className="w-full">
          <Text variant="sub-text">Users</Text>
          <Text variant="heading" render="h2">
            {totalUsers}
          </Text>
          <Text variant="sub-text">
            {totalUsers === 1 ? "Registered account" : "Registered accounts"}
          </Text>
        </Flex>
      </CardHeader>

      <Separator />

      <CardContent>
        <Flex direction="col" gap="sm" className="w-full">
          <Flex className="w-full" alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">Admins</Text>
            <Text>{adminCount}</Text>
          </Flex>
          <Flex className="w-full" alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">Standard Users</Text>
            <Text>{regularUserCount}</Text>
          </Flex>
        </Flex>
      </CardContent>

      <CardFooter className="gap-space-md flex-wrap justify-between">
        <LinkButton href="/admin/users" variant="outline">
          Manage Users
        </LinkButton>
        <LinkButton href="/admin/users/new" size="sm">
          Add User
        </LinkButton>
      </CardFooter>
    </Card>
  );
}

export default AdminUsersSummaryCard;
