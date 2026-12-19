"use server";

import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { StarsQuoteDTO } from "../shop.types";

export async function getStarsQuote(
  starsAmount = 250,
): Promise<ServerFunctionResult<StarsQuoteDTO>> {
  const log = createLogger("shop", "public");

  try {
    const quote = await shopRepository.getStarsQuote(starsAmount);
    return {
      success: true,
      message: "نرخ لحظه‌ای استارز استعلام شد.",
      data: quote,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(
      error,
      "امکان استعلام قیمت لحظه‌ای استارز وجود ندارد.",
    );
    log.error("Get stars quote action failed", error, { starsAmount });
    return {
      success: false,
      message,
    };
  }
}
