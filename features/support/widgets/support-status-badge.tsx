import { cn } from "cn";

import { SUPPORT_TICKET_STATUS_META } from "../support.helpers";
import type { SupportTicketStatus } from "../support.types";

type SupportStatusBadgeProps = {
  status: SupportTicketStatus;
  className?: string;
};

function SupportStatusBadge({ status, className }: SupportStatusBadgeProps) {
  const meta = SUPPORT_TICKET_STATUS_META[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        meta.badgeClassName,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}

export default SupportStatusBadge;
