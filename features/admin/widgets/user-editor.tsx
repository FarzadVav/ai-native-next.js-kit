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
            User Not Found
          </Text>
          <Text variant="sub-text">
            {result.success ? "The requested user could not be found." : result.message}
          </Text>
          <LinkButton href="/admin/users" variant="outline">
            Back to Users
          </LinkButton>
        </Flex>
      );
    }

    log.info("Admin edit user page rendered", { targetUserId: result.data.id });
    return (
      <Flex direction="col" gap="lg" className="w-full">
        <Flex direction="col" gap="sm">
          <Text variant="heading" render="h1">
            Edit User
          </Text>
          <Text variant="sub-text">Update details for {result.data.name}</Text>
        </Flex>

        <div className="w-full">
          <UserForm
            key={result.data.id}
            mode="edit"
            initialUser={result.data}
            currentUserId={currentUserId}
          />
        </div>
      </Flex>
    );
  }

  log.info("Admin create user page rendered");
  return (
    <Flex direction="col" gap="lg" className="w-full">
      <Flex direction="col" gap="sm">
        <Text variant="heading" render="h1">
          Add User
        </Text>
        <Text variant="sub-text">Create a new user account</Text>
      </Flex>

      <div className="w-full">
        <UserForm key="new" mode="create" currentUserId={currentUserId} />
      </div>
    </Flex>
  );
}

export default UserEditor;
