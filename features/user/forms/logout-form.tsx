"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { logout } from "../functions/user.logout.function";
import { DialogClose, DialogFooter } from "@/shared/ui/dialog";

type LogoutFormProps = {
  onSuccess?: () => void;
};

function LogoutForm({ onSuccess }: LogoutFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);

    try {
      const result = await logout();

      if (!result.success) {
        toast.add({
          title: "Logout failed",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "Logged out",
        description: result.message,
        type: "success",
      });

      onSuccess?.();
      router.replace("/");
      router.refresh();
    } catch {
      toast.add({
        title: "Something went wrong",
        description: "Could not log out. Please try again.",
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
            No
          </Button>
        }
      />

      <Button type="button" onClick={handleLogout} disabled={loading} variant="destructive">
        {loading ? "Logging out..." : "Yes"}
      </Button>
    </DialogFooter>
  );
}

export default LogoutForm;
