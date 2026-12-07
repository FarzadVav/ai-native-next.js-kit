import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { getSession } from "@/features/user/functions/user.session.function";
import ProductCard from "./product-card";
import { getActiveProducts } from "../functions/shop.get-products.function";

async function ShopCatalog() {
  const [productsResult, sessionResult] = await Promise.all([getActiveProducts(), getSession()]);

  if (!productsResult.success) {
    return (
      <div className="bg-card rounded-2xl border p-6">
        <Flex direction="col" gap="sm">
          <Text variant="title">Unable to load products</Text>
          <Text variant="sub-text">{productsResult.message}</Text>
        </Flex>
      </div>
    );
  }

  const products = productsResult.data ?? [];
  const currentUser = sessionResult.success ? sessionResult.data : null;

  if (products.length === 0) {
    return (
      <div className="bg-card rounded-2xl border p-8 text-center">
        <Flex direction="col" alignItems="center" gap="sm">
          <Text variant="title">No products available</Text>
          <Text variant="sub-text">Check back later or add products from the admin dashboard.</Text>
        </Flex>
      </div>
    );
  }

  return (
    <div className="gap-space-md mobile:grid-cols-2 grid w-full grid-cols-1">
      {products.map((item) => (
        <ProductCard
          key={item.id}
          product={item}
          isAuthenticated={Boolean(currentUser)}
          userId={currentUser?.id}
        />
      ))}
    </div>
  );
}

export default ShopCatalog;
