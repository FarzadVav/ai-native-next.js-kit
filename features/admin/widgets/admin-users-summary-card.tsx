import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { getUsersSummary } from "../functions/admin.get-users-summary.function";

async function AdminUsersSummaryCard() {
  const result = await getUsersSummary();

  if (!result.success || !result.data) {
    return (
      <div className="bg-card flex flex-col justify-between rounded-2xl border p-6">
        <Flex direction="col" gap="sm">
          <Text variant="title">Users</Text>
          <Text variant="sub-text">{result.message}</Text>
        </Flex>
      </div>
    );
  }

  const { totalUsers, adminCount, regularUserCount } = result.data;

  return (
    <div className="bg-card gap-space-md flex flex-col justify-between rounded-2xl border p-6">
      <Flex direction="col" gap="sm" className="w-full">
        <Text variant="sub-text">Users</Text>
        <Text variant="heading" render="h2">
          {totalUsers}
        </Text>
        <Text variant="sub-text">
          {totalUsers === 1 ? "Registered account" : "Registered accounts"}
        </Text>
      </Flex>

      <Separator />

      <Flex direction="col" gap="sm" className="w-full">
        <Flex className="w-full" alignItems="center" justifyBetween="space-between">
          <Text variant="sub-text">Admins</Text>
          <Text className="text-sm font-medium">{adminCount}</Text>
        </Flex>
        <Flex className="w-full" alignItems="center" justifyBetween="space-between">
          <Text variant="sub-text">Standard Users</Text>
          <Text className="text-sm font-medium">{regularUserCount}</Text>
        </Flex>
      </Flex>

      <Flex className="w-full pt-2" alignItems="center" justifyBetween="space-between" wrap="wrap">
        <LinkButton href="/admin/users" variant="outline">
          Manage Users
        </LinkButton>
        <LinkButton href="/admin/users/new" size="sm">
          Add User
        </LinkButton>
      </Flex>
    </div>
  );
}

export default AdminUsersSummaryCard;
