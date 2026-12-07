"use server";

import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { ProductDTO } from "../shop.types";

export async function getAdminProductById(
  productId: string,
): Promise<ServerFunctionResult<ProductDTO | null>> {
  const log = createLogger("shop", "admin");

  try {
    const found = await shopRepository.findProductById(productId);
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
