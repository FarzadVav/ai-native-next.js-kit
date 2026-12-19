"use server";

import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { ProductDTO } from "../shop.types";

export async function getActiveProducts(): Promise<ServerFunctionResult<ProductDTO[]>> {
  const log = createLogger("shop", "public");

  try {
    const products = await shopRepository.listActiveProducts();
    return {
      success: true,
      message: "محصولات با موفقیت دریافت شد",
      data: products,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان بارگذاری محصولات وجود نداشت");
    log.error("Get active products action failed", error);
    return {
      success: false,
      message,
    };
  }
}
