import type { StarsQuoteResult } from "@/services/pricing/stars-pricing";
import type { TelegramAccountProfile } from "@/services/telegram/mtproto";
import type { UserKycDTO } from "@/features/user/user.types";

export type ShopCurrency = "IRR" | "IRT";

export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "reversed";

export type OrderStatus =
  "pending" | "paid" | "processing" | "finished" | "failed" | "cancelled" | "refunded";

export type ProductDTO = {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: ShopCurrency;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type OrderPaymentDTO = {
  id: string;
  amount: number;
  currency: ShopCurrency;
  status: PaymentStatus;
  authority: string | null;
  paymentUrl: string | null;
  refId: string | null;
  cardPan: string | null;
  fee: number | null;
  feeType: string | null;
  gatewayMessage: string | null;
  verifiedAt: Date | null;
  createdAt: Date;
};

export type OrderDTO = {
  id: string;
  userId: string;
  productId: string | null;
  productTitle: string;
  amount: number;
  currency: ShopCurrency;
  status: OrderStatus;
  starsAmount: number | null;
  telegramUsername: string | null;
  telegramUserId: string | null;
  telegramDisplayName: string | null;
  usdRateIrt: number | null;
  unitPriceIrt: number | null;
  buyerFirstName: string | null;
  buyerLastName: string | null;
  buyerNationalCode: string | null;
  createdAt: Date;
  updatedAt: Date;
  payment: OrderPaymentDTO;
};

export type StarsQuoteDTO = StarsQuoteResult;
export type TelegramAccountDTO = TelegramAccountProfile;

export type PrepareStarsPurchaseInput = {
  starsAmount: number;
  telegramUsername: string;
};

export type PrepareStarsPurchaseResult = {
  quote: StarsQuoteDTO;
  telegramAccount: TelegramAccountDTO;
  existingKyc: UserKycDTO;
};

export type ConfirmStarsPurchaseInput = {
  starsAmount: number;
  telegramUsername: string;
  firstName?: string;
  lastName?: string;
  nationalCode?: string;
};

export type AdminOrderDTO = OrderDTO & {
  user: {
    id: string;
    name: string;
    phoneNumber: string | null;
    email: string;
  };
};

export type CreateProductInput = {
  title: string;
  description: string;
  price: number;
  currency: ShopCurrency;
  isActive: boolean;
};

export type UpdateProductInput = CreateProductInput & {
  id: string;
};

export type DirectPurchaseResult = {
  orderId: string;
  paymentId: string;
  authority: string;
  paymentUrl: string;
};

export type VerifyPaymentCallbackInput = {
  authority: string | null;
  status: string | null;
};

export type VerifyPaymentCallbackResult = {
  order: OrderDTO;
  outcome: "paid" | "already_paid" | "cancelled" | "failed";
  message: string;
};

export type AdminProductsSummaryDTO = {
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
};

export type AdminOrdersSummaryDTO = {
  totalOrders: number;
  pendingOrders: number;
  paidOrProcessingOrders: number;
  finishedOrders: number;
  issueOrders: number;
  revenueByCurrency: Record<ShopCurrency, number>;
};

export type UserOrdersSummaryDTO = {
  totalOrders: number;
  pendingOrders: number;
  activeOrders: number;
  finishedOrders: number;
  spentByCurrency: Record<ShopCurrency, number>;
  latestOrder: OrderDTO | null;
};
