import { getAdmins } from "@/features/admin/functions/admin.customers.function";
import { getAdminReviews } from "@/features/admin/functions/admin.reviews.function";
import { getAdminFaqs, getAdminFeatures } from "@/features/admin/functions/admin.settings.function";
import AdminSettingsPanel from "./admin-settings-panel";

type AdminSettingsSectionProps = {
  currentUserId: string;
};

async function AdminSettingsSection({ currentUserId }: AdminSettingsSectionProps) {
  const [featuresResult, faqsResult, reviewsResult, adminsResult] = await Promise.all([
    getAdminFeatures(),
    getAdminFaqs(),
    getAdminReviews(),
    getAdmins(),
  ]);

  return (
    <AdminSettingsPanel
      features={featuresResult.success ? (featuresResult.data ?? []) : []}
      featuresError={featuresResult.success ? undefined : featuresResult.message}
      faqs={faqsResult.success ? (faqsResult.data ?? []) : []}
      faqsError={faqsResult.success ? undefined : faqsResult.message}
      reviews={reviewsResult.success ? (reviewsResult.data ?? []) : []}
      reviewsError={reviewsResult.success ? undefined : reviewsResult.message}
      admins={adminsResult.success ? (adminsResult.data ?? []) : []}
      adminsError={adminsResult.success ? undefined : adminsResult.message}
      currentUserId={currentUserId}
    />
  );
}

export default AdminSettingsSection;
