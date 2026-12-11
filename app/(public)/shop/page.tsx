import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import ShopCatalog from "@/features/shop/widgets/shop-catalog";

function ShopPage() {
  return (
    <PageWrapper withHeaderHeight>
      <Container withPadding withSpacing="y" width="tablet">
        <Flex direction="col" gap="sm">
          <Text variant="heading" render="h1">
            Shop
          </Text>
          <Text>Choose a product to pay directly and create your order instantly.</Text>
        </Flex>

        <Suspense>
          <ShopCatalog />
        </Suspense>
      </Container>
    </PageWrapper>
  );
}

export default ShopPage;
