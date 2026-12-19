import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import UserForm from "../forms/user-form";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import { getUserById } from "../functions/admin.get-user.function";

type UserEditorProps = {
  currentUserId: string;
  editId?: string;
};

async function UserEditor({ currentUserId, editId }: UserEditorProps) {
  const log = createLogger("admin", currentUserId);

  if (editId) {
    const result = await getUserById(editId);

    if (!result.success || !result.data) {
      log.warn("Admin edit user page target not found", { editId });
      return (
        <Flex direction="col" gap="md">
          <Text variant="heading" render="h1">
            کاربر یافت نشد
          </Text>
          <Text variant="sub-text">
            {result.success ? "کاربر موردنظر پیدا نشد." : result.message}
          </Text>
          <LinkButton href="/admin/users" variant="outline">
            بازگشت به لیست کاربران
          </LinkButton>
        </Flex>
      );
    }

    log.info("Admin edit user page rendered", { targetUserId: result.data.id });
    return (
      <Flex direction="col" gap="lg" alignItems="stretch">
        <Flex direction="col" gap="sm">
          <Text variant="heading" render="h1">
            ویرایش کاربر
          </Text>
          <Text variant="sub-text">ویرایش اطلاعات {result.data.name}</Text>
        </Flex>

        <UserForm
          key={result.data.id}
          mode="edit"
          initialUser={result.data}
          currentUserId={currentUserId}
        />
      </Flex>
    );
  }

  log.info("Admin create user page rendered");
  return (
    <Flex direction="col" gap="lg" alignItems="stretch">
      <Flex direction="col" gap="sm">
        <Text variant="heading" render="h1">
          افزودن کاربر
        </Text>
        <Text variant="sub-text">ایجاد حساب کاربری جدید</Text>
      </Flex>

      <UserForm key="new" mode="create" currentUserId={currentUserId} />
    </Flex>
  );
}

export default UserEditor;
