"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "@/features/shop/shop.repository";
import { getShopActionErrorMessage } from "@/features/shop/shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { CreateProductInput, ProductDTO } from "@/features/shop/shop.types";

export async function createProduct(
  input: CreateProductInput,
): Promise<ServerFunctionResult<ProductDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const created = await shopRepository.adminCreateProduct(input);
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidatePath("/shop");

    log.info("Admin create product action completed", { productId: created.id });
    return {
      success: true,
      message: `Product "${created.title}" created successfully`,
      data: created,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "Could not create product");
    log.error("Admin create product action failed", error);
    return {
      success: false,
      message,
    };
  }
}
