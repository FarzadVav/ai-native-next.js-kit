import { cn } from "cn";
import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";

const alertVariants = cva(
  "relative flex w-full items-start gap-space-md rounded-wrapper border p-4 text-sm leading-relaxed mobile:p-space-lg [&>*:not(svg)]:min-w-0 [&>*:not(svg)]:flex-1",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground border-border",
        info: "bg-primary/10 text-foreground border-primary/30 [&_svg]:text-primary",
        warning: "bg-secondary/10 text-foreground border-secondary/35 [&_svg]:text-secondary",
        destructive:
          "bg-destructive/10 text-destructive border-destructive/30 [&_svg]:text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Alert({
  className,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      role="alert"
      data-slot="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert-title" className={cn("font-semibold", className)} {...props} />;
}

function AlertDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("text-muted-foreground min-w-0 text-sm leading-relaxed break-words", className)}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription, alertVariants };
