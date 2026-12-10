import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import ProductCard from "./product-card";
import { getActiveProducts } from "../functions/shop.get-products.function";
import { getSession } from "@/features/user/functions/user.session.function";

async function ShopCatalog() {
  const [productsResult, sessionResult] = await Promise.all([getActiveProducts(), getSession()]);

  if (!productsResult.success) {
    return (
      <Flex direction="col" gap="sm">
        <Text variant="title">Unable to load products</Text>
        <Text>{productsResult.message}</Text>
      </Flex>
    );
  }

  const products = productsResult.data ?? [];
  const currentUser = sessionResult.success ? sessionResult.data : null;

  if (products.length === 0) {
    return (
      <Flex direction="col" alignItems="center">
        <Text variant="title">No products available</Text>
        <Text>Check back later or add products from the admin dashboard.</Text>
      </Flex>
    );
  }

  return (
    <Grid cols={{ base: 1, mobile: 2 }}>
      {products.map((item) => (
        <ProductCard
          key={item.id}
          product={item}
          userId={currentUser?.id}
          isAuthenticated={Boolean(currentUser)}
        />
      ))}
    </Grid>
  );
}

export default ShopCatalog;
