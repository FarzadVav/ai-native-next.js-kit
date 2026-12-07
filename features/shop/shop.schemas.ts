import * as v from "valibot";

export const ShopCurrencySchema = v.picklist(["IRR", "IRT"], "Select a valid currency.");

export const PaymentStatusSchema = v.picklist(
  ["pending", "paid", "failed", "cancelled", "reversed"],
  "Select a valid payment status.",
);

export const OrderStatusSchema = v.picklist(
  ["pending", "paid", "processing", "finished", "failed", "cancelled", "refunded"],
  "Select a valid order status.",
);

export const ShopEntityIdSchema = v.pipe(v.string(), v.trim(), v.minLength(1, "ID is required."));

export const ProductFormSchema = v.pipe(
  v.object({
    title: v.pipe(
      v.string(),
      v.trim(),
      v.minLength(1, "Enter a product title."),
      v.maxLength(255, "Title must be 255 characters or fewer."),
    ),
    description: v.pipe(
      v.string(),
      v.trim(),
      v.maxLength(2000, "Description must be 2000 characters or fewer."),
    ),
    price: v.pipe(
      v.number("Enter a valid price."),
      v.integer("Price must be a whole number."),
      v.minValue(1000, "Price must be at least 1,000."),
    ),
    currency: ShopCurrencySchema,
    isActive: v.boolean(),
  }),
  v.check(
    (input) => input.currency !== "IRR" || input.price >= 10000,
    "IRR price must be at least 10,000 Rials for ZarinPal.",
  ),
);

export const UpdateOrderStatusSchema = v.object({
  orderId: ShopEntityIdSchema,
  status: OrderStatusSchema,
});
