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
    <Link
      href={href}
      className="group mobile:gap-space-md inline-flex shrink-0 items-center gap-2 outline-none"
    >
      <div className="mobile:size-10 relative flex size-8 shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105">
        <Image
          src="/logo.svg"
          alt="لوگوی گت استارز"
          width={40}
          height={40}
          className="mobile:size-10 size-8 object-contain drop-shadow-[0_4px_14px_rgba(50,171,231,0.45)]"
          priority
        />
      </div>
      <Flex direction="col" gap="none">
        <span className="mobile:text-xl text-base font-semibold whitespace-nowrap">گت استارز</span>
        {showSubtext ? (
          <Text variant="sub-text" inline>
            فروشگاه استارز تلگرام
          </Text>
        ) : null}
      </Flex>
    </Link>
  );
}

export default BrandLogo;
