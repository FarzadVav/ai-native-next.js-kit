import { Suspense } from "react";

import Container from "@/shared/ui/container";
import BuyStarsWorkspace, { type ActiveOrderSummary } from "./buy-stars-workspace";
import { STAR_PRICE_IRT } from "../home.data";
import { getSession } from "@/features/user/functions/user.session.function";
import { getStarsQuote } from "@/features/shop/functions/shop.get-stars-quote.function";
import { getActiveQueueOrder } from "@/features/shop/functions/shop.get-active-order.function";

async function BuyStarsDynamicContent() {
  const [sessionResult, quoteResult] = await Promise.all([getSession(), getStarsQuote(250)]);
  const currentUser = sessionResult.success ? sessionResult.data : null;
  const initialQuote = quoteResult.success && quoteResult.data ? quoteResult.data : null;

  let activeOrder: ActiveOrderSummary | null = null;

  if (currentUser && !currentUser.isBlocked) {
    const activeResult = await getActiveQueueOrder();
    if (activeResult.success && activeResult.data) {
      const item = activeResult.data;
      activeOrder = {
        id: item.id,
        productTitle: item.productTitle,
        amount: item.amount,
        currency: item.currency,
        status: item.status,
        paymentStatus: item.payment.status,
        paymentUrl: item.payment.paymentUrl,
      };
    }
  }

  return (
    <BuyStarsWorkspace
      userId={currentUser?.id}
      isAuthenticated={Boolean(currentUser)}
      isBlocked={Boolean(currentUser?.isBlocked)}
      activeOrder={activeOrder}
      initialUnitPriceIrt={initialQuote?.unitPriceIrt ?? STAR_PRICE_IRT}
      initialUsdRateIrt={initialQuote?.usdRateIrt}
    />
  );
}

function BuyStarsSection() {
  return (
    <section
      id="buy-stars"
      aria-label="خرید استارز تلگرام"
      className="mobile:py-16 mobile:min-h-[calc(100dvh-5rem)] relative flex min-h-[calc(100dvh-4rem)] w-full items-center overflow-hidden bg-linear-to-br from-[#0e2238] via-[#15487c] to-[#2388c7] py-10"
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
          <Suspense
            fallback={
              <BuyStarsWorkspace isAuthenticated={false} initialUnitPriceIrt={STAR_PRICE_IRT} />
            }
          >
            <BuyStarsDynamicContent />
          </Suspense>
        </Container>
      </div>
    </section>
  );
}

export default BuyStarsSection;
