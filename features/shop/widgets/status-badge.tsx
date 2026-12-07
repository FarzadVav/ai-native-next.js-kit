import { cn } from "cn";

import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "../shop.helpers";
import type { OrderStatus, PaymentStatus } from "../shop.types";

type StatusBadgeProps =
  | { kind: "order"; status: OrderStatus; className?: string }
  | { kind: "payment"; status: PaymentStatus; className?: string };

function StatusBadge(props: StatusBadgeProps) {
  const meta =
    props.kind === "order" ? ORDER_STATUS_META[props.status] : PAYMENT_STATUS_META[props.status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        meta.badgeClassName,
        props.className,
      )}
    >
      {meta.label}
    </span>
  );
}

export default StatusBadge;
