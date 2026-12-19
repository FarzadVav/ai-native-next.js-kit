"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { useSession } from "../hooks/user.useSession";
import { logout } from "../functions/user.logout.function";
import { createLogger } from "@/services/logging/logging";
import { DialogClose, DialogFooter } from "@/shared/ui/dialog";

type LogoutFormProps = {
  onSuccess?: () => void;
};

function LogoutForm({ onSuccess }: LogoutFormProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    const log = createLogger("user", session?.user ?? "authenticated");
    setLoading(true);

    try {
      const result = await logout();

      if (!result.success) {
        log.warn("Client logout failed", { reason: result.message });
        toast.add({
          title: "خروج ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client logout succeeded");
      toast.add({
        title: "خروج موفق",
        description: result.message,
        type: "success",
      });

      onSuccess?.();
      router.replace("/");
      router.refresh();
    } catch (error) {
      log.error("Client logout threw an unexpected error", error);
      toast.add({
        title: "خطا",
        description: "امکان خروج از حساب کاربری وجود نداشت. لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogFooter>
      <DialogClose
        render={
          <Button type="button" variant="outline" disabled={loading}>
            انصراف
          </Button>
        }
      />

      <Button type="button" onClick={handleLogout} disabled={loading} variant="destructive">
        {loading ? "در حال خروج..." : "بله، خارج شو"}
      </Button>
    </DialogFooter>
  );
}

export default LogoutForm;
