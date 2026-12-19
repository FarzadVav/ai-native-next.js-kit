import * as v from "valibot";
import { asc, eq } from "drizzle-orm";

import { db } from "@/services/db/db";
import { userRepository } from "@/features/user/user.repository";
import { createLogger, type AppLogger } from "@/services/logging/logging";
import type { UserSession } from "@/features/user/user.types";
import { siteFaq, siteFeature } from "./settings.table";
import {
  SettingsEntityIdSchema,
  SiteFaqFormSchema,
  SiteFeatureFormSchema,
} from "./settings.schemas";
import { normalizeFeatureIconKey } from "./settings.helpers";
import type {
  CreateSiteFaqInput,
  CreateSiteFeatureInput,
  SiteFaqDTO,
  SiteFeatureDTO,
  UpdateSiteFaqInput,
  UpdateSiteFeatureInput,
} from "./settings.types";

function toFeatureDTO(row: typeof siteFeature.$inferSelect): SiteFeatureDTO {
  return {
    id: row.id,
    icon: normalizeFeatureIconKey(row.icon),
    title: row.title,
    description: row.description,
    badge: row.badge,
    isFeatured: row.isFeatured,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export interface ISettingsRepository {
  listPublicFeatures(): Promise<SiteFeatureDTO[]>;
  listPublicFaqs(): Promise<SiteFaqDTO[]>;

  adminListFeatures(): Promise<SiteFeatureDTO[]>;
  adminCreateFeature(input: CreateSiteFeatureInput): Promise<SiteFeatureDTO>;
  adminUpdateFeature(input: UpdateSiteFeatureInput): Promise<SiteFeatureDTO>;
  adminDeleteFeature(featureId: string): Promise<void>;

  adminListFaqs(): Promise<SiteFaqDTO[]>;
  adminCreateFaq(input: CreateSiteFaqInput): Promise<SiteFaqDTO>;
  adminUpdateFaq(input: UpdateSiteFaqInput): Promise<SiteFaqDTO>;
  adminDeleteFaq(faqId: string): Promise<void>;
}

export class SettingsRepository implements ISettingsRepository {
  public async listPublicFeatures(): Promise<SiteFeatureDTO[]> {
    const rows = await db
      .select()
      .from(siteFeature)
      .orderBy(asc(siteFeature.sortOrder), asc(siteFeature.createdAt));

    return rows.map(toFeatureDTO);
  }

  public async listPublicFaqs(): Promise<SiteFaqDTO[]> {
    return db.select().from(siteFaq).orderBy(asc(siteFaq.sortOrder), asc(siteFaq.createdAt));
  }

  public async adminListFeatures(): Promise<SiteFeatureDTO[]> {
    const { log } = await this.requireAdminContext();
    const rows = await this.listPublicFeatures();
    log.debug("Admin listed site features", { count: rows.length });
    return rows;
  }

  public async adminCreateFeature(input: CreateSiteFeatureInput): Promise<SiteFeatureDTO> {
    const { log } = await this.requireAdminContext();
    const parsed = v.parse(SiteFeatureFormSchema, {
      icon: input.icon,
      title: input.title,
      description: input.description,
      badge: input.badge ?? "",
      isFeatured: input.isFeatured,
      sortOrder: input.sortOrder,
    });

    const [created] = await db
      .insert(siteFeature)
      .values({
        id: crypto.randomUUID(),
        icon: parsed.icon,
        title: parsed.title,
        description: parsed.description,
        badge: parsed.badge || null,
        isFeatured: parsed.isFeatured,
        sortOrder: parsed.sortOrder,
      })
      .returning();

    log.info("Admin created site feature", { featureId: created.id });
    return toFeatureDTO(created);
  }

  public async adminUpdateFeature(input: UpdateSiteFeatureInput): Promise<SiteFeatureDTO> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(SettingsEntityIdSchema, input.id);
    const parsed = v.parse(SiteFeatureFormSchema, {
      icon: input.icon,
      title: input.title,
      description: input.description,
      badge: input.badge ?? "",
      isFeatured: input.isFeatured,
      sortOrder: input.sortOrder,
    });

    const [updated] = await db
      .update(siteFeature)
      .set({
        icon: parsed.icon,
        title: parsed.title,
        description: parsed.description,
        badge: parsed.badge || null,
        isFeatured: parsed.isFeatured,
        sortOrder: parsed.sortOrder,
      })
      .where(eq(siteFeature.id, parsedId))
      .returning();

    if (!updated) {
      log.warn("Admin update target feature not found", { featureId: parsedId });
      throw new Error("ویژگی موردنظر یافت نشد.");
    }

    log.info("Admin updated site feature", { featureId: updated.id });
    return toFeatureDTO(updated);
  }

  public async adminDeleteFeature(featureId: string): Promise<void> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(SettingsEntityIdSchema, featureId);

    const [deleted] = await db
      .delete(siteFeature)
      .where(eq(siteFeature.id, parsedId))
      .returning({ id: siteFeature.id });

    if (!deleted) {
      log.warn("Admin delete target feature not found", { featureId: parsedId });
      throw new Error("ویژگی موردنظر یافت نشد.");
    }

    log.info("Admin deleted site feature", { featureId: deleted.id });
  }

  public async adminListFaqs(): Promise<SiteFaqDTO[]> {
    const { log } = await this.requireAdminContext();
    const rows = await this.listPublicFaqs();
    log.debug("Admin listed site FAQs", { count: rows.length });
    return rows;
  }

  public async adminCreateFaq(input: CreateSiteFaqInput): Promise<SiteFaqDTO> {
    const { log } = await this.requireAdminContext();
    const parsed = v.parse(SiteFaqFormSchema, input);

    const [created] = await db
      .insert(siteFaq)
      .values({
        id: crypto.randomUUID(),
        question: parsed.question,
        answer: parsed.answer,
        sortOrder: parsed.sortOrder,
      })
      .returning();

    log.info("Admin created site FAQ", { faqId: created.id });
    return created;
  }

  public async adminUpdateFaq(input: UpdateSiteFaqInput): Promise<SiteFaqDTO> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(SettingsEntityIdSchema, input.id);
    const parsed = v.parse(SiteFaqFormSchema, {
      question: input.question,
      answer: input.answer,
      sortOrder: input.sortOrder,
    });

    const [updated] = await db
      .update(siteFaq)
      .set({
        question: parsed.question,
        answer: parsed.answer,
        sortOrder: parsed.sortOrder,
      })
      .where(eq(siteFaq.id, parsedId))
      .returning();

    if (!updated) {
      log.warn("Admin update target FAQ not found", { faqId: parsedId });
      throw new Error("سوال متداول یافت نشد.");
    }

    log.info("Admin updated site FAQ", { faqId: updated.id });
    return updated;
  }

  public async adminDeleteFaq(faqId: string): Promise<void> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(SettingsEntityIdSchema, faqId);

    const [deleted] = await db
      .delete(siteFaq)
      .where(eq(siteFaq.id, parsedId))
      .returning({ id: siteFaq.id });

    if (!deleted) {
      log.warn("Admin delete target FAQ not found", { faqId: parsedId });
      throw new Error("سوال متداول یافت نشد.");
    }

    log.info("Admin deleted site FAQ", { faqId: deleted.id });
  }

  private async requireAdminContext(): Promise<{ session: UserSession; log: AppLogger }> {
    const session = await userRepository.requireAdmin();
    return {
      session,
      log: createLogger("settings", session.user),
    };
  }
}

export const settingsRepository = new SettingsRepository();
