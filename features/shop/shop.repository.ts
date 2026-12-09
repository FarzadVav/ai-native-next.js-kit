import * as v from "valibot";
import { and, asc, count, desc, eq, sql } from "drizzle-orm";

import { db } from "@/services/db/db";
import { user } from "@/features/user/user.table";
import { createLogger } from "@/services/logging/logging";
import { zarinpalService } from "@/services/payment/zarinpal";
import { userRepository } from "@/features/user/user.repository";
import { order, payment, product } from "./shop.table";
import { getShopActionErrorMessage, resolveAppBaseUrl } from "./shop.helpers";
import { ProductFormSchema, ShopEntityIdSchema, UpdateOrderStatusSchema } from "./shop.schemas";
import type {
  AdminOrderDTO,
  AdminOrdersSummaryDTO,
  AdminProductsSummaryDTO,
  CreateProductInput,
  DirectPurchaseResult,
  OrderDTO,
  OrderPaymentDTO,
  OrderStatus,
  ProductDTO,
  ShopCurrency,
  UpdateProductInput,
  UserOrdersSummaryDTO,
  VerifyPaymentCallbackInput,
  VerifyPaymentCallbackResult,
} from "./shop.types";

const productSelectColumns = {
  id: product.id,
  title: product.title,
  description: product.description,
  price: product.price,
  currency: product.currency,
  isActive: product.isActive,
  createdAt: product.createdAt,
  updatedAt: product.updatedAt,
};

function toOrderPaymentDTO(row: typeof payment.$inferSelect): OrderPaymentDTO {
  return {
    id: row.id,
    amount: row.amount,
    currency: row.currency,
    status: row.status,
    authority: row.authority,
    paymentUrl: row.paymentUrl,
    refId: row.refId,
    cardPan: row.cardPan,
    fee: row.fee,
    feeType: row.feeType,
    gatewayMessage: row.gatewayMessage,
    verifiedAt: row.verifiedAt,
    createdAt: row.createdAt,
  };
}

function toOrderDTO(
  orderRow: typeof order.$inferSelect,
  paymentRow: typeof payment.$inferSelect,
): OrderDTO {
  return {
    id: orderRow.id,
    userId: orderRow.userId,
    productId: orderRow.productId,
    productTitle: orderRow.productTitle,
    amount: orderRow.amount,
    currency: orderRow.currency,
    status: orderRow.status,
    createdAt: orderRow.createdAt,
    updatedAt: orderRow.updatedAt,
    payment: toOrderPaymentDTO(paymentRow),
  };
}

export interface IShopRepository {
  listActiveProducts(): Promise<ProductDTO[]>;
  listAllProducts(): Promise<ProductDTO[]>;
  getProductsSummary(): Promise<AdminProductsSummaryDTO>;
  findProductById(productId: string): Promise<ProductDTO | null>;
  createProduct(input: CreateProductInput): Promise<ProductDTO>;
  updateProduct(input: UpdateProductInput): Promise<ProductDTO>;
  deleteProduct(productId: string): Promise<void>;
  createPaymentAndOrder(productId: string): Promise<DirectPurchaseResult>;
  verifyPaymentCallback(input: VerifyPaymentCallbackInput): Promise<VerifyPaymentCallbackResult>;
  recheckOrderPayment(orderId: string): Promise<OrderDTO>;
  listUserOrders(): Promise<OrderDTO[]>;
  getUserOrdersSummary(): Promise<UserOrdersSummaryDTO>;
  listAllOrders(): Promise<AdminOrderDTO[]>;
  getAdminOrdersSummary(): Promise<AdminOrdersSummaryDTO>;
  updateOrderStatus(orderId: string, status: OrderStatus): Promise<AdminOrderDTO>;
}

export class ShopRepository implements IShopRepository {
  public async listActiveProducts(): Promise<ProductDTO[]> {
    const log = createLogger("shop", "public");

    const records = await db
      .select(productSelectColumns)
      .from(product)
      .where(eq(product.isActive, true))
      .orderBy(asc(product.price), desc(product.createdAt));

    log.debug("Listed active shop products", { count: records.length });
    return records;
  }

  public async listAllProducts(): Promise<ProductDTO[]> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("shop", session.user);

    const records = await db
      .select(productSelectColumns)
      .from(product)
      .orderBy(desc(product.createdAt));

    log.debug("Admin listed all products", { count: records.length });
    return records;
  }

  public async getProductsSummary(): Promise<AdminProductsSummaryDTO> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("shop", session.user);

    const [row] = await db
      .select({
        totalProducts: count(),
        activeProducts: sql<number>`count(*) filter (where ${product.isActive} = true)::int`,
        inactiveProducts: sql<number>`count(*) filter (where ${product.isActive} = false)::int`,
      })
      .from(product);

    const summary: AdminProductsSummaryDTO = {
      totalProducts: Number(row?.totalProducts ?? 0),
      activeProducts: Number(row?.activeProducts ?? 0),
      inactiveProducts: Number(row?.inactiveProducts ?? 0),
    };

    log.debug("Admin retrieved products summary", summary);
    return summary;
  }

  public async findProductById(productId: string): Promise<ProductDTO | null> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("shop", session.user);
    const parsedId = v.parse(ShopEntityIdSchema, productId);

    const [record] = await db
      .select(productSelectColumns)
      .from(product)
      .where(eq(product.id, parsedId))
      .limit(1);

    log.debug("Admin looked up product by id", { productId: parsedId, found: Boolean(record) });
    return record ?? null;
  }

  public async createProduct(input: CreateProductInput): Promise<ProductDTO> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("shop", session.user);
    const parsed = v.parse(ProductFormSchema, input);

    const [created] = await db
      .insert(product)
      .values({
        id: crypto.randomUUID(),
        title: parsed.title,
        description: parsed.description,
        price: parsed.price,
        currency: parsed.currency,
        isActive: parsed.isActive,
      })
      .returning(productSelectColumns);

    log.info("Admin created product", { productId: created.id, title: created.title });
    return created;
  }

  public async updateProduct(input: UpdateProductInput): Promise<ProductDTO> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("shop", session.user);

    const parsedId = v.parse(ShopEntityIdSchema, input.id);
    const parsed = v.parse(ProductFormSchema, {
      title: input.title,
      description: input.description,
      price: input.price,
      currency: input.currency,
      isActive: input.isActive,
    });

    const [updated] = await db
      .update(product)
      .set({
        title: parsed.title,
        description: parsed.description,
        price: parsed.price,
        currency: parsed.currency,
        isActive: parsed.isActive,
      })
      .where(eq(product.id, parsedId))
      .returning(productSelectColumns);

    if (!updated) {
      log.warn("Admin update target product not found", { productId: parsedId });
      throw new Error("Product not found.");
    }

    log.info("Admin updated product", { productId: updated.id, title: updated.title });
    return updated;
  }

  public async deleteProduct(productId: string): Promise<void> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("shop", session.user);
    const parsedId = v.parse(ShopEntityIdSchema, productId);

    const [deleted] = await db
      .delete(product)
      .where(eq(product.id, parsedId))
      .returning({ id: product.id });

    if (!deleted) {
      log.warn("Admin delete target product not found", { productId: parsedId });
      throw new Error("Product not found.");
    }

    log.info("Admin deleted product", { productId: deleted.id });
  }

  public async createPaymentAndOrder(productId: string): Promise<DirectPurchaseResult> {
    const session = await userRepository.verifySession();
    const log = createLogger("shop", session.user);
    const parsedProductId = v.parse(ShopEntityIdSchema, productId);

    const [foundProduct] = await db
      .select(productSelectColumns)
      .from(product)
      .where(and(eq(product.id, parsedProductId), eq(product.isActive, true)))
      .limit(1);

    if (!foundProduct) {
      log.warn("Purchase requested for missing or inactive product", {
        productId: parsedProductId,
      });
      throw new Error("Product not found or currently unavailable.");
    }

    const callbackUrl = `${resolveAppBaseUrl()}/shop/callback`;
    const paymentId = crypto.randomUUID();
    const orderId = crypto.randomUUID();

    const gatewayResult = await zarinpalService.requestPayment({
      amount: foundProduct.price,
      currency: foundProduct.currency,
      callbackUrl,
      description: `Purchase: ${foundProduct.title}`,
      metadata: {
        mobile: session.user.phoneNumber ?? undefined,
        order_id: orderId,
      },
    });

    await db.transaction(async (tx) => {
      await tx.insert(payment).values({
        id: paymentId,
        userId: session.user.id,
        productId: foundProduct.id,
        amount: foundProduct.price,
        currency: foundProduct.currency,
        status: "pending",
        authority: gatewayResult.authority,
        paymentUrl: gatewayResult.paymentUrl,
        fee: gatewayResult.fee,
        feeType: gatewayResult.feeType,
        gatewayMessage: gatewayResult.message,
      });

      await tx.insert(order).values({
        id: orderId,
        userId: session.user.id,
        productId: foundProduct.id,
        paymentId,
        productTitle: foundProduct.title,
        amount: foundProduct.price,
        currency: foundProduct.currency,
        status: "pending",
      });
    });

    log.info("Payment and order created for direct purchase", {
      orderId,
      paymentId,
      productId: foundProduct.id,
      authority: gatewayResult.authority,
    });

    return {
      orderId,
      paymentId,
      authority: gatewayResult.authority,
      paymentUrl: gatewayResult.paymentUrl,
    };
  }

  public async verifyPaymentCallback(
    input: VerifyPaymentCallbackInput,
  ): Promise<VerifyPaymentCallbackResult> {
    const session = await userRepository.verifySession();
    const log = createLogger("shop", session.user);

    const parsedCallback = zarinpalService.parseCallbackParams({
      Authority: input.authority ?? undefined,
      Status: input.status ?? undefined,
    });

    if (!parsedCallback.authority) {
      throw new Error("Missing payment authority in callback.");
    }

    const [record] = await db
      .select({
        order,
        payment,
      })
      .from(payment)
      .innerJoin(order, eq(order.paymentId, payment.id))
      .where(eq(payment.authority, parsedCallback.authority))
      .limit(1);

    if (!record) {
      log.warn("Payment callback could not find matching payment", {
        authority: parsedCallback.authority,
      });
      throw new Error("Payment record not found.");
    }

    if (record.payment.userId !== session.user.id && session.user.role !== "admin") {
      log.warn("Unauthorized payment callback access", {
        orderId: record.order.id,
        paymentId: record.payment.id,
      });
      throw new Error("Forbidden");
    }

    if (record.payment.status === "paid") {
      return {
        order: toOrderDTO(record.order, record.payment),
        outcome: "already_paid",
        message: "Payment has already been verified.",
      };
    }

    if (record.payment.status === "reversed") {
      return {
        order: toOrderDTO(record.order, record.payment),
        outcome: "failed",
        message: "This payment has been reversed.",
      };
    }

    if (!parsedCallback.isSuccess) {
      const cancelledMessage = "Payment was cancelled before completion.";
      const { updatedOrder, updatedPayment } = await db.transaction(async (tx) => {
        const [nextPayment] = await tx
          .update(payment)
          .set({
            status: "cancelled",
            gatewayMessage: cancelledMessage,
          })
          .where(eq(payment.id, record.payment.id))
          .returning();

        const [nextOrder] = await tx
          .update(order)
          .set({ status: "cancelled" })
          .where(eq(order.id, record.order.id))
          .returning();

        return { updatedOrder: nextOrder, updatedPayment: nextPayment };
      });

      log.info("Payment cancelled at gateway callback", {
        orderId: updatedOrder.id,
        paymentId: updatedPayment.id,
        authority: parsedCallback.authority,
      });

      return {
        order: toOrderDTO(updatedOrder, updatedPayment),
        outcome: "cancelled",
        message: cancelledMessage,
      };
    }

    return this.verifyWithGateway(record.order, record.payment);
  }

  public async recheckOrderPayment(orderId: string): Promise<OrderDTO> {
    const session = await userRepository.verifySession();
    const log = createLogger("shop", session.user);
    const parsedOrderId = v.parse(ShopEntityIdSchema, orderId);

    const [record] = await db
      .select({ order, payment })
      .from(order)
      .innerJoin(payment, eq(order.paymentId, payment.id))
      .where(eq(order.id, parsedOrderId))
      .limit(1);

    if (!record) {
      throw new Error("Order not found.");
    }

    if (record.order.userId !== session.user.id && session.user.role !== "admin") {
      throw new Error("Forbidden");
    }

    if (record.payment.status !== "pending" || !record.payment.authority) {
      return toOrderDTO(record.order, record.payment);
    }

    try {
      const inquiry = await zarinpalService.inquiryPayment(record.payment.authority);
      log.debug("Inquired pending payment status", {
        orderId: record.order.id,
        gatewayStatus: inquiry.status,
      });

      if (inquiry.status === "IN_BANK") {
        return toOrderDTO(record.order, record.payment);
      }

      if (inquiry.status === "FAILED") {
        const [nextPayment] = await db
          .update(payment)
          .set({ status: "failed", gatewayMessage: inquiry.message })
          .where(eq(payment.id, record.payment.id))
          .returning();
        const [nextOrder] = await db
          .update(order)
          .set({ status: "failed" })
          .where(eq(order.id, record.order.id))
          .returning();
        return toOrderDTO(nextOrder, nextPayment);
      }

      if (inquiry.status === "REVERSED") {
        const [nextPayment] = await db
          .update(payment)
          .set({ status: "reversed", gatewayMessage: inquiry.message })
          .where(eq(payment.id, record.payment.id))
          .returning();
        const [nextOrder] = await db
          .update(order)
          .set({ status: "refunded" })
          .where(eq(order.id, record.order.id))
          .returning();
        return toOrderDTO(nextOrder, nextPayment);
      }
    } catch {
      // Sandbox may not support inquiry on all authorities; fall through to verifyPayment.
    }

    const result = await this.verifyWithGateway(record.order, record.payment);
    return result.order;
  }

  public async listUserOrders(): Promise<OrderDTO[]> {
    const session = await userRepository.verifySession();
    const log = createLogger("shop", session.user);

    const rows = await db
      .select({ order, payment })
      .from(order)
      .innerJoin(payment, eq(order.paymentId, payment.id))
      .where(eq(order.userId, session.user.id))
      .orderBy(desc(order.createdAt));

    log.debug("Listed user orders", { count: rows.length });
    return rows.map((row) => toOrderDTO(row.order, row.payment));
  }

  public async getUserOrdersSummary(): Promise<UserOrdersSummaryDTO> {
    const session = await userRepository.verifySession();
    const log = createLogger("shop", session.user);

    const [countsRow] = await db
      .select({
        totalOrders: count(),
        pendingOrders: sql<number>`count(*) filter (where ${order.status} = 'pending')::int`,
        activeOrders: sql<number>`count(*) filter (where ${order.status} in ('paid', 'processing'))::int`,
        finishedOrders: sql<number>`count(*) filter (where ${order.status} = 'finished')::int`,
      })
      .from(order)
      .where(eq(order.userId, session.user.id));

    const spentRows = await db
      .select({
        currency: order.currency,
        totalAmount: sql<number>`coalesce(sum(${order.amount}), 0)::int`,
      })
      .from(order)
      .where(
        and(
          eq(order.userId, session.user.id),
          sql`${order.status} in ('paid', 'processing', 'finished')`,
        ),
      )
      .groupBy(order.currency);

    const [latestRow] = await db
      .select({ order, payment })
      .from(order)
      .innerJoin(payment, eq(order.paymentId, payment.id))
      .where(eq(order.userId, session.user.id))
      .orderBy(desc(order.createdAt))
      .limit(1);

    const spentByCurrency: Record<ShopCurrency, number> = {
      IRR: 0,
      IRT: 0,
    };

    for (const row of spentRows) {
      spentByCurrency[row.currency] = Number(row.totalAmount ?? 0);
    }

    const summary: UserOrdersSummaryDTO = {
      totalOrders: Number(countsRow?.totalOrders ?? 0),
      pendingOrders: Number(countsRow?.pendingOrders ?? 0),
      activeOrders: Number(countsRow?.activeOrders ?? 0),
      finishedOrders: Number(countsRow?.finishedOrders ?? 0),
      spentByCurrency,
      latestOrder: latestRow ? toOrderDTO(latestRow.order, latestRow.payment) : null,
    };

    log.debug("Retrieved user orders summary", { totalOrders: summary.totalOrders });
    return summary;
  }

  public async listAllOrders(): Promise<AdminOrderDTO[]> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("shop", session.user);

    const rows = await db
      .select({
        order,
        payment,
        user: {
          id: user.id,
          name: user.name,
          phoneNumber: user.phoneNumber,
          email: user.email,
        },
      })
      .from(order)
      .innerJoin(payment, eq(order.paymentId, payment.id))
      .innerJoin(user, eq(order.userId, user.id))
      .orderBy(desc(order.createdAt));

    log.debug("Admin listed all orders", { count: rows.length });
    return rows.map((row) => ({
      ...toOrderDTO(row.order, row.payment),
      user: row.user,
    }));
  }

  public async getAdminOrdersSummary(): Promise<AdminOrdersSummaryDTO> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("shop", session.user);

    const [countsRow] = await db
      .select({
        totalOrders: count(),
        pendingOrders: sql<number>`count(*) filter (where ${order.status} = 'pending')::int`,
        paidOrProcessingOrders: sql<number>`count(*) filter (where ${order.status} in ('paid', 'processing'))::int`,
        finishedOrders: sql<number>`count(*) filter (where ${order.status} = 'finished')::int`,
        issueOrders: sql<number>`count(*) filter (where ${order.status} in ('failed', 'cancelled', 'refunded'))::int`,
      })
      .from(order);

    const revenueRows = await db
      .select({
        currency: order.currency,
        totalAmount: sql<number>`coalesce(sum(${order.amount}), 0)::int`,
      })
      .from(order)
      .where(sql`${order.status} in ('paid', 'processing', 'finished')`)
      .groupBy(order.currency);

    const revenueByCurrency: Record<ShopCurrency, number> = {
      IRR: 0,
      IRT: 0,
    };

    for (const row of revenueRows) {
      revenueByCurrency[row.currency] = Number(row.totalAmount ?? 0);
    }

    const summary: AdminOrdersSummaryDTO = {
      totalOrders: Number(countsRow?.totalOrders ?? 0),
      pendingOrders: Number(countsRow?.pendingOrders ?? 0),
      paidOrProcessingOrders: Number(countsRow?.paidOrProcessingOrders ?? 0),
      finishedOrders: Number(countsRow?.finishedOrders ?? 0),
      issueOrders: Number(countsRow?.issueOrders ?? 0),
      revenueByCurrency,
    };

    log.debug("Admin retrieved orders summary", { totalOrders: summary.totalOrders });
    return summary;
  }

  public async updateOrderStatus(orderId: string, status: OrderStatus): Promise<AdminOrderDTO> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("shop", session.user);
    const parsed = v.parse(UpdateOrderStatusSchema, { orderId, status });

    const [existing] = await db
      .select({
        order,
        payment,
        user: {
          id: user.id,
          name: user.name,
          phoneNumber: user.phoneNumber,
          email: user.email,
        },
      })
      .from(order)
      .innerJoin(payment, eq(order.paymentId, payment.id))
      .innerJoin(user, eq(order.userId, user.id))
      .where(eq(order.id, parsed.orderId))
      .limit(1);

    if (!existing) {
      log.warn("Admin order status update target not found", { orderId: parsed.orderId });
      throw new Error("Order not found.");
    }

    const { updatedOrder, updatedPayment } = await db.transaction(async (tx) => {
      const [nextOrder] = await tx
        .update(order)
        .set({ status: parsed.status })
        .where(eq(order.id, existing.order.id))
        .returning();

      let nextPayment = existing.payment;
      if (parsed.status === "refunded" && existing.payment.status === "paid") {
        const [reversedPayment] = await tx
          .update(payment)
          .set({ status: "reversed" })
          .where(eq(payment.id, existing.payment.id))
          .returning();
        nextPayment = reversedPayment;
      }

      return { updatedOrder: nextOrder, updatedPayment: nextPayment };
    });

    log.info("Admin updated order status", {
      orderId: updatedOrder.id,
      status: updatedOrder.status,
    });

    return {
      ...toOrderDTO(updatedOrder, updatedPayment),
      user: existing.user,
    };
  }

  private async verifyWithGateway(
    orderRow: typeof order.$inferSelect,
    paymentRow: typeof payment.$inferSelect,
  ): Promise<VerifyPaymentCallbackResult> {
    const log = createLogger("shop", orderRow.userId);
    const authority = paymentRow.authority;

    if (!authority) {
      throw new Error("Payment authority is missing.");
    }

    try {
      const verifyResult = await zarinpalService.verifyPayment({
        amount: paymentRow.amount,
        authority,
      });

      const nextOrderStatus: OrderStatus =
        orderRow.status === "processing" || orderRow.status === "finished"
          ? orderRow.status
          : "paid";

      const { updatedOrder, updatedPayment } = await db.transaction(async (tx) => {
        const [nextPayment] = await tx
          .update(payment)
          .set({
            status: "paid",
            refId: String(verifyResult.refId),
            cardPan: verifyResult.cardPan,
            cardHash: verifyResult.cardHash,
            fee: verifyResult.fee,
            feeType: verifyResult.feeType,
            gatewayMessage: verifyResult.message,
            verifiedAt: new Date(),
          })
          .where(eq(payment.id, paymentRow.id))
          .returning();

        const [nextOrder] = await tx
          .update(order)
          .set({ status: nextOrderStatus })
          .where(eq(order.id, orderRow.id))
          .returning();

        return { updatedOrder: nextOrder, updatedPayment: nextPayment };
      });

      log.info("Zarinpal payment verified and order marked paid", {
        orderId: updatedOrder.id,
        paymentId: updatedPayment.id,
        refId: verifyResult.refId,
      });

      return {
        order: toOrderDTO(updatedOrder, updatedPayment),
        outcome: verifyResult.alreadyVerified ? "already_paid" : "paid",
        message: verifyResult.alreadyVerified
          ? "Payment was already verified."
          : "Payment verified successfully.",
      };
    } catch (error) {
      const errorMessage = getShopActionErrorMessage(error, "Payment verification failed.");

      const { updatedOrder, updatedPayment } = await db.transaction(async (tx) => {
        const [nextPayment] = await tx
          .update(payment)
          .set({
            status: "failed",
            gatewayMessage: errorMessage,
          })
          .where(eq(payment.id, paymentRow.id))
          .returning();

        const [nextOrder] = await tx
          .update(order)
          .set({ status: "failed" })
          .where(eq(order.id, orderRow.id))
          .returning();

        return { updatedOrder: nextOrder, updatedPayment: nextPayment };
      });

      log.warn("Zarinpal payment verification failed", {
        orderId: updatedOrder.id,
        paymentId: updatedPayment.id,
        reason: errorMessage,
      });

      return {
        order: toOrderDTO(updatedOrder, updatedPayment),
        outcome: "failed",
        message: errorMessage,
      };
    }
  }
}

export const shopRepository = new ShopRepository();
