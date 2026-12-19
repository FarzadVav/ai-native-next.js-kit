"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "@/features/shop/shop.repository";
import { getShopActionErrorMessage } from "@/features/shop/shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function deleteProduct(productId: string): Promise<ServerFunctionResult<void>> {
  const log = createLogger("admin", "admin");

  try {
    await shopRepository.adminDeleteProduct(productId);
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidatePath("/shop");

    log.info("Admin delete product action completed", { productId });
    return {
      success: true,
      message: "محصول با موفقیت حذف شد",
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان حذف محصول وجود نداشت");
    log.error("Admin delete product action failed", error, { productId });
    return {
      success: false,
      message,
    };
  }
}
