"use client";

import { useState } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { createLogger } from "@/services/logging/logging";
import LoginButton from "@/features/user/widgets/login-button";
import { formatShopPrice } from "../shop.helpers";
import { buyProduct } from "../functions/shop.buy-product.function";
import type { ProductDTO } from "../shop.types";

type ProductCardProps = {
  product: ProductDTO;
  isAuthenticated: boolean;
  userId?: string;
};

function ProductCard({ product, isAuthenticated, userId }: ProductCardProps) {
  const [loading, setLoading] = useState(false);

  const handleBuyNow = async () => {
    const log = createLogger("shop", userId ?? "user");
    setLoading(true);

    try {
      const result = await buyProduct(product.id);

      if (!result.success || !result.data) {
        log.warn("Direct purchase initiation failed", {
          productId: product.id,
          reason: result.message,
        });
        toast.add({
          title: "Payment failed",
          description: result.message,
          type: "error",
        });
        setLoading(false);
        return;
      }

      log.info("Redirecting user to Zarinpal sandbox gateway", {
        orderId: result.data.orderId,
        authority: result.data.authority,
      });

      toast.add({
        title: "Redirecting to ZarinPal",
        description: "Opening payment gateway...",
        type: "info",
      });

      window.location.assign(result.data.paymentUrl);
    } catch (error) {
      log.error("Direct purchase threw an unexpected error", error, {
        productId: product.id,
      });
      toast.add({
        title: "Something went wrong",
        description: "Could not start the payment. Please try again.",
        type: "error",
      });
      setLoading(false);
    }
  };

  return (
    <div className="bg-card gap-space-lg flex flex-col justify-between rounded-2xl border p-6">
      <Flex direction="col" gap="sm">
        <Text variant="title">{product.title}</Text>
        <Text variant="sub-text" className="text-sm leading-relaxed">
          {product.description || "Simple digital package with direct checkout."}
        </Text>
      </Flex>

      <Flex className="w-full pt-2" alignItems="center" justifyBetween="space-between" wrap="wrap">
        <Text className="text-lg font-semibold">
          {formatShopPrice(product.price, product.currency)}
        </Text>

        {isAuthenticated ? (
          <Button type="button" disabled={loading} onClick={handleBuyNow}>
            {loading ? "Redirecting..." : "Buy Now"}
          </Button>
        ) : (
          <LoginButton>Sign in to Buy</LoginButton>
        )}
      </Flex>
    </div>
  );
}

export default ProductCard;
