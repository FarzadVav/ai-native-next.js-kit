export type ReviewDTO = {
  id: string;
  userId: string | null;
  authorName: string;
  telegramHandle: string | null;
  purchasedStars: number | null;
  rating: number;
  comment: string;
  isApproved: boolean;
  isFeatured: boolean;
  approvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type PublicReviewDTO = {
  id: string;
  authorName: string;
  telegramHandle: string | null;
  purchasedStars: number | null;
  rating: number;
  comment: string;
  createdAt: Date;
};

export type SubmitReviewInput = {
  rating: number;
  comment: string;
};

export type AdminUpdateReviewInput = {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  isFeatured: boolean;
};

export type AdminReviewsSummaryDTO = {
  totalReviews: number;
  pendingReviews: number;
  approvedReviews: number;
  featuredReviews: number;
};
