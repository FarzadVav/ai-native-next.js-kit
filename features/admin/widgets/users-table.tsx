"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import ConfirmDialog from "./confirm-dialog";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import { deleteUser } from "../functions/admin.delete-user.function";
import { setUserBlocked } from "../functions/admin.customers.function";
import type { AdminUserDTO, AdminUserRole } from "@/features/user/user.types";
import { updateUserRole } from "../functions/admin.update-user-role.function";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

const ROLE_ITEMS: Record<AdminUserRole, string> = {
  user: "کاربر",
  admin: "مدیر",
};

type UserFilter = "all" | "customers" | "blocked";

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type PendingRoleChange = {
  user: AdminUserDTO;
  nextRole: AdminUserRole;
};

type PendingBlockChange = {
  user: AdminUserDTO;
  nextBlocked: boolean;
};

type UsersTableProps = {
  users: AdminUserDTO[];
  currentUserId: string;
};

function UsersTable({ users, currentUserId }: UsersTableProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<UserFilter>("all");
  const [userToDelete, setUserToDelete] = useState<AdminUserDTO | null>(null);
  const [pendingRoleChange, setPendingRoleChange] = useState<PendingRoleChange | null>(null);
  const [pendingBlockChange, setPendingBlockChange] = useState<PendingBlockChange | null>(null);

  const filteredUsers = users.filter((item) => {
    if (filter === "customers") {
      return item.role === "user";
    }
    if (filter === "blocked") {
      return item.isBlocked;
    }
    return true;
  });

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
          title: "حذف ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client delete user succeeded", { targetUserId: userToDelete.id });
      toast.add({
        title: "کاربر حذف شد",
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
        title: "خطا",
        description: "امکان حذف کاربر وجود نداشت. لطفاً دوباره تلاش کنید.",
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
          title: "تغییر نقش ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client update user role succeeded", { targetUserId: user.id, nextRole });
      toast.add({
        title: "نقش کاربر به‌روزرسانی شد",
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
        title: "خطا",
        description: "امکان تغییر نقش کاربر وجود نداشت. لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmBlockChange = async () => {
    if (!pendingBlockChange) {
      return;
    }

    const { user, nextBlocked } = pendingBlockChange;
    const log = createLogger("admin", currentUserId);
    setLoading(true);

    try {
      const result = await setUserBlocked(user.id, nextBlocked);

      if (!result.success) {
        log.warn("Client update user block status failed", {
          targetUserId: user.id,
          nextBlocked,
          reason: result.message,
        });
        toast.add({
          title: "تغییر وضعیت ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client update user block status succeeded", {
        targetUserId: user.id,
        nextBlocked,
      });
      toast.add({
        title: nextBlocked ? "حساب مسدود شد" : "مسدودیت برطرف شد",
        description: result.message,
        type: "success",
      });
      setPendingBlockChange(null);
      router.refresh();
    } catch (error) {
      log.error("Client update user block status threw an unexpected error", error, {
        targetUserId: user.id,
        nextBlocked,
      });
      toast.add({
        title: "خطا",
        description: "امکان تغییر وضعیت مسدودیت وجود نداشت. لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex direction="col" gap="md" alignItems="stretch">
      <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
        <Flex direction="col" gap="sm">
          <Text variant="title">کاربران و مشتریان</Text>
          <Text variant="sub-text">{filteredUsers.length} کاربر در این نما</Text>
        </Flex>

        <Flex alignItems="center" gap="sm" wrap="wrap">
          <Button
            type="button"
            size="sm"
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
          >
            همه ({users.length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === "customers" ? "default" : "outline"}
            onClick={() => setFilter("customers")}
          >
            مشتریان ({users.filter((item) => item.role === "user").length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === "blocked" ? "default" : "outline"}
            onClick={() => setFilter("blocked")}
          >
            مسدودشده‌ها ({users.filter((item) => item.isBlocked).length})
          </Button>
          <LinkButton href="/admin/users/new">افزودن کاربر</LinkButton>
        </Flex>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>نام و کدملی</TableHead>
              <TableHead>شماره تماس</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>نقش</TableHead>
              <TableHead>تاریخ عضویت</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground py-8 text-center">
                  کاربری یافت نشد.
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => {
                const isSelf = user.id === currentUserId;
                const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();

                return (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      <Flex direction="col" gap="none">
                        <Flex alignItems="center" gap="sm">
                          <Text inline>{fullName || user.name}</Text>
                          {isSelf && (
                            <Text variant="sub-text" inline>
                              (شما)
                            </Text>
                          )}
                        </Flex>
                        <Text variant="sub-text">
                          {user.nationalCode ? `کدملی: ${user.nationalCode}` : user.email}
                        </Text>
                      </Flex>
                    </TableCell>
                    <TableCell dir="ltr" className="text-end">
                      {user.phoneNumber ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          user.isBlocked
                            ? "bg-destructive/15 text-destructive border-destructive/30"
                            : "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                        }
                      >
                        {user.isBlocked ? "مسدود" : "فعال"}
                      </Badge>
                    </TableCell>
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
                          aria-label={`نقش کاربری برای ${user.name}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">کاربر</SelectItem>
                          <SelectItem value="admin">مدیر</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {DATE_FORMATTER.format(new Date(user.createdAt))}
                    </TableCell>
                    <TableCell className="text-end">
                      <Flex justifyBetween="end" alignItems="center" gap="sm" wrap="wrap">
                        <Button
                          type="button"
                          variant={user.isBlocked ? "secondary" : "ghost"}
                          size="sm"
                          disabled={loading || isSelf || (user.role === "admin" && !user.isBlocked)}
                          onClick={() =>
                            setPendingBlockChange({ user, nextBlocked: !user.isBlocked })
                          }
                        >
                          {user.isBlocked ? "رفع مسدودیت" : "مسدودسازی"}
                        </Button>
                        <LinkButton
                          href={`/admin/users/new?editId=${encodeURIComponent(user.id)}`}
                          variant="outline"
                          size="sm"
                        >
                          ویرایش
                        </LinkButton>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={loading || isSelf}
                          onClick={() => setUserToDelete(user)}
                        >
                          حذف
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
        title="کاربر حذف شود؟"
        description={
          userToDelete
            ? `آیا از حذف ${userToDelete.name} (${userToDelete.phoneNumber ?? userToDelete.email}) مطمئن هستید؟ این عملیات قابل بازگشت نیست.`
            : ""
        }
        confirmLabel="حذف"
        pendingLabel="در حال حذف..."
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
        title="نقش کاربر تغییر کند؟"
        description={
          pendingRoleChange
            ? `آیا نقش ${pendingRoleChange.user.name} از ${ROLE_ITEMS[pendingRoleChange.user.role]} به ${ROLE_ITEMS[pendingRoleChange.nextRole]} تغییر کند؟`
            : ""
        }
        confirmLabel="تایید"
        pendingLabel="در حال به‌روزرسانی..."
        loading={loading}
        onConfirm={handleConfirmRoleChange}
      />

      <ConfirmDialog
        open={pendingBlockChange !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingBlockChange(null);
          }
        }}
        title={pendingBlockChange?.nextBlocked ? "حساب مشتری مسدود شود؟" : "مسدودیت برطرف شود؟"}
        description={
          pendingBlockChange
            ? pendingBlockChange.nextBlocked
              ? `با مسدود کردن ${pendingBlockChange.user.name}، تمام نشست‌های فعال او لغو شده و هیچ اقدامی در وب‌سایت نمی‌تواند انجام دهد.`
              : `آیا مسدودیت حساب ${pendingBlockChange.user.name} برطرف شود؟`
            : ""
        }
        confirmLabel={pendingBlockChange?.nextBlocked ? "مسدود کردن" : "رفع مسدودیت"}
        pendingLabel="در حال اعمال..."
        confirmVariant={pendingBlockChange?.nextBlocked ? "destructive" : "default"}
        loading={loading}
        onConfirm={handleConfirmBlockChange}
      />
    </Flex>
  );
}

export default UsersTable;
