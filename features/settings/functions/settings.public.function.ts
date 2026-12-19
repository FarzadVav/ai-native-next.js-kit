"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { settingsRepository } from "../settings.repository";
import { getSettingsActionErrorMessage } from "../settings.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { SiteFaqDTO, SiteFeatureDTO } from "../settings.types";

export async function listPublicFeatures(): Promise<ServerFunctionResult<SiteFeatureDTO[]>> {
  const log = createLogger("settings", "public");

  try {
    const features = await settingsRepository.listPublicFeatures();
    return {
      success: true,
      message: "ویژگی‌ها دریافت شدند.",
      data: features,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Failed to list public features", error);
    return {
      success: false,
      message: getSettingsActionErrorMessage(error, "امکان دریافت ویژگی‌ها وجود نداشت."),
    };
  }
}

export async function listPublicFaqs(): Promise<ServerFunctionResult<SiteFaqDTO[]>> {
  const log = createLogger("settings", "public");

  try {
    const faqs = await settingsRepository.listPublicFaqs();
    return {
      success: true,
      message: "سوالات متداول دریافت شدند.",
      data: faqs,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Failed to list public FAQs", error);
    return {
      success: false,
      message: getSettingsActionErrorMessage(error, "امکان دریافت سوالات متداول وجود نداشت."),
    };
  }
}
