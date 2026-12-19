"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import { Card } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { createLogger } from "@/services/logging/logging";
import UserForm from "@/features/admin/forms/user-form";
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
import { deleteUser } from "@/features/admin/functions/admin.delete-user.function";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import type { AdminUserDTO } from "@/features/user/user.types";

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type SettingsAdminsTabProps = {
  admins: AdminUserDTO[];
  currentUserId: string;
};

function SettingsAdminsTab({ admins, currentUserId }: SettingsAdminsTabProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminUserDTO | null>(null);
  const [adminToDelete, setAdminToDelete] = useState<AdminUserDTO | null>(null);

  const openCreate = () => {
    setEditingAdmin(null);
    setDialogOpen(true);
  };

  const openEdit = (admin: AdminUserDTO) => {
    setEditingAdmin(admin);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!adminToDelete) {
      return;
    }

    const log = createLogger("admin", currentUserId);
    setLoading(true);

    try {
      const result = await deleteUser(adminToDelete.id);
      if (!result.success) {
        log.warn("Delete admin failed", {
          targetUserId: adminToDelete.id,
          reason: result.message,
        });
        toast.add({
          title: "حذف مدیر ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "مدیر حذف شد",
        description: result.message,
        type: "success",
      });
      setAdminToDelete(null);
      router.refresh();
    } catch (error) {
      log.error("Delete admin threw an unexpected error", error, {
        targetUserId: adminToDelete.id,
      });
      toast.add({
        title: "خطا",
        description: "امکان حذف حساب مدیر وجود نداشت.",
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
          <Text variant="title">مدیران سایت</Text>
          <Text variant="sub-text">{admins.length} مدیر دارای دسترسی به داشبورد</Text>
        </Flex>

        <Button type="button" onClick={openCreate}>
          <PlusIcon className="size-4" aria-hidden="true" />
          افزودن مدیر
        </Button>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>نام</TableHead>
              <TableHead>شماره تماس</TableHead>
              <TableHead>ایمیل</TableHead>
              <TableHead>تاریخ عضویت</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {admins.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground py-8 text-center">
                  مدیری یافت نشد.
                </TableCell>
              </TableRow>
            ) : (
              admins.map((admin) => {
                const isSelf = admin.id === currentUserId;
                const fullName = [admin.firstName, admin.lastName].filter(Boolean).join(" ").trim();

                return (
                  <TableRow key={admin.id}>
                    <TableCell className="font-medium">
                      <Flex alignItems="center" gap="sm">
                        <Text inline>{fullName || admin.name}</Text>
                        {isSelf ? <Badge variant="secondary">شما</Badge> : null}
                      </Flex>
                    </TableCell>
                    <TableCell dir="ltr" className="text-end">
                      {admin.phoneNumber ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{admin.email}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {DATE_FORMATTER.format(new Date(admin.createdAt))}
                    </TableCell>
                    <TableCell className="text-end">
                      <Flex justifyBetween="end" alignItems="center" gap="sm">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={loading}
                          onClick={() => openEdit(admin)}
                        >
                          ویرایش
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={loading || isSelf}
                          onClick={() => setAdminToDelete(admin)}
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

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setEditingAdmin(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingAdmin ? "ویرایش مدیر" : "افزودن مدیر جدید"}</DialogTitle>
            <DialogDescription>
              {editingAdmin
                ? "اطلاعات حساب مدیر را ویرایش کنید."
                : "یک حساب جدید با دسترسی مدیریت ایجاد کنید."}
            </DialogDescription>
          </DialogHeader>
          <UserForm
            key={editingAdmin?.id ?? "new-admin"}
            mode={editingAdmin ? "edit" : "create"}
            initialUser={editingAdmin ?? undefined}
            currentUserId={currentUserId}
            defaultRole="admin"
            lockRole={!editingAdmin}
            onSuccess={() => {
              setDialogOpen(false);
              setEditingAdmin(null);
            }}
            onCancel={() => {
              setDialogOpen(false);
              setEditingAdmin(null);
            }}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={adminToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setAdminToDelete(null);
          }
        }}
        title="مدیر حذف شود؟"
        description={
          adminToDelete
            ? `آیا از حذف حساب مدیر «${adminToDelete.name}» (${adminToDelete.phoneNumber ?? adminToDelete.email}) مطمئن هستید؟ این عملیات قابل بازگشت نیست.`
            : ""
        }
        confirmLabel="حذف"
        pendingLabel="در حال حذف..."
        confirmVariant="destructive"
        loading={loading}
        onConfirm={handleConfirmDelete}
      />
    </Flex>
  );
}

export default SettingsAdminsTab;
