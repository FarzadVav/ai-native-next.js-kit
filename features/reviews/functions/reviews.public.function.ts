"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { reviewsRepository } from "../reviews.repository";
import { getReviewActionErrorMessage } from "../reviews.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { PublicReviewDTO, ReviewDTO, SubmitReviewInput } from "../reviews.types";

export async function listFeaturedReviews(): Promise<ServerFunctionResult<PublicReviewDTO[]>> {
  const log = createLogger("reviews", "public");

  try {
    const reviews = await reviewsRepository.listFeatured();
    return {
      success: true,
      message: "نظرات برگزیده دریافت شدند.",
      data: reviews,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getReviewActionErrorMessage(error, "امکان دریافت نظرات وجود نداشت.");
    log.error("Failed to list featured reviews", error);
    return {
      success: false,
      message,
    };
  }
}

export async function submitCustomerReview(
  input: SubmitReviewInput,
): Promise<ServerFunctionResult<ReviewDTO>> {
  const log = createLogger("reviews", "user");

  try {
    const created = await reviewsRepository.submitReview(input);
    revalidatePath("/admin");
    revalidatePath("/admin/reviews");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: "سپاسگزاریم! دیدگاه شما پس از تایید مدیریت در سایت نمایش داده می‌شود.",
      data: created,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getReviewActionErrorMessage(error, "امکان ثبت نظر وجود نداشت.");
    log.warn("Submit review failed", { reason: message });
    return {
      success: false,
      message,
    };
  }
}
