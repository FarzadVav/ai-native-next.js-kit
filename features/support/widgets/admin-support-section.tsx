import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import AdminSupportTable from "./admin-support-table";
import { getAdminSupportTickets } from "@/features/admin/functions/admin.get-tickets.function";

type AdminSupportSectionProps = {
  currentUserId: string;
};

async function AdminSupportSection({ currentUserId }: AdminSupportSectionProps) {
  const result = await getAdminSupportTickets();

  if (!result.success) {
    return (
      <Flex direction="col" gap="sm">
        <Text variant="title">تیکت‌های پشتیبانی</Text>
        <Text variant="sub-text">{result.message}</Text>
      </Flex>
    );
  }

  return <AdminSupportTable tickets={result.data ?? []} currentUserId={currentUserId} />;
}

export default AdminSupportSection;
