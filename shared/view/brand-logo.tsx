import Link from "next/link";
import { SparklesIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";

type BrandLogoProps = {
  href?: string;
  showSubtext?: boolean;
};

function BrandLogo({ href = "/", showSubtext = false }: BrandLogoProps) {
  return (
    <Link href={href} className="group gap-space-md inline-flex items-center outline-none">
      <div className="bg-primary/15 border-primary/40 text-secondary relative flex size-10 shrink-0 items-center justify-center rounded-2xl border shadow-[0_0_24px_-4px_rgba(50,171,231,0.5)] transition-transform duration-200 group-hover:scale-105">
        <SparklesIcon className="fill-secondary/80 size-5" aria-hidden="true" />
      </div>
      <Flex direction="col" gap="none">
        <Text variant="title">گت استارز</Text>
        {showSubtext ? (
          <Text variant="sub-text" inline>
            GetStars • فروشگاه استارز تلگرام
          </Text>
        ) : null}
      </Flex>
    </Link>
  );
}

export default BrandLogo;
