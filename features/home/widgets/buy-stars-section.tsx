import { Suspense } from "react";

import Container from "@/shared/ui/container";
import BuyStarsWorkspace from "./buy-stars-workspace";
import { getSession } from "@/features/user/functions/user.session.function";
import { getUserOrders } from "@/features/shop/functions/shop.get-user-orders.function";

async function BuyStarsDynamicContent() {
  const sessionResult = await getSession();
  const currentUser = sessionResult.success ? sessionResult.data : null;

  let hasPendingOrder = false;

  if (currentUser) {
    const ordersResult = await getUserOrders();
    if (ordersResult.success && ordersResult.data) {
      hasPendingOrder = ordersResult.data.some(
        (item) => item.status === "pending" || item.status === "processing",
      );
    }
  }

  return (
    <BuyStarsWorkspace
      userId={currentUser?.id}
      isAuthenticated={Boolean(currentUser)}
      hasPendingOrder={hasPendingOrder}
    />
  );
}

function BuyStarsSection() {
  return (
    <section
      id="buy-stars"
      aria-label="خرید استارز تلگرام"
      className="relative flex min-h-[calc(100dvh-5rem)] w-full items-center overflow-hidden bg-linear-to-br from-[#0e2238] via-[#15487c] to-[#2388c7] py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(50,171,231,0.38),transparent_45%),radial-gradient(circle_at_85%_80%,rgba(247,193,0,0.22),transparent_42%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:44px_44px] opacity-20"
      />

      <div className="relative z-10 w-full">
        <Container width="desktop" withPadding>
          <Suspense fallback={<BuyStarsWorkspace isAuthenticated={false} />}>
            <BuyStarsDynamicContent />
          </Suspense>
        </Container>
      </div>
    </section>
  );
}

export default BuyStarsSection;
