import type { OrderStatus, PaymentStatus, ShopCurrency } from "@/features/shop/shop.types";

export type SupportTicketStatus = "open" | "answered" | "closed";

export type SupportTicketLinkedOrderDTO = {
  id: string;
  productTitle: string;
  amount: number;
  currency: ShopCurrency;
  status: OrderStatus;
  starsAmount: number | null;
  telegramUsername: string | null;
  createdAt: Date;
};

export type SupportTicketLinkedPaymentDTO = {
  id: string;
  amount: number;
  currency: ShopCurrency;
  status: PaymentStatus;
  refId: string | null;
  authority: string | null;
  createdAt: Date;
};

export type SupportTicketMessageDTO = {
  id: string;
  ticketId: string;
  senderId: string | null;
  senderName: string | null;
  senderRole: "user" | "admin";
  body: string;
  createdAt: Date;
};

export type SupportTicketDTO = {
  id: string;
  userId: string;
  orderId: string | null;
  paymentId: string | null;
  title: string;
  description: string;
  status: SupportTicketStatus;
  adminAnswer: string | null;
  answeredAt: Date | null;
  closedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  order?: SupportTicketLinkedOrderDTO | null;
  payment?: SupportTicketLinkedPaymentDTO | null;
};

export type AdminSupportTicketDTO = SupportTicketDTO & {
  user: {
    id: string;
    name: string;
    phoneNumber: string | null;
    email: string;
  };
};

export type SupportTicketDetailDTO = SupportTicketDTO & {
  user: {
    id: string;
    name: string;
    phoneNumber: string | null;
    email: string;
  };
  messages: SupportTicketMessageDTO[];
};

export type CreateSupportTicketInput = {
  title: string;
  description: string;
  orderId?: string | null;
  paymentId?: string | null;
};

export type SendSupportMessageInput = {
  ticketId: string;
  body: string;
};

export type AnswerSupportTicketInput = {
  ticketId: string;
  answer: string;
};

export type UserSupportSummaryDTO = {
  totalTickets: number;
  openTickets: number;
  answeredTickets: number;
  closedTickets: number;
  latestTicket: SupportTicketDTO | null;
};

export type AdminSupportSummaryDTO = {
  totalTickets: number;
  openTickets: number;
  answeredTickets: number;
  closedTickets: number;
};
