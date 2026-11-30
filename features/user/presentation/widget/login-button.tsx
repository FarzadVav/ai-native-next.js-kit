import { Button, ButtonProps } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import LoginForm from "../form/login-form";

function LoginButton({ children, ...p }: ButtonProps) {
  return (
    <Dialog>
      <form>
        <DialogTrigger render={<Button {...p}>{children || "Login"}</Button>} />
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Login</DialogTitle>
          </DialogHeader>

          <LoginForm />
        </DialogContent>
      </form>
    </Dialog>
  );
}

export default LoginButton;
