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
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
import { deleteAdminFeature } from "@/features/admin/functions/admin.settings.function";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import SiteFeatureForm from "../forms/site-feature-form";
import FeatureIcon from "./feature-icon";
import type { SiteFeatureDTO } from "../settings.types";

type SettingsFeaturesTabProps = {
  features: SiteFeatureDTO[];
  currentUserId: string;
};

function SettingsFeaturesTab({ features, currentUserId }: SettingsFeaturesTabProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<SiteFeatureDTO | null>(null);
  const [featureToDelete, setFeatureToDelete] = useState<SiteFeatureDTO | null>(null);

  const openCreate = () => {
    setEditingFeature(null);
    setDialogOpen(true);
  };

  const openEdit = (feature: SiteFeatureDTO) => {
    setEditingFeature(feature);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!featureToDelete) {
      return;
    }

    const log = createLogger("settings", currentUserId);
    setLoading(true);

    try {
      const result = await deleteAdminFeature(featureToDelete.id);
      if (!result.success) {
        log.warn("Delete site feature failed", {
          featureId: featureToDelete.id,
          reason: result.message,
        });
        toast.add({
          title: "حذف ویژگی ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "ویژگی حذف شد",
        description: result.message,
        type: "success",
      });
      setFeatureToDelete(null);
      router.refresh();
    } catch (error) {
      log.error("Delete site feature threw an unexpected error", error, {
        featureId: featureToDelete.id,
      });
      toast.add({
        title: "خطا",
        description: "امکان حذف ویژگی وجود نداشت.",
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
          <Text variant="title">ویژگی‌های ما</Text>
          <Text variant="sub-text">{features.length} ویژگی ثبت‌شده برای نمایش در صفحه اصلی</Text>
        </Flex>

        <Button type="button" onClick={openCreate}>
          <PlusIcon className="size-4" aria-hidden="true" />
          افزودن ویژگی
        </Button>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>آیکن و عنوان</TableHead>
              <TableHead>توضیحات</TableHead>
              <TableHead>نوع نمایش</TableHead>
              <TableHead>ترتیب</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {features.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground py-8 text-center">
                  هنوز ویژگی ثبت نشده است.
                </TableCell>
              </TableRow>
            ) : (
              features.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    <Flex alignItems="center" gap="sm">
                      <Flex
                        alignItems="center"
                        justifyBetween="center"
                        gap="none"
                        className="bg-background/80 border-border size-9 shrink-0 rounded-lg border"
                      >
                        <FeatureIcon icon={item.icon} className="text-primary size-4" />
                      </Flex>
                      <Flex direction="col" gap="none">
                        <Text>{item.title}</Text>
                        {item.badge ? <Text variant="sub-text">{item.badge}</Text> : null}
                      </Flex>
                    </Flex>
                  </TableCell>
                  <TableCell className="max-w-xs min-w-48 whitespace-normal">
                    <Text variant="sub-text">{item.description}</Text>
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.isFeatured ? "secondary" : "outline"}>
                      {item.isFeatured ? "کارت ویژه" : "استاندارد"}
                    </Badge>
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
                        onClick={() => setFeatureToDelete(item)}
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
            setEditingFeature(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingFeature ? "ویرایش ویژگی" : "افزودن ویژگی جدید"}</DialogTitle>
            <DialogDescription>
              این ویژگی در بخش خدمات و ویژگی‌های صفحه اصلی نمایش داده می‌شود.
            </DialogDescription>
          </DialogHeader>
          <SiteFeatureForm
            key={editingFeature?.id ?? "new"}
            mode={editingFeature ? "edit" : "create"}
            initialFeature={editingFeature ?? undefined}
            currentUserId={currentUserId}
            onSuccess={() => {
              setDialogOpen(false);
              setEditingFeature(null);
            }}
            onCancel={() => {
              setDialogOpen(false);
              setEditingFeature(null);
            }}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={featureToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setFeatureToDelete(null);
          }
        }}
        title="ویژگی حذف شود؟"
        description={
          featureToDelete ? `آیا از حذف ویژگی «${featureToDelete.title}» مطمئن هستید؟` : ""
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

export default SettingsFeaturesTab;
