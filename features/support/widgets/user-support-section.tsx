import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import UserSupportTable from "./user-support-table";
import { getUserSupportTickets } from "../functions/support.get-user-tickets.function";

async function UserSupportSection() {
  const result = await getUserSupportTickets();

  if (!result.success) {
    return (
      <Flex direction="col" gap="sm">
        <Text variant="title">تیکت‌های من</Text>
        <Text variant="sub-text">{result.message}</Text>
      </Flex>
    );
  }

  return <UserSupportTable tickets={result.data ?? []} />;
}

export default UserSupportSection;
