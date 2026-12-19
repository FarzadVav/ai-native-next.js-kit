import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import UsersTable from "./users-table";
import { getUsers } from "../functions/admin.get-users.function";

type UsersSectionProps = {
  currentUserId: string;
};

async function UsersSection({ currentUserId }: UsersSectionProps) {
  const result = await getUsers();

  if (!result.success) {
    return (
      <Flex direction="col" gap="sm">
        <Text variant="title">کاربران</Text>
        <Text variant="sub-text">{result.message}</Text>
      </Flex>
    );
  }

  return <UsersTable users={result.data ?? []} currentUserId={currentUserId} />;
}

export default UsersSection;
