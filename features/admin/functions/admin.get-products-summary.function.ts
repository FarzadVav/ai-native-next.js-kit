"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "@/features/shop/shop.repository";
import { getShopActionErrorMessage } from "@/features/shop/shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminProductsSummaryDTO } from "@/features/shop/shop.types";

export async function getAdminProductsSummary(): Promise<
  ServerFunctionResult<AdminProductsSummaryDTO>
> {
  const log = createLogger("admin", "admin");

  try {
    const summary = await shopRepository.adminGetProductsSummary();
    return {
      success: true,
      message: "خلاصه محصولات با موفقیت دریافت شد",
      data: summary,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان بارگذاری خلاصه محصولات وجود نداشت");
    log.error("Admin get products summary action failed", error);
    return {
      success: false,
      message,
    };
  }
}
