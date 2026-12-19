"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { ConfirmStarsPurchaseInput, DirectPurchaseResult } from "../shop.types";

export async function confirmStarsPurchase(
  input: ConfirmStarsPurchaseInput,
): Promise<ServerFunctionResult<DirectPurchaseResult>> {
  const log = createLogger("shop", "user");

  try {
    const result = await shopRepository.createStarsPaymentAndOrder(input);
    revalidatePath("/");
    revalidatePath("/user");
    revalidatePath("/user/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    log.info("Stars purchase confirmed and order created", {
      orderId: result.orderId,
      paymentId: result.paymentId,
    });

    return {
      success: true,
      message: "سفارش ثبت شد. در حال انتقال به درگاه پرداخت زرین‌پال...",
      data: result,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(
      error,
      "امکان ثبت سفارش و اتصال به درگاه پرداخت وجود ندارد.",
    );
    log.error("Confirm stars purchase action failed", error, {
      starsAmount: input.starsAmount,
      telegramUsername: input.telegramUsername,
    });
    return {
      success: false,
      message,
    };
  }
}
