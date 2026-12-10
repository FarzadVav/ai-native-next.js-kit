"use client";

import { useState } from "react";

import Text from "@/shared/ui/text";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import type { ProductDTO } from "../shop.types";
import { formatShopPrice } from "../shop.helpers";
import { createLogger } from "@/services/logging/logging";
import LoginButton from "@/features/user/widgets/login-button";
import { buyProduct } from "../functions/shop.buy-product.function";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";

type ProductCardProps = {
  userId?: string;
  product: ProductDTO;
  isAuthenticated: boolean;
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
    <Card className="justify-between">
      <CardHeader>
        <CardTitle>{product.title}</CardTitle>
        <CardDescription className="leading-relaxed">
          {product.description || "Simple digital package with direct checkout."}
        </CardDescription>
      </CardHeader>

      <CardFooter className="gap-space-md flex-wrap justify-between">
        <Text variant="title">{formatShopPrice(product.price, product.currency)}</Text>

        {isAuthenticated ? (
          <Button type="button" disabled={loading} onClick={handleBuyNow}>
            {loading ? "Redirecting..." : "Buy Now"}
          </Button>
        ) : (
          <LoginButton>Sign in to Buy</LoginButton>
        )}
      </CardFooter>
    </Card>
  );
}

export default ProductCard;
