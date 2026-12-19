"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { DirectPurchaseResult } from "../shop.types";

export async function buyProduct(
  productId: string,
): Promise<ServerFunctionResult<DirectPurchaseResult>> {
  const log = createLogger("shop", "user");

  try {
    const result = await shopRepository.createPaymentAndOrder(productId);
    revalidatePath("/");
    revalidatePath("/user");
    revalidatePath("/user/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    log.info("Direct purchase initiated", {
      orderId: result.orderId,
      paymentId: result.paymentId,
    });

    return {
      success: true,
      message: "در حال انتقال به درگاه پرداخت...",
      data: result,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان شروع فرآیند پرداخت وجود نداشت");
    log.error("Direct purchase action failed", error, { productId });
    return {
      success: false,
      message,
    };
  }
}
