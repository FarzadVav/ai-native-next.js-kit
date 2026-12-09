export type SupportTicketStatus = "open" | "answered";

export type SupportTicketDTO = {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: SupportTicketStatus;
  adminAnswer: string | null;
  answeredAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type AdminSupportTicketDTO = SupportTicketDTO & {
  user: {
    id: string;
    name: string;
    phoneNumber: string | null;
    email: string;
  };
};

export type CreateSupportTicketInput = {
  title: string;
  description: string;
};

export type AnswerSupportTicketInput = {
  ticketId: string;
  answer: string;
};

export type UserSupportSummaryDTO = {
  totalTickets: number;
  openTickets: number;
  answeredTickets: number;
  latestTicket: SupportTicketDTO | null;
};

export type AdminSupportSummaryDTO = {
  totalTickets: number;
  openTickets: number;
  answeredTickets: number;
};
