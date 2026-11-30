import LogoutForm from "../form/logout-form";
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
  return (
    <Dialog>
      <form>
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

          <LogoutForm />
        </DialogContent>
      </form>
    </Dialog>
  );
}

export default LogoutButton;
