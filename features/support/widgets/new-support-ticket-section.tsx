import { getUserOrders } from "@/features/shop/functions/shop.get-user-orders.function";
import SupportTicketForm from "../forms/support-ticket-form";

type NewSupportTicketSectionProps = {
  currentUserId: string;
  searchParams: Promise<{ orderId?: string | string[]; paymentId?: string | string[] }>;
};

async function NewSupportTicketSection({
  currentUserId,
  searchParams,
}: NewSupportTicketSectionProps) {
  const [params, ordersResult] = await Promise.all([searchParams, getUserOrders()]);
  const orders = ordersResult.success ? (ordersResult.data ?? []) : [];

  const initialOrderId = typeof params.orderId === "string" ? params.orderId.trim() : undefined;
  const initialPaymentId =
    typeof params.paymentId === "string" ? params.paymentId.trim() : undefined;

  return (
    <SupportTicketForm
      currentUserId={currentUserId}
      orders={orders}
      initialOrderId={initialOrderId || undefined}
      initialPaymentId={initialPaymentId || undefined}
    />
  );
}

export default NewSupportTicketSection;
