"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { CreateProductInput, ProductDTO } from "../shop.types";

export async function createProduct(
  input: CreateProductInput,
): Promise<ServerFunctionResult<ProductDTO>> {
  const log = createLogger("shop", "admin");

  try {
    const created = await shopRepository.createProduct(input);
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
