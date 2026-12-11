"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "@/features/shop/shop.repository";
import { getShopActionErrorMessage } from "@/features/shop/shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { ProductDTO, UpdateProductInput } from "@/features/shop/shop.types";

export async function updateProduct(
  input: UpdateProductInput,
): Promise<ServerFunctionResult<ProductDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const updated = await shopRepository.adminUpdateProduct(input);
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidatePath("/shop");

    log.info("Admin update product action completed", { productId: updated.id });
    return {
      success: true,
      message: `Product "${updated.title}" updated successfully`,
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "Could not update product");
    log.error("Admin update product action failed", error, { productId: input.id });
    return {
      success: false,
      message,
    };
  }
}
