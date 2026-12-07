import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import AdminProductEditor from "@/features/shop/widgets/admin-product-editor";

type AdminNewProductPageProps = {
  searchParams: Promise<{ editId?: string | string[] }>;
};

async function AdminNewProductContent({
  currentUserId,
  searchParams,
}: {
  currentUserId: string;
  searchParams: Promise<{ editId?: string | string[] }>;
}) {
  const params = await searchParams;
  const editId = typeof params.editId === "string" ? params.editId.trim() : undefined;

  return <AdminProductEditor currentUserId={currentUserId} editId={editId || undefined} />;
}

function AdminNewProductPage({ searchParams }: AdminNewProductPageProps) {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => (
        <PageWrapper className="h-auto min-h-dvh">
          <Container withPadding withSpacing="y" width="mobile">
            <AdminNewProductContent currentUserId={session.id} searchParams={searchParams} />
          </Container>
        </PageWrapper>
      )}
    </AuthGuard>
  );
}

export default AdminNewProductPage;
