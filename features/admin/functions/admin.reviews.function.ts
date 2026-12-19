"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { reviewsRepository } from "@/features/reviews/reviews.repository";
import { getReviewActionErrorMessage } from "@/features/reviews/reviews.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type {
  AdminReviewsSummaryDTO,
  AdminUpdateReviewInput,
  ReviewDTO,
} from "@/features/reviews/reviews.types";

export async function getAdminReviews(): Promise<ServerFunctionResult<ReviewDTO[]>> {
  const log = createLogger("reviews", "admin");

  try {
    const reviews = await reviewsRepository.adminListReviews();
    return {
      success: true,
      message: "لیست نظرات دریافت شد.",
      data: reviews,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin get reviews failed", error);
    return {
      success: false,
      message: getReviewActionErrorMessage(error, "امکان دریافت نظرات وجود نداشت."),
    };
  }
}

export async function getAdminReviewsSummary(): Promise<
  ServerFunctionResult<AdminReviewsSummaryDTO>
> {
  const log = createLogger("reviews", "admin");

  try {
    const summary = await reviewsRepository.adminGetReviewsSummary();
    return {
      success: true,
      message: "خلاصه نظرات دریافت شد.",
      data: summary,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin get reviews summary failed", error);
    return {
      success: false,
      message: getReviewActionErrorMessage(error, "امکان دریافت خلاصه نظرات وجود نداشت."),
    };
  }
}

export async function updateAdminReview(
  input: AdminUpdateReviewInput,
): Promise<ServerFunctionResult<ReviewDTO>> {
  const log = createLogger("reviews", "admin");

  try {
    const updated = await reviewsRepository.adminUpdateReview(input);
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/reviews");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: "نظر با موفقیت ویرایش شد.",
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin update review failed", error, { reviewId: input.id });
    return {
      success: false,
      message: getReviewActionErrorMessage(error, "امکان ویرایش نظر وجود نداشت."),
    };
  }
}

export async function setAdminReviewApproved(
  reviewId: string,
  isApproved: boolean,
): Promise<ServerFunctionResult<ReviewDTO>> {
  const log = createLogger("reviews", "admin");

  try {
    const updated = await reviewsRepository.adminSetReviewApproved(reviewId, isApproved);
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/reviews");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: isApproved ? "نظر تایید شد." : "تایید نظر لغو شد.",
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin set review approved failed", error, { reviewId, isApproved });
    return {
      success: false,
      message: getReviewActionErrorMessage(error, "امکان تغییر وضعیت تایید نظر وجود نداشت."),
    };
  }
}

export async function setAdminReviewFeatured(
  reviewId: string,
  isFeatured: boolean,
): Promise<ServerFunctionResult<ReviewDTO>> {
  const log = createLogger("reviews", "admin");

  try {
    const updated = await reviewsRepository.adminSetReviewFeatured(reviewId, isFeatured);
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/reviews");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: isFeatured
        ? "نظر به لیست نظرات برگزیده صفحه اصلی اضافه شد."
        : "نظر از لیست نظرات برگزیده حذف شد.",
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin set review featured failed", error, { reviewId, isFeatured });
    return {
      success: false,
      message: getReviewActionErrorMessage(error, "امکان تغییر وضعیت برگزیده نظر وجود نداشت."),
    };
  }
}

export async function deleteAdminReview(reviewId: string): Promise<ServerFunctionResult> {
  const log = createLogger("reviews", "admin");

  try {
    await reviewsRepository.adminDeleteReview(reviewId);
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/reviews");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: "نظر با موفقیت حذف شد.",
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin delete review failed", error, { reviewId });
    return {
      success: false,
      message: getReviewActionErrorMessage(error, "امکان حذف نظر وجود نداشت."),
    };
  }
}
