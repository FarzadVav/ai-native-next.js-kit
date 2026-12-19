"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import { Card } from "@/shared/ui/card";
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
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
import { deleteAdminFaq } from "@/features/admin/functions/admin.settings.function";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import SiteFaqForm from "../forms/site-faq-form";
import type { SiteFaqDTO } from "../settings.types";

type SettingsFaqsTabProps = {
  faqs: SiteFaqDTO[];
  currentUserId: string;
};

function SettingsFaqsTab({ faqs, currentUserId }: SettingsFaqsTabProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<SiteFaqDTO | null>(null);
  const [faqToDelete, setFaqToDelete] = useState<SiteFaqDTO | null>(null);

  const openCreate = () => {
    setEditingFaq(null);
    setDialogOpen(true);
  };

  const openEdit = (faq: SiteFaqDTO) => {
    setEditingFaq(faq);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!faqToDelete) {
      return;
    }

    const log = createLogger("settings", currentUserId);
    setLoading(true);

    try {
      const result = await deleteAdminFaq(faqToDelete.id);
      if (!result.success) {
        log.warn("Delete site FAQ failed", { faqId: faqToDelete.id, reason: result.message });
        toast.add({
          title: "حذف سوال ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "سوال متداول حذف شد",
        description: result.message,
        type: "success",
      });
      setFaqToDelete(null);
      router.refresh();
    } catch (error) {
      log.error("Delete site FAQ threw an unexpected error", error, { faqId: faqToDelete.id });
      toast.add({
        title: "خطا",
        description: "امکان حذف سوال متداول وجود نداشت.",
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
          <Text variant="title">سوالات متداول</Text>
          <Text variant="sub-text">{faqs.length} سوال ثبت‌شده برای بخش FAQ صفحه اصلی</Text>
        </Flex>

        <Button type="button" onClick={openCreate}>
          <PlusIcon className="size-4" aria-hidden="true" />
          افزودن سوال
        </Button>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>سوال</TableHead>
              <TableHead>پاسخ</TableHead>
              <TableHead>ترتیب</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {faqs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-muted-foreground py-8 text-center">
                  هنوز سوال متداولی ثبت نشده است.
                </TableCell>
              </TableRow>
            ) : (
              faqs.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="max-w-xs min-w-44 font-medium whitespace-normal">
                    <Text>{item.question}</Text>
                  </TableCell>
                  <TableCell className="max-w-md min-w-52 whitespace-normal">
                    <Text variant="sub-text">{item.answer}</Text>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.sortOrder}</TableCell>
                  <TableCell className="text-end">
                    <Flex justifyBetween="end" alignItems="center" gap="sm">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={loading}
                        onClick={() => openEdit(item)}
                      >
                        ویرایش
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={loading}
                        onClick={() => setFaqToDelete(item)}
                      >
                        حذف
                      </Button>
                    </Flex>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setEditingFaq(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingFaq ? "ویرایش سوال متداول" : "افزودن سوال متداول"}</DialogTitle>
            <DialogDescription>
              سوال و پاسخ موردنظر را وارد کنید تا در آکاردئون صفحه اصلی نمایش داده شود.
            </DialogDescription>
          </DialogHeader>
          <SiteFaqForm
            key={editingFaq?.id ?? "new"}
            mode={editingFaq ? "edit" : "create"}
            initialFaq={editingFaq ?? undefined}
            currentUserId={currentUserId}
            onSuccess={() => {
              setDialogOpen(false);
              setEditingFaq(null);
            }}
            onCancel={() => {
              setDialogOpen(false);
              setEditingFaq(null);
            }}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={faqToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setFaqToDelete(null);
          }
        }}
        title="سوال متداول حذف شود؟"
        description={faqToDelete ? `آیا از حذف سوال «${faqToDelete.question}» مطمئن هستید؟` : ""}
        confirmLabel="حذف"
        pendingLabel="در حال حذف..."
        confirmVariant="destructive"
        loading={loading}
        onConfirm={handleConfirmDelete}
      />
    </Flex>
  );
}

export default SettingsFaqsTab;
