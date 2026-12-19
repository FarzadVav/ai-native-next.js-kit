import * as v from "valibot";
import { and, asc, count, desc, eq, inArray, ne, sql } from "drizzle-orm";

import { db } from "@/services/db/db";
import { user } from "@/features/user/user.table";
import { createLogger, type AppLogger } from "@/services/logging/logging";
import { ZarinpalError, zarinpalService } from "@/services/payment/zarinpal";
import { starsPricingService } from "@/services/pricing/stars-pricing";
import { telegramMtprotoService } from "@/services/telegram/mtproto";
import { userRepository } from "@/features/user/user.repository";
import type { UserSession } from "@/features/user/user.types";
import { order, payment, product } from "./shop.table";
import {
  ACTIVE_QUEUE_ORDER_STATUSES,
  getShopActionErrorMessage,
  resolveAppBaseUrl,
} from "./shop.helpers";
import {
  ConfirmStarsPurchaseSchema,
  ProductFormSchema,
  ShopEntityIdSchema,
  StarsAmountSchema,
  StarsPurchaseInputSchema,
  StarsPurchaseKycSchema,
  UpdateOrderStatusSchema,
} from "./shop.schemas";
import type {
  AdminOrderDTO,
  AdminOrdersSummaryDTO,
  AdminProductsSummaryDTO,
  ConfirmStarsPurchaseInput,
  CreateProductInput,
  DirectPurchaseResult,
  OrderDTO,
  OrderPaymentDTO,
  OrderStatus,
  PrepareStarsPurchaseInput,
  PrepareStarsPurchaseResult,
  ProductDTO,
  ShopCurrency,
  StarsQuoteDTO,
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

const orderUserSelectColumns = {
  id: user.id,
  name: user.name,
  phoneNumber: user.phoneNumber,
  email: user.email,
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
    starsAmount: orderRow.starsAmount ?? null,
    telegramUsername: orderRow.telegramUsername ?? null,
    telegramUserId: orderRow.telegramUserId ?? null,
    telegramDisplayName: orderRow.telegramDisplayName ?? null,
    usdRateIrt: orderRow.usdRateIrt ?? null,
    unitPriceIrt: orderRow.unitPriceIrt ?? null,
    buyerFirstName: orderRow.buyerFirstName ?? null,
    buyerLastName: orderRow.buyerLastName ?? null,
    buyerNationalCode: orderRow.buyerNationalCode ?? null,
    createdAt: orderRow.createdAt,
    updatedAt: orderRow.updatedAt,
    payment: toOrderPaymentDTO(paymentRow),
  };
}

export interface IShopRepository {
  listActiveProducts(): Promise<ProductDTO[]>;
  getStarsQuote(starsAmount: number): Promise<StarsQuoteDTO>;
  hasActiveQueueOrder(userId: string): Promise<boolean>;
  getActiveQueueOrder(): Promise<OrderDTO | null>;
  prepareStarsPurchase(input: PrepareStarsPurchaseInput): Promise<PrepareStarsPurchaseResult>;
  createStarsPaymentAndOrder(input: ConfirmStarsPurchaseInput): Promise<DirectPurchaseResult>;
  createPaymentAndOrder(productId: string): Promise<DirectPurchaseResult>;
  verifyPaymentCallback(input: VerifyPaymentCallbackInput): Promise<VerifyPaymentCallbackResult>;
  recheckOrderPayment(orderId: string): Promise<OrderDTO>;
  cancelPendingOrder(orderId: string): Promise<OrderDTO>;
  listUserOrders(): Promise<OrderDTO[]>;
  getUserOrdersSummary(): Promise<UserOrdersSummaryDTO>;

  // Admin shop management
  adminListProducts(): Promise<ProductDTO[]>;
  adminGetProductsSummary(): Promise<AdminProductsSummaryDTO>;
  adminFindProductById(productId: string): Promise<ProductDTO | null>;
  adminCreateProduct(input: CreateProductInput): Promise<ProductDTO>;
  adminUpdateProduct(input: UpdateProductInput): Promise<ProductDTO>;
  adminDeleteProduct(productId: string): Promise<void>;
  adminListOrders(): Promise<AdminOrderDTO[]>;
  adminGetOrdersSummary(): Promise<AdminOrdersSummaryDTO>;
  adminUpdateOrderStatus(orderId: string, status: OrderStatus): Promise<AdminOrderDTO>;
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

  public async adminListProducts(): Promise<ProductDTO[]> {
    const { log } = await this.requireAdminContext();

    const records = await db
      .select(productSelectColumns)
      .from(product)
      .orderBy(desc(product.createdAt));

    log.debug("Admin listed all products", { count: records.length });
    return records;
  }

  public async adminGetProductsSummary(): Promise<AdminProductsSummaryDTO> {
    const { log } = await this.requireAdminContext();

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

  public async adminFindProductById(productId: string): Promise<ProductDTO | null> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(ShopEntityIdSchema, productId);

    const [record] = await db
      .select(productSelectColumns)
      .from(product)
      .where(eq(product.id, parsedId))
      .limit(1);

    log.debug("Admin looked up product by id", { productId: parsedId, found: Boolean(record) });
    return record ?? null;
  }

  public async adminCreateProduct(input: CreateProductInput): Promise<ProductDTO> {
    const { log } = await this.requireAdminContext();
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

  public async adminUpdateProduct(input: UpdateProductInput): Promise<ProductDTO> {
    const { log } = await this.requireAdminContext();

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
      throw new Error("محصول یافت نشد.");
    }

    log.info("Admin updated product", { productId: updated.id, title: updated.title });
    return updated;
  }

  public async adminDeleteProduct(productId: string): Promise<void> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(ShopEntityIdSchema, productId);

    const [deleted] = await db
      .delete(product)
      .where(eq(product.id, parsedId))
      .returning({ id: product.id });

    if (!deleted) {
      log.warn("Admin delete target product not found", { productId: parsedId });
      throw new Error("محصول یافت نشد.");
    }

    log.info("Admin deleted product", { productId: deleted.id });
  }

  public async getStarsQuote(starsAmount: number): Promise<StarsQuoteDTO> {
    const parsedAmount = v.parse(StarsAmountSchema, starsAmount);
    return starsPricingService.getStarsQuote(parsedAmount);
  }

  public async hasActiveQueueOrder(userId: string): Promise<boolean> {
    const [existing] = await db
      .select({ id: order.id })
      .from(order)
      .where(and(eq(order.userId, userId), inArray(order.status, ACTIVE_QUEUE_ORDER_STATUSES)))
      .limit(1);

    return Boolean(existing);
  }

  public async getActiveQueueOrder(): Promise<OrderDTO | null> {
    const session = await userRepository.verifySession();
    const log = createLogger("shop", session.user);

    const [row] = await db
      .select({ order, payment })
      .from(order)
      .innerJoin(payment, eq(order.paymentId, payment.id))
      .where(
        and(eq(order.userId, session.user.id), inArray(order.status, ACTIVE_QUEUE_ORDER_STATUSES)),
      )
      .orderBy(desc(order.createdAt))
      .limit(1);

    log.debug("Checked active queue order", { found: Boolean(row), orderId: row?.order.id });
    return row ? toOrderDTO(row.order, row.payment) : null;
  }

  public async prepareStarsPurchase(
    input: PrepareStarsPurchaseInput,
  ): Promise<PrepareStarsPurchaseResult> {
    const session = await userRepository.verifySession();
    const log = createLogger("shop", session.user);

    if (await this.hasActiveQueueOrder(session.user.id)) {
      log.warn("Stars purchase preparation blocked due to active queue order");
      throw new Error(
        "شما یک سفارش در صف انجام دارید. تا تعیین تکلیف سفارش فعلی امکان ثبت سفارش جدید وجود ندارد.",
      );
    }

    const parsed = v.parse(StarsPurchaseInputSchema, input);
    const [quote, telegramAccount, existingKyc] = await Promise.all([
      starsPricingService.getStarsQuote(parsed.starsAmount),
      telegramMtprotoService.resolveUsername(parsed.telegramUsername),
      userRepository.getUserKycProfile(),
    ]);

    log.info("Prepared stars purchase quote and Telegram MTProto lookup", {
      starsAmount: quote.starsAmount,
      totalAmountIrt: quote.totalAmountIrt,
      requiresKyc: quote.requiresKyc,
      telegramUsername: telegramAccount.username,
      telegramUserId: telegramAccount.id,
      lookupSource: telegramAccount.source,
    });

    return {
      quote,
      telegramAccount,
      existingKyc,
    };
  }

  public async createStarsPaymentAndOrder(
    input: ConfirmStarsPurchaseInput,
  ): Promise<DirectPurchaseResult> {
    const session = await userRepository.verifySession();
    const log = createLogger("shop", session.user);

    if (await this.hasActiveQueueOrder(session.user.id)) {
      log.warn("Stars purchase confirmation blocked due to active queue order");
      throw new Error(
        "شما یک سفارش در صف انجام دارید. تا تعیین تکلیف سفارش فعلی امکان ثبت سفارش جدید وجود ندارد.",
      );
    }

    const parsed = v.parse(ConfirmStarsPurchaseSchema, input);
    const quote = await starsPricingService.getStarsQuote(parsed.starsAmount);

    const savedKyc = await userRepository.getUserKycProfile();
    let buyerFirstName: string | null = savedKyc.firstName;
    let buyerLastName: string | null = savedKyc.lastName;
    let buyerNationalCode: string | null = savedKyc.nationalCode;

    if (quote.requiresKyc) {
      const candidateKyc = {
        firstName: (parsed.firstName ?? savedKyc.firstName ?? "").trim(),
        lastName: (parsed.lastName ?? savedKyc.lastName ?? "").trim(),
        nationalCode: (parsed.nationalCode ?? savedKyc.nationalCode ?? "").trim(),
      };

      if (!candidateKyc.firstName || !candidateKyc.lastName || !candidateKyc.nationalCode) {
        throw new Error(
          "برای سفارش‌های بالای ۵ میلیون تومان، وارد کردن نام، نام خانوادگی و کدملی الزامی است.",
        );
      }

      const validatedKyc = v.parse(StarsPurchaseKycSchema, candidateKyc);
      buyerFirstName = validatedKyc.firstName;
      buyerLastName = validatedKyc.lastName;
      buyerNationalCode = validatedKyc.nationalCode;

      const kycChanged =
        validatedKyc.firstName !== savedKyc.firstName ||
        validatedKyc.lastName !== savedKyc.lastName ||
        validatedKyc.nationalCode !== savedKyc.nationalCode;

      if (kycChanged) {
        await userRepository.updateUserKycProfile(validatedKyc);
      }
    }

    const telegramAccount = await telegramMtprotoService.resolveUsername(parsed.telegramUsername);
    const callbackUrl = `${resolveAppBaseUrl()}/shop/callback`;
    const paymentId = crypto.randomUUID();
    const orderId = crypto.randomUUID();
    const orderTitle = `خرید ${quote.starsAmount} استارز تلگرام (${telegramAccount.username})`;

    const gatewayResult = await zarinpalService.requestPayment({
      amount: quote.totalAmountIrt,
      currency: "IRT",
      callbackUrl,
      description: orderTitle,
      metadata: {
        mobile: session.user.phoneNumber ?? undefined,
        order_id: orderId,
      },
    });

    await db.transaction(async (tx) => {
      const [activeOrder] = await tx
        .select({ id: order.id })
        .from(order)
        .where(
          and(
            eq(order.userId, session.user.id),
            inArray(order.status, ACTIVE_QUEUE_ORDER_STATUSES),
          ),
        )
        .limit(1);

      if (activeOrder) {
        throw new Error(
          "شما یک سفارش در صف انجام دارید. تا تعیین تکلیف سفارش فعلی امکان ثبت سفارش جدید وجود ندارد.",
        );
      }

      await tx.insert(payment).values({
        id: paymentId,
        userId: session.user.id,
        productId: null,
        amount: quote.totalAmountIrt,
        currency: "IRT",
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
        productId: null,
        paymentId,
        productTitle: orderTitle,
        amount: quote.totalAmountIrt,
        currency: "IRT",
        status: "pending",
        starsAmount: quote.starsAmount,
        telegramUsername: telegramAccount.username,
        telegramUserId: telegramAccount.id,
        telegramDisplayName: telegramAccount.fullName,
        usdRateIrt: quote.usdRateIrt,
        unitPriceIrt: quote.unitPriceIrt,
        buyerFirstName,
        buyerLastName,
        buyerNationalCode,
      });
    });

    log.info("Stars payment and order created before gateway redirect", {
      orderId,
      paymentId,
      starsAmount: quote.starsAmount,
      totalAmountIrt: quote.totalAmountIrt,
      telegramUsername: telegramAccount.username,
      telegramUserId: telegramAccount.id,
      authority: gatewayResult.authority,
    });

    return {
      orderId,
      paymentId,
      authority: gatewayResult.authority,
      paymentUrl: gatewayResult.paymentUrl,
    };
  }

  public async createPaymentAndOrder(productId: string): Promise<DirectPurchaseResult> {
    const session = await userRepository.verifySession();
    const log = createLogger("shop", session.user);

    if (await this.hasActiveQueueOrder(session.user.id)) {
      log.warn("Direct purchase blocked due to active queue order");
      throw new Error(
        "شما یک سفارش در صف انجام دارید. تا تعیین تکلیف سفارش فعلی امکان ثبت سفارش جدید وجود ندارد.",
      );
    }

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
      throw new Error("محصول یافت نشد یا در حال حاضر در دسترس نیست.");
    }

    const callbackUrl = `${resolveAppBaseUrl()}/shop/callback`;
    const paymentId = crypto.randomUUID();
    const orderId = crypto.randomUUID();

    const gatewayResult = await zarinpalService.requestPayment({
      amount: foundProduct.price,
      currency: foundProduct.currency,
      callbackUrl,
      description: `خرید: ${foundProduct.title}`,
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
      throw new Error("شناسه تراکنش (Authority) در بازگشت از درگاه یافت نشد.");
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
      throw new Error("رکورد پرداخت یافت نشد.");
    }

    if (record.payment.userId !== session.user.id && session.user.role !== "admin") {
      log.warn("Unauthorized payment callback access", {
        orderId: record.order.id,
        paymentId: record.payment.id,
      });
      throw new Error("شما دسترسی لازم برای انجام این عملیات را ندارید.");
    }

    if (record.payment.status === "paid") {
      return {
        order: toOrderDTO(record.order, record.payment),
        outcome: "already_paid",
        message: "این پرداخت قبلاً تایید شده است.",
      };
    }

    if (record.payment.status === "reversed") {
      return {
        order: toOrderDTO(record.order, record.payment),
        outcome: "failed",
        message: "این پرداخت برگشت خورده است.",
      };
    }

    if (!parsedCallback.isSuccess) {
      const cancelledMessage = "پرداخت پیش از تکمیل لغو شد.";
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
      throw new Error("سفارش یافت نشد.");
    }

    if (record.order.userId !== session.user.id && session.user.role !== "admin") {
      throw new Error("شما دسترسی لازم برای انجام این عملیات را ندارید.");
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
        const { updatedOrder, updatedPayment } = await db.transaction(async (tx) => {
          const [nextPayment] = await tx
            .update(payment)
            .set({ status: "failed", gatewayMessage: inquiry.message })
            .where(and(eq(payment.id, record.payment.id), eq(payment.status, "pending")))
            .returning();
          const [nextOrder] = await tx
            .update(order)
            .set({ status: "failed" })
            .where(and(eq(order.id, record.order.id), eq(order.status, "pending")))
            .returning();
          return {
            updatedOrder: nextOrder ?? record.order,
            updatedPayment: nextPayment ?? record.payment,
          };
        });
        return toOrderDTO(updatedOrder, updatedPayment);
      }

      if (inquiry.status === "REVERSED") {
        const { updatedOrder, updatedPayment } = await db.transaction(async (tx) => {
          const [nextPayment] = await tx
            .update(payment)
            .set({ status: "reversed", gatewayMessage: inquiry.message })
            .where(and(eq(payment.id, record.payment.id), eq(payment.status, "pending")))
            .returning();
          const [nextOrder] = await tx
            .update(order)
            .set({ status: "refunded" })
            .where(and(eq(order.id, record.order.id), eq(order.status, "pending")))
            .returning();
          return {
            updatedOrder: nextOrder ?? record.order,
            updatedPayment: nextPayment ?? record.payment,
          };
        });
        return toOrderDTO(updatedOrder, updatedPayment);
      }
    } catch {
      // Sandbox may not support inquiry on all authorities; fall through to verifyPayment.
    }

    const result = await this.verifyWithGateway(record.order, record.payment);
    return result.order;
  }

  public async cancelPendingOrder(orderId: string): Promise<OrderDTO> {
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
      throw new Error("سفارش یافت نشد.");
    }

    if (record.order.userId !== session.user.id && session.user.role !== "admin") {
      throw new Error("شما دسترسی لازم برای انجام این عملیات را ندارید.");
    }

    if (record.order.status !== "pending" || record.payment.status !== "pending") {
      throw new Error("تنها سفارش‌های در انتظار پرداخت قابل لغو هستند.");
    }

    // Check gateway first so we never cancel an order that the user has already paid.
    if (record.payment.authority) {
      try {
        const inquiry = await zarinpalService.inquiryPayment(record.payment.authority);
        if (inquiry.status === "PAID" || inquiry.status === "VERIFIED") {
          const verified = await this.verifyWithGateway(record.order, record.payment);
          if (verified.outcome === "paid" || verified.outcome === "already_paid") {
            log.info("Pending order was already paid at gateway instead of cancelling", {
              orderId: verified.order.id,
            });
            return verified.order;
          }
        }
      } catch {
        // Ignore inquiry failures in sandbox or transient outages before cancelling locally.
      }
    }

    const cancelledMessage = "سفارش در انتظار پرداخت توسط کاربر لغو شد.";
    const { updatedOrder, updatedPayment } = await db.transaction(async (tx) => {
      const [nextPayment] = await tx
        .update(payment)
        .set({
          status: "cancelled",
          gatewayMessage: cancelledMessage,
        })
        .where(and(eq(payment.id, record.payment.id), eq(payment.status, "pending")))
        .returning();

      if (!nextPayment) {
        throw new Error("وضعیت پرداخت تغییر کرده و امکان لغو آن وجود ندارد.");
      }

      const [nextOrder] = await tx
        .update(order)
        .set({ status: "cancelled" })
        .where(and(eq(order.id, record.order.id), eq(order.status, "pending")))
        .returning();

      if (!nextOrder) {
        throw new Error("وضعیت سفارش تغییر کرده و امکان لغو آن وجود ندارد.");
      }

      return { updatedOrder: nextOrder, updatedPayment: nextPayment };
    });

    log.info("Pending order cancelled by user", {
      orderId: updatedOrder.id,
      paymentId: updatedPayment.id,
    });

    return toOrderDTO(updatedOrder, updatedPayment);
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

  public async adminListOrders(): Promise<AdminOrderDTO[]> {
    const { log } = await this.requireAdminContext();

    const rows = await db
      .select({
        order,
        payment,
        user: orderUserSelectColumns,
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

  public async adminGetOrdersSummary(): Promise<AdminOrdersSummaryDTO> {
    const { log } = await this.requireAdminContext();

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

  public async adminUpdateOrderStatus(
    orderId: string,
    status: OrderStatus,
  ): Promise<AdminOrderDTO> {
    const { log } = await this.requireAdminContext();
    const parsed = v.parse(UpdateOrderStatusSchema, { orderId, status });

    const [existing] = await db
      .select({
        order,
        payment,
        user: orderUserSelectColumns,
      })
      .from(order)
      .innerJoin(payment, eq(order.paymentId, payment.id))
      .innerJoin(user, eq(order.userId, user.id))
      .where(eq(order.id, parsed.orderId))
      .limit(1);

    if (!existing) {
      log.warn("Admin order status update target not found", { orderId: parsed.orderId });
      throw new Error("سفارش یافت نشد.");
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

  private async requireAdminContext(): Promise<{ session: UserSession; log: AppLogger }> {
    const session = await userRepository.requireAdmin();
    return {
      session,
      log: createLogger("shop", session.user),
    };
  }

  private async verifyWithGateway(
    orderRow: typeof order.$inferSelect,
    paymentRow: typeof payment.$inferSelect,
  ): Promise<VerifyPaymentCallbackResult> {
    const log = createLogger("shop", orderRow.userId);
    const authority = paymentRow.authority;

    if (!authority) {
      throw new Error("شناسه تراکنش پرداخت یافت نشد.");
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
          ? "پرداخت قبلاً تایید شده است."
          : "پرداخت با موفقیت تایید شد.",
      };
    } catch (error) {
      const errorMessage = getShopActionErrorMessage(error, "تایید پرداخت ناموفق بود.");
      // Preserve pending state on transient/network errors so users can retry verification safely.
      const isTransientGatewayError =
        !(error instanceof ZarinpalError) || error.statusCode >= 500 || error.statusCode === 0;

      if (isTransientGatewayError) {
        log.error("Zarinpal payment verification hit transient error; keeping pending", error, {
          orderId: orderRow.id,
          paymentId: paymentRow.id,
        });
        throw error;
      }

      const { updatedOrder, updatedPayment } = await db.transaction(async (tx) => {
        const [nextPayment] = await tx
          .update(payment)
          .set({
            status: "failed",
            gatewayMessage: errorMessage,
          })
          .where(and(eq(payment.id, paymentRow.id), ne(payment.status, "paid")))
          .returning();

        const [nextOrder] = await tx
          .update(order)
          .set({ status: "failed" })
          .where(
            and(
              eq(order.id, orderRow.id),
              inArray(order.status, ["pending", "failed", "cancelled"]),
            ),
          )
          .returning();

        return {
          updatedOrder: nextOrder ?? orderRow,
          updatedPayment: nextPayment ?? paymentRow,
        };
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
