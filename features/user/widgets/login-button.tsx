"use client";

import { useState } from "react";

import LoginForm from "../forms/login-form";
import { Button, ButtonProps } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

function LoginButton({ children, ...p }: ButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button {...p}>{children || "ورود"}</Button>} />
      <DialogContent className={""}>
        <DialogHeader>
          <DialogTitle>ورود به حساب کاربری</DialogTitle>
        </DialogHeader>

        <LoginForm onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

export default LoginButton;
