import {
  AtSignIcon,
  CheckCircle2Icon,
  ClockIcon,
  GiftIcon,
  GlobeIcon,
  HeadphonesIcon,
  LockIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  TrendingUpIcon,
  WalletIcon,
  ZapIcon,
} from "lucide-react";

import type { SiteFeatureIconKey } from "../settings.types";

type FeatureIconProps = {
  icon: SiteFeatureIconKey;
  className?: string;
};

function FeatureIcon({ icon, className = "text-primary size-6" }: FeatureIconProps) {
  switch (icon) {
    case "zap":
      return <ZapIcon className={className} aria-hidden="true" />;
    case "at-sign":
      return <AtSignIcon className={className} aria-hidden="true" />;
    case "trending-up":
      return <TrendingUpIcon className={className} aria-hidden="true" />;
    case "shield-check":
      return <ShieldCheckIcon className={className} aria-hidden="true" />;
    case "gift":
      return <GiftIcon className={className} aria-hidden="true" />;
    case "headphones":
      return <HeadphonesIcon className={className} aria-hidden="true" />;
    case "lock":
      return <LockIcon className={className} aria-hidden="true" />;
    case "clock":
      return <ClockIcon className={className} aria-hidden="true" />;
    case "sparkles":
      return <SparklesIcon className={className} aria-hidden="true" />;
    case "star":
      return <StarIcon className={className} aria-hidden="true" />;
    case "check-circle":
      return <CheckCircle2Icon className={className} aria-hidden="true" />;
    case "wallet":
      return <WalletIcon className={className} aria-hidden="true" />;
    case "globe":
      return <GlobeIcon className={className} aria-hidden="true" />;
    case "message-circle":
      return <MessageCircleIcon className={className} aria-hidden="true" />;
  }
}

export default FeatureIcon;
