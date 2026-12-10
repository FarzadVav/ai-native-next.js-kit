"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { toast } from "@/shared/ui/toast";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { formatShopPrice } from "../shop.helpers";
import { deleteProduct } from "../functions/shop.admin-delete-product.function";
import type { ProductDTO } from "../shop.types";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type AdminProductsTableProps = {
  products: ProductDTO[];
  currentUserId: string;
};

function AdminProductsTable({ products, currentUserId }: AdminProductsTableProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [productToDelete, setProductToDelete] = useState<ProductDTO | null>(null);

  const handleConfirmDelete = async () => {
    if (!productToDelete) {
      return;
    }

    const log = createLogger("shop", currentUserId);
    setLoading(true);

    try {
      const result = await deleteProduct(productToDelete.id);

      if (!result.success) {
        log.warn("Client delete product failed", {
          productId: productToDelete.id,
          reason: result.message,
        });
        toast.add({
          title: "Delete failed",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client delete product succeeded", { productId: productToDelete.id });
      toast.add({
        title: "Product deleted",
        description: result.message,
        type: "success",
      });
      setProductToDelete(null);
      router.refresh();
    } catch (error) {
      log.error("Client delete product threw an unexpected error", error, {
        productId: productToDelete.id,
      });
      toast.add({
        title: "Something went wrong",
        description: "Could not delete the product. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex direction="col" gap="md" className="w-full">
      <Flex className="w-full" alignItems="center" justifyBetween="space-between" wrap="wrap">
        <Flex direction="col" gap="sm">
          <Text variant="title">Products</Text>
          <Text variant="sub-text">
            {products.length} {products.length === 1 ? "product" : "products"} configured
          </Text>
        </Flex>

        <LinkButton href="/admin/products/new">Add Product</LinkButton>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-end">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground py-8 text-center">
                  No products found.
                </TableCell>
              </TableRow>
            ) : (
              products.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    <Flex direction="col" gap="none">
                      <span>{item.title}</span>
                      {item.description ? (
                        <Text variant="sub-text">
                          {item.description.length > 50
                            ? `${item.description.slice(0, 50)}…`
                            : item.description}
                        </Text>
                      ) : null}
                    </Flex>
                  </TableCell>
                  <TableCell>{formatShopPrice(item.price, item.currency)}</TableCell>
                  <TableCell>
                    <span
                      className={
                        item.isActive
                          ? "inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400"
                          : "bg-muted text-muted-foreground border-border inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium"
                      }
                    >
                      {item.isActive ? "Active" : "Inactive"}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {DATE_FORMATTER.format(new Date(item.createdAt))}
                  </TableCell>
                  <TableCell className="text-end">
                    <Flex justifyBetween="end" alignItems="center" gap="sm">
                      <LinkButton
                        href={`/admin/products/new?editId=${encodeURIComponent(item.id)}`}
                        variant="outline"
                        size="sm"
                      >
                        Edit
                      </LinkButton>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={loading}
                        onClick={() => setProductToDelete(item)}
                      >
                        Delete
                      </Button>
                    </Flex>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <ConfirmDialog
        open={productToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setProductToDelete(null);
          }
        }}
        title="Delete product?"
        description={
          productToDelete
            ? `Are you sure you want to delete "${productToDelete.title}"? Existing orders will retain their product title and price snapshot.`
            : ""
        }
        confirmLabel="Delete"
        pendingLabel="Deleting..."
        confirmVariant="destructive"
        loading={loading}
        onConfirm={handleConfirmDelete}
      />
    </Flex>
  );
}

export default AdminProductsTable;
