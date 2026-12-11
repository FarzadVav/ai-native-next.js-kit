"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { toast } from "@/shared/ui/toast";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import ConfirmDialog from "./confirm-dialog";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import { deleteUser } from "../functions/admin.delete-user.function";
import type { AdminUserDTO, AdminUserRole } from "@/features/user/user.types";
import { updateUserRole } from "../functions/admin.update-user-role.function";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

const ROLE_ITEMS: Record<AdminUserRole, string> = {
  user: "User",
  admin: "Admin",
};

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type PendingRoleChange = {
  user: AdminUserDTO;
  nextRole: AdminUserRole;
};

type UsersTableProps = {
  users: AdminUserDTO[];
  currentUserId: string;
};

function UsersTable({ users, currentUserId }: UsersTableProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [userToDelete, setUserToDelete] = useState<AdminUserDTO | null>(null);
  const [pendingRoleChange, setPendingRoleChange] = useState<PendingRoleChange | null>(null);

  const handleConfirmDelete = async () => {
    if (!userToDelete) {
      return;
    }

    const log = createLogger("admin", currentUserId);
    setLoading(true);

    try {
      const result = await deleteUser(userToDelete.id);

      if (!result.success) {
        log.warn("Client delete user failed", {
          targetUserId: userToDelete.id,
          reason: result.message,
        });
        toast.add({
          title: "Delete failed",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client delete user succeeded", { targetUserId: userToDelete.id });
      toast.add({
        title: "User deleted",
        description: result.message,
        type: "success",
      });
      setUserToDelete(null);
      router.refresh();
    } catch (error) {
      log.error("Client delete user threw an unexpected error", error, {
        targetUserId: userToDelete.id,
      });
      toast.add({
        title: "Something went wrong",
        description: "Could not delete the user. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmRoleChange = async () => {
    if (!pendingRoleChange) {
      return;
    }

    const { user, nextRole } = pendingRoleChange;
    const log = createLogger("admin", currentUserId);
    setLoading(true);

    try {
      const result = await updateUserRole(user.id, nextRole);

      if (!result.success) {
        log.warn("Client update user role failed", {
          targetUserId: user.id,
          nextRole,
          reason: result.message,
        });
        toast.add({
          title: "Role update failed",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client update user role succeeded", { targetUserId: user.id, nextRole });
      toast.add({
        title: "Role updated",
        description: result.message,
        type: "success",
      });
      setPendingRoleChange(null);
      router.refresh();
    } catch (error) {
      log.error("Client update user role threw an unexpected error", error, {
        targetUserId: user.id,
        nextRole,
      });
      toast.add({
        title: "Something went wrong",
        description: "Could not update the user role. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex direction="col" gap="md" alignItems="stretch">
      <Flex alignItems="center" justifyBetween="space-between" wrap="wrap">
        <Flex direction="col" gap="sm">
          <Text variant="title">Users</Text>
          <Text variant="sub-text">
            {users.length} {users.length === 1 ? "user" : "users"} registered
          </Text>
        </Flex>

        <LinkButton href="/admin/users/new">Add User</LinkButton>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-end">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground py-8 text-center">
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                const isSelf = user.id === currentUserId;

                return (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      <Flex alignItems="center" gap="sm">
                        <Text inline>{user.name}</Text>
                        {isSelf && (
                          <Text variant="sub-text" inline>
                            (You)
                          </Text>
                        )}
                      </Flex>
                    </TableCell>
                    <TableCell>{user.phoneNumber ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{user.email}</TableCell>
                    <TableCell>
                      <Select
                        items={ROLE_ITEMS}
                        value={user.role}
                        disabled={loading || isSelf}
                        onValueChange={(value) => {
                          if ((value === "user" || value === "admin") && value !== user.role) {
                            setPendingRoleChange({ user, nextRole: value });
                          }
                        }}
                      >
                        <SelectTrigger
                          size="sm"
                          className="min-w-28"
                          aria-label={`Role for ${user.name}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">User</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {DATE_FORMATTER.format(new Date(user.createdAt))}
                    </TableCell>
                    <TableCell className="text-end">
                      <Flex justifyBetween="end" alignItems="center" gap="sm">
                        <LinkButton
                          href={`/admin/users/new?editId=${encodeURIComponent(user.id)}`}
                          variant="outline"
                          size="sm"
                        >
                          Edit
                        </LinkButton>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={loading || isSelf}
                          onClick={() => setUserToDelete(user)}
                        >
                          Delete
                        </Button>
                      </Flex>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      <ConfirmDialog
        open={userToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setUserToDelete(null);
          }
        }}
        title="Delete user?"
        description={
          userToDelete
            ? `Are you sure you want to delete ${userToDelete.name} (${userToDelete.phoneNumber ?? userToDelete.email})? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        pendingLabel="Deleting..."
        confirmVariant="destructive"
        loading={loading}
        onConfirm={handleConfirmDelete}
      />

      <ConfirmDialog
        open={pendingRoleChange !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingRoleChange(null);
          }
        }}
        title="Change user role?"
        description={
          pendingRoleChange
            ? `Change ${pendingRoleChange.user.name}'s role from ${ROLE_ITEMS[pendingRoleChange.user.role]} to ${ROLE_ITEMS[pendingRoleChange.nextRole]}?`
            : ""
        }
        confirmLabel="Confirm"
        pendingLabel="Updating..."
        loading={loading}
        onConfirm={handleConfirmRoleChange}
      />
    </Flex>
  );
}

export default UsersTable;
