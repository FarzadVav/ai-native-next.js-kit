"use client";

import { useState } from "react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import SettingsFaqsTab from "./settings-faqs-tab";
import SettingsAdminsTab from "./settings-admins-tab";
import SettingsFeaturesTab from "./settings-features-tab";
import SettingsFeaturedReviewsTab from "./settings-featured-reviews-tab";
import type { SiteFaqDTO, SiteFeatureDTO } from "../settings.types";
import type { ReviewDTO } from "@/features/reviews/reviews.types";
import type { AdminUserDTO } from "@/features/user/user.types";

type SettingsTabKey = "features" | "faqs" | "reviews" | "admins";

const SETTINGS_TABS: { key: SettingsTabKey; label: string }[] = [
  { key: "features", label: "ویژگی‌های ما" },
  { key: "faqs", label: "سوالات متداول" },
  { key: "reviews", label: "نظرات برگزیده" },
  { key: "admins", label: "ادمین‌ها" },
];

type AdminSettingsPanelProps = {
  features: SiteFeatureDTO[];
  featuresError?: string;
  faqs: SiteFaqDTO[];
  faqsError?: string;
  reviews: ReviewDTO[];
  reviewsError?: string;
  admins: AdminUserDTO[];
  adminsError?: string;
  currentUserId: string;
};

function ErrorNotice({ message }: { message: string }) {
  return (
    <Card>
      <CardContent>
        <Text variant="sub-text">{message}</Text>
      </CardContent>
    </Card>
  );
}

function AdminSettingsPanel({
  features,
  featuresError,
  faqs,
  faqsError,
  reviews,
  reviewsError,
  admins,
  adminsError,
  currentUserId,
}: AdminSettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<SettingsTabKey>("features");

  return (
    <Flex direction="col" gap="lg" alignItems="stretch">
      <Flex alignItems="center" gap="sm" wrap="wrap">
        {SETTINGS_TABS.map((tab) => (
          <Button
            key={tab.key}
            type="button"
            variant={activeTab === tab.key ? "default" : "outline"}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </Flex>

      {activeTab === "features" ? (
        featuresError ? (
          <ErrorNotice message={featuresError} />
        ) : (
          <SettingsFeaturesTab features={features} currentUserId={currentUserId} />
        )
      ) : null}

      {activeTab === "faqs" ? (
        faqsError ? (
          <ErrorNotice message={faqsError} />
        ) : (
          <SettingsFaqsTab faqs={faqs} currentUserId={currentUserId} />
        )
      ) : null}

      {activeTab === "reviews" ? (
        reviewsError ? (
          <ErrorNotice message={reviewsError} />
        ) : (
          <SettingsFeaturedReviewsTab reviews={reviews} currentUserId={currentUserId} />
        )
      ) : null}

      {activeTab === "admins" ? (
        adminsError ? (
          <ErrorNotice message={adminsError} />
        ) : (
          <SettingsAdminsTab admins={admins} currentUserId={currentUserId} />
        )
      ) : null}
    </Flex>
  );
}

export default AdminSettingsPanel;
