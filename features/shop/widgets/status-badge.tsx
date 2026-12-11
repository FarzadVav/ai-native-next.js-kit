import { cn } from "cn";

import { Badge } from "@/shared/ui/badge";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "../shop.helpers";
import type { OrderStatus, PaymentStatus } from "../shop.types";

type StatusBadgeProps =
  | { kind: "order"; status: OrderStatus; className?: string }
  | { kind: "payment"; status: PaymentStatus; className?: string };

function StatusBadge(props: StatusBadgeProps) {
  const meta =
    props.kind === "order" ? ORDER_STATUS_META[props.status] : PAYMENT_STATUS_META[props.status];

  return (
    <Badge variant="outline" className={cn(meta.badgeClassName, props.className)}>
      {meta.label}
    </Badge>
  );
}

export default StatusBadge;
