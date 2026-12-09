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
  createdAt: Date;
  updatedAt: Date;
  payment: OrderPaymentDTO;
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
