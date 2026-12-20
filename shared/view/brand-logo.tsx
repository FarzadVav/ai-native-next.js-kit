import Link from "next/link";
import Image from "next/image";

type BrandLogoProps = {
  href?: string;
};

function BrandLogo({ href = "/" }: BrandLogoProps) {
  return (
    <Link
      href={href}
      className="mobile:gap-space-md mobile:size-10 flex shrink-0 items-center justify-center gap-2 transition-transform duration-200 outline-none hover:scale-105"
    >
      <Image
        priority
        width={40}
        height={40}
        src="/logo.svg"
        alt="لوگوی گت استارز"
        className="mobile:size-10 size-8 object-contain"
      />
    </Link>
  );
}

export default BrandLogo;
