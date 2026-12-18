import Image from "next/image";
import Link from "next/link";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";

type BrandLogoProps = {
  href?: string;
  showSubtext?: boolean;
};

function BrandLogo({ href = "/", showSubtext = false }: BrandLogoProps) {
  return (
    <Link href={href} className="group gap-space-md inline-flex items-center outline-none">
      <div className="relative flex size-10 shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105">
        <Image
          src="/logo.svg"
          alt="لوگوی گت استارز"
          width={40}
          height={40}
          className="size-10 object-contain drop-shadow-[0_4px_14px_rgba(50,171,231,0.45)]"
          priority
        />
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
