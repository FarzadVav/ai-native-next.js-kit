import * as v from "valibot";
import { and, count, desc, eq, inArray, or, sql } from "drizzle-orm";

import { db } from "@/services/db/db";
import { order, payment } from "@/features/shop/shop.table";
import { userRepository } from "@/features/user/user.repository";
import { createLogger, type AppLogger } from "@/services/logging/logging";
import type { UserSession } from "@/features/user/user.types";
import { review } from "./reviews.table";
import { AdminReviewFormSchema, ReviewIdSchema, SubmitReviewSchema } from "./reviews.schemas";
import type {
  AdminReviewsSummaryDTO,
  AdminUpdateReviewInput,
  PublicReviewDTO,
  ReviewDTO,
  SubmitReviewInput,
} from "./reviews.types";

const reviewSelectColumns = {
  id: review.id,
  userId: review.userId,
  authorName: review.authorName,
  telegramHandle: review.telegramHandle,
  purchasedStars: review.purchasedStars,
  rating: review.rating,
  comment: review.comment,
  isApproved: review.isApproved,
  isFeatured: review.isFeatured,
  approvedAt: review.approvedAt,
  createdAt: review.createdAt,
  updatedAt: review.updatedAt,
};

const publicReviewSelectColumns = {
  id: review.id,
  authorName: review.authorName,
  telegramHandle: review.telegramHandle,
  purchasedStars: review.purchasedStars,
  rating: review.rating,
  comment: review.comment,
  createdAt: review.createdAt,
};

export interface IReviewsRepository {
  listFeatured(): Promise<PublicReviewDTO[]>;
  submitReview(input: SubmitReviewInput): Promise<ReviewDTO>;

  // Admin review management
  adminListReviews(): Promise<ReviewDTO[]>;
  adminGetReviewsSummary(): Promise<AdminReviewsSummaryDTO>;
  adminUpdateReview(input: AdminUpdateReviewInput): Promise<ReviewDTO>;
  adminSetReviewApproved(reviewId: string, isApproved: boolean): Promise<ReviewDTO>;
  adminSetReviewFeatured(reviewId: string, isFeatured: boolean): Promise<ReviewDTO>;
  adminDeleteReview(reviewId: string): Promise<void>;
}

export class ReviewsRepository implements IReviewsRepository {
  public async listFeatured(): Promise<PublicReviewDTO[]> {
    const log = createLogger("reviews", "public");

    const rows = await db
      .select(publicReviewSelectColumns)
      .from(review)
      .where(and(eq(review.isApproved, true), eq(review.isFeatured, true)))
      .orderBy(desc(review.approvedAt), desc(review.createdAt));

    log.debug("Listed featured reviews", { count: rows.length });
    return rows;
  }

  public async submitReview(input: SubmitReviewInput): Promise<ReviewDTO> {
    const session = await userRepository.verifySession();
    const log = createLogger("reviews", session.user);
    const parsed = v.parse(SubmitReviewSchema, input);

    // Ensure the user actually has a completed/paid purchase before accepting a review
    const [verifiedOrder] = await db
      .select({
        id: order.id,
        starsAmount: order.starsAmount,
        telegramUsername: order.telegramUsername,
      })
      .from(order)
      .innerJoin(payment, eq(order.paymentId, payment.id))
      .where(
        and(
          eq(order.userId, session.user.id),
          or(inArray(order.status, ["paid", "processing", "finished"]), eq(payment.status, "paid")),
        ),
      )
      .orderBy(desc(order.createdAt))
      .limit(1);

    if (!verifiedOrder) {
      log.warn("Review rejected because user has no completed purchase");
      throw new Error("برای ثبت نظر باید حداقل یک خرید موفق استارز داشته باشید.");
    }

    const fullName = [session.user.firstName, session.user.lastName]
      .filter((part): part is string => Boolean(part && part.trim().length > 0))
      .join(" ")
      .trim();
    const authorName = fullName || session.user.name || "خریدار گت استارز";

    const [created] = await db
      .insert(review)
      .values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        authorName,
        telegramHandle: verifiedOrder.telegramUsername ?? null,
        purchasedStars: verifiedOrder.starsAmount ?? null,
        rating: parsed.rating,
        comment: parsed.comment,
        isApproved: false,
        isFeatured: false,
      })
      .returning(reviewSelectColumns);

    log.info("Customer submitted review", { reviewId: created.id, rating: created.rating });
    return created;
  }

  public async adminListReviews(): Promise<ReviewDTO[]> {
    const { log } = await this.requireAdminContext();

    const rows = await db
      .select(reviewSelectColumns)
      .from(review)
      .orderBy(desc(review.isFeatured), desc(review.createdAt));

    log.debug("Admin listed reviews", { count: rows.length });
    return rows;
  }

  public async adminGetReviewsSummary(): Promise<AdminReviewsSummaryDTO> {
    const { log } = await this.requireAdminContext();

    const [row] = await db
      .select({
        totalReviews: count(),
        pendingReviews: sql<number>`count(*) filter (where ${review.isApproved} = false)::int`,
        approvedReviews: sql<number>`count(*) filter (where ${review.isApproved} = true)::int`,
        featuredReviews: sql<number>`count(*) filter (where ${review.isApproved} = true and ${review.isFeatured} = true)::int`,
      })
      .from(review);

    const summary: AdminReviewsSummaryDTO = {
      totalReviews: Number(row?.totalReviews ?? 0),
      pendingReviews: Number(row?.pendingReviews ?? 0),
      approvedReviews: Number(row?.approvedReviews ?? 0),
      featuredReviews: Number(row?.featuredReviews ?? 0),
    };

    log.debug("Admin retrieved reviews summary", summary);
    return summary;
  }

  public async adminUpdateReview(input: AdminUpdateReviewInput): Promise<ReviewDTO> {
    const { session, log } = await this.requireAdminContext();
    const parsedId = v.parse(ReviewIdSchema, input.id);
    const parsed = v.parse(AdminReviewFormSchema, {
      authorName: input.authorName,
      rating: input.rating,
      comment: input.comment,
      isApproved: input.isApproved,
      isFeatured: input.isFeatured,
    });

    const isFeatured = parsed.isApproved ? parsed.isFeatured : false;

    const [updated] = await db
      .update(review)
      .set({
        authorName: parsed.authorName,
        rating: parsed.rating,
        comment: parsed.comment,
        isApproved: parsed.isApproved,
        isFeatured,
        approvedById: parsed.isApproved ? session.user.id : null,
        approvedAt: parsed.isApproved ? new Date() : null,
      })
      .where(eq(review.id, parsedId))
      .returning(reviewSelectColumns);

    if (!updated) {
      log.warn("Admin update target review not found", { reviewId: parsedId });
      throw new Error("نظر یافت نشد.");
    }

    log.info("Admin updated review", {
      reviewId: updated.id,
      isApproved: updated.isApproved,
      isFeatured: updated.isFeatured,
    });
    return updated;
  }

  public async adminSetReviewApproved(reviewId: string, isApproved: boolean): Promise<ReviewDTO> {
    const { session, log } = await this.requireAdminContext();
    const parsedId = v.parse(ReviewIdSchema, reviewId);

    const [updated] = await db
      .update(review)
      .set({
        isApproved,
        // Unapproving a review automatically removes it from featured homepage display
        ...(isApproved ? {} : { isFeatured: false }),
        approvedById: isApproved ? session.user.id : null,
        approvedAt: isApproved ? new Date() : null,
      })
      .where(eq(review.id, parsedId))
      .returning(reviewSelectColumns);

    if (!updated) {
      log.warn("Admin approve target review not found", { reviewId: parsedId });
      throw new Error("نظر یافت نشد.");
    }

    log.info("Admin updated review approval", { reviewId: updated.id, isApproved });
    return updated;
  }

  public async adminSetReviewFeatured(reviewId: string, isFeatured: boolean): Promise<ReviewDTO> {
    const { session, log } = await this.requireAdminContext();
    const parsedId = v.parse(ReviewIdSchema, reviewId);

    const [existing] = await db
      .select({ id: review.id, isApproved: review.isApproved })
      .from(review)
      .where(eq(review.id, parsedId))
      .limit(1);

    if (!existing) {
      log.warn("Admin feature target review not found", { reviewId: parsedId });
      throw new Error("نظر یافت نشد.");
    }

    if (isFeatured && !existing.isApproved) {
      // Automatically approve when explicitly selecting as featured from settings
      const [updated] = await db
        .update(review)
        .set({
          isApproved: true,
          isFeatured: true,
          approvedById: session.user.id,
          approvedAt: new Date(),
        })
        .where(eq(review.id, parsedId))
        .returning(reviewSelectColumns);

      log.info("Admin approved and featured review", { reviewId: updated.id });
      return updated;
    }

    const [updated] = await db
      .update(review)
      .set({ isFeatured })
      .where(eq(review.id, parsedId))
      .returning(reviewSelectColumns);

    log.info("Admin updated review featured status", { reviewId: updated.id, isFeatured });
    return updated;
  }

  public async adminDeleteReview(reviewId: string): Promise<void> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(ReviewIdSchema, reviewId);

    const [deleted] = await db
      .delete(review)
      .where(eq(review.id, parsedId))
      .returning({ id: review.id });

    if (!deleted) {
      log.warn("Admin delete target review not found", { reviewId: parsedId });
      throw new Error("نظر یافت نشد.");
    }

    log.info("Admin deleted review", { reviewId: deleted.id });
  }

  private async requireAdminContext(): Promise<{ session: UserSession; log: AppLogger }> {
    const session = await userRepository.requireAdmin();
    return {
      session,
      log: createLogger("reviews", session.user),
    };
  }
}

export const reviewsRepository = new ReviewsRepository();
