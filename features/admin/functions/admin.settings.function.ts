"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { settingsRepository } from "@/features/settings/settings.repository";
import { getSettingsActionErrorMessage } from "@/features/settings/settings.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type {
  CreateSiteFaqInput,
  CreateSiteFeatureInput,
  SiteFaqDTO,
  SiteFeatureDTO,
  UpdateSiteFaqInput,
  UpdateSiteFeatureInput,
} from "@/features/settings/settings.types";

export async function getAdminFeatures(): Promise<ServerFunctionResult<SiteFeatureDTO[]>> {
  const log = createLogger("settings", "admin");

  try {
    const items = await settingsRepository.adminListFeatures();
    return {
      success: true,
      message: "لیست ویژگی‌ها دریافت شد.",
      data: items,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin get features failed", error);
    return {
      success: false,
      message: getSettingsActionErrorMessage(error, "امکان دریافت ویژگی‌ها وجود نداشت."),
    };
  }
}

export async function createAdminFeature(
  input: CreateSiteFeatureInput,
): Promise<ServerFunctionResult<SiteFeatureDTO>> {
  const log = createLogger("settings", "admin");

  try {
    const created = await settingsRepository.adminCreateFeature(input);
    revalidatePath("/");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: "ویژگی جدید با موفقیت اضافه شد.",
      data: created,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin create feature failed", error);
    return {
      success: false,
      message: getSettingsActionErrorMessage(error, "امکان افزودن ویژگی وجود نداشت."),
    };
  }
}

export async function updateAdminFeature(
  input: UpdateSiteFeatureInput,
): Promise<ServerFunctionResult<SiteFeatureDTO>> {
  const log = createLogger("settings", "admin");

  try {
    const updated = await settingsRepository.adminUpdateFeature(input);
    revalidatePath("/");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: "ویژگی با موفقیت ویرایش شد.",
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin update feature failed", error, { featureId: input.id });
    return {
      success: false,
      message: getSettingsActionErrorMessage(error, "امکان ویرایش ویژگی وجود نداشت."),
    };
  }
}

export async function deleteAdminFeature(featureId: string): Promise<ServerFunctionResult> {
  const log = createLogger("settings", "admin");

  try {
    await settingsRepository.adminDeleteFeature(featureId);
    revalidatePath("/");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: "ویژگی با موفقیت حذف شد.",
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin delete feature failed", error, { featureId });
    return {
      success: false,
      message: getSettingsActionErrorMessage(error, "امکان حذف ویژگی وجود نداشت."),
    };
  }
}

export async function getAdminFaqs(): Promise<ServerFunctionResult<SiteFaqDTO[]>> {
  const log = createLogger("settings", "admin");

  try {
    const items = await settingsRepository.adminListFaqs();
    return {
      success: true,
      message: "لیست سوالات متداول دریافت شد.",
      data: items,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin get FAQs failed", error);
    return {
      success: false,
      message: getSettingsActionErrorMessage(error, "امکان دریافت سوالات متداول وجود نداشت."),
    };
  }
}

export async function createAdminFaq(
  input: CreateSiteFaqInput,
): Promise<ServerFunctionResult<SiteFaqDTO>> {
  const log = createLogger("settings", "admin");

  try {
    const created = await settingsRepository.adminCreateFaq(input);
    revalidatePath("/");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: "سوال متداول جدید اضافه شد.",
      data: created,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin create FAQ failed", error);
    return {
      success: false,
      message: getSettingsActionErrorMessage(error, "امکان افزودن سوال متداول وجود نداشت."),
    };
  }
}

export async function updateAdminFaq(
  input: UpdateSiteFaqInput,
): Promise<ServerFunctionResult<SiteFaqDTO>> {
  const log = createLogger("settings", "admin");

  try {
    const updated = await settingsRepository.adminUpdateFaq(input);
    revalidatePath("/");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: "سوال متداول با موفقیت ویرایش شد.",
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin update FAQ failed", error, { faqId: input.id });
    return {
      success: false,
      message: getSettingsActionErrorMessage(error, "امکان ویرایش سوال متداول وجود نداشت."),
    };
  }
}

export async function deleteAdminFaq(faqId: string): Promise<ServerFunctionResult> {
  const log = createLogger("settings", "admin");

  try {
    await settingsRepository.adminDeleteFaq(faqId);
    revalidatePath("/");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: "سوال متداول با موفقیت حذف شد.",
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin delete FAQ failed", error, { faqId });
    return {
      success: false,
      message: getSettingsActionErrorMessage(error, "امکان حذف سوال متداول وجود نداشت."),
    };
  }
}
