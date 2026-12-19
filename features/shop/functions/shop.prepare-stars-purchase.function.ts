"use server";

import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { PrepareStarsPurchaseInput, PrepareStarsPurchaseResult } from "../shop.types";

export async function prepareStarsPurchase(
  input: PrepareStarsPurchaseInput,
): Promise<ServerFunctionResult<PrepareStarsPurchaseResult>> {
  const log = createLogger("shop", "user");

  try {
    const result = await shopRepository.prepareStarsPurchase(input);
    return {
      success: true,
      message: "استعلام قیمت لحظه‌ای و اطلاعات حساب تلگرام با موفقیت انجام شد.",
      data: result,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(
      error,
      "امکان بررسی سفارش و استعلام حساب تلگرام وجود ندارد.",
    );
    log.warn("Prepare stars purchase action failed", {
      starsAmount: input.starsAmount,
      telegramUsername: input.telegramUsername,
      reason: message,
    });
    return {
      success: false,
      message,
    };
  }
}
