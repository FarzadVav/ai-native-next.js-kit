import { BookOpenIcon, SparklesIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import { Badge } from "@/shared/ui/badge";

type ArticleCoverProps = {
  title: string;
  imageUrl: string;
  category: string;
  size?: "card" | "hero";
};

function ArticleCover({ title, imageUrl, category, size = "card" }: ArticleCoverProps) {
  const heightClass = size === "hero" ? "h-52 mobile:h-64 tablet:h-96" : "h-44";

  if (imageUrl.trim().length > 0) {
    return (
      <div className={`bg-card relative ${heightClass} w-full overflow-hidden`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover"
          loading={size === "hero" ? "eager" : "lazy"}
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#091018]/75 via-transparent to-[#091018]/30" />
        <div className="p-space-md absolute inset-x-0 top-0">
          <Badge variant="secondary">{category}</Badge>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`p-space-lg relative flex ${heightClass} w-full flex-col justify-between overflow-hidden bg-linear-to-br from-[#133256] via-[#1c5998] to-[#32abe7]/70`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:28px_28px] opacity-25"
      />
      <Flex alignItems="center" justifyBetween="space-between">
        <Badge variant="secondary">{category}</Badge>
        <SparklesIcon className="text-secondary/80 size-5" aria-hidden="true" />
      </Flex>
      <Flex alignItems="center" gap="sm">
        <BookOpenIcon className="size-4 text-white/90" aria-hidden="true" />
        <Text variant="sub-text" inline>
          مجله گت استارز
        </Text>
      </Flex>
    </div>
  );
}

export default ArticleCover;
