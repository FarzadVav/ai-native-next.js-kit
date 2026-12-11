import { cn } from "cn";

import { Badge } from "@/shared/ui/badge";
import { SUPPORT_TICKET_STATUS_META } from "../support.helpers";
import type { SupportTicketStatus } from "../support.types";

type SupportStatusBadgeProps = {
  status: SupportTicketStatus;
  className?: string;
};

function SupportStatusBadge({ status, className }: SupportStatusBadgeProps) {
  const meta = SUPPORT_TICKET_STATUS_META[status];

  return (
    <Badge variant="outline" className={cn(meta.badgeClassName, className)}>
      {meta.label}
    </Badge>
  );
}

export default SupportStatusBadge;
