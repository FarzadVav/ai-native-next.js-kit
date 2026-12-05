"use client";

import { useState } from "react";

import LogoutForm from "../forms/logout-form";
import { Button, ButtonProps } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

function LogoutButton({ children, variant, ...p }: ButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant={variant || "destructive"} {...p}>
            {children || "Logout"}
          </Button>
        }
      />
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Do you want to logout?</DialogTitle>
          <DialogDescription>Your data will be saved and secure</DialogDescription>
        </DialogHeader>

        <LogoutForm onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

export default LogoutButton;
