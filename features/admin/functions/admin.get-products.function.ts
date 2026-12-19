"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "@/features/shop/shop.repository";
import { getShopActionErrorMessage } from "@/features/shop/shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { ProductDTO } from "@/features/shop/shop.types";

export async function getAdminProducts(): Promise<ServerFunctionResult<ProductDTO[]>> {
  const log = createLogger("admin", "admin");

  try {
    const products = await shopRepository.adminListProducts();
    return {
      success: true,
      message: "محصولات با موفقیت دریافت شد",
      data: products,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان بارگذاری محصولات وجود نداشت");
    log.error("Admin get products action failed", error);
    return {
      success: false,
      message,
    };
  }
}
