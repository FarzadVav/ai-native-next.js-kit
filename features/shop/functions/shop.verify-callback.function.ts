"use server";

import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { VerifyPaymentCallbackInput, VerifyPaymentCallbackResult } from "../shop.types";

export async function verifyPaymentCallback(
  input: VerifyPaymentCallbackInput,
): Promise<ServerFunctionResult<VerifyPaymentCallbackResult>> {
  const log = createLogger("shop", "user");

  try {
    const result = await shopRepository.verifyPaymentCallback(input);

    return {
      success: true,
      message: result.message,
      data: result,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان تایید پرداخت وجود نداشت");
    log.error("Verify payment callback action failed", error);
    return {
      success: false,
      message,
    };
  }
}
