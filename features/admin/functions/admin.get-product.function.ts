"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "@/features/shop/shop.repository";
import { getShopActionErrorMessage } from "@/features/shop/shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { ProductDTO } from "@/features/shop/shop.types";

export async function getAdminProductById(
  productId: string,
): Promise<ServerFunctionResult<ProductDTO | null>> {
  const log = createLogger("admin", "admin");

  try {
    const found = await shopRepository.adminFindProductById(productId);
    return {
      success: true,
      message: found ? "Product retrieved successfully" : "Product not found",
      data: found,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "Could not load product");
    log.error("Admin get product action failed", error, { productId });
    return {
      success: false,
      message,
    };
  }
}
