import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import UserEditor from "@/features/admin/widgets/user-editor";

type AdminNewUserPageProps = {
  searchParams: Promise<{ editId?: string | string[] }>;
};

async function AdminNewUserContent({
  currentUserId,
  searchParams,
}: {
  currentUserId: string;
  searchParams: Promise<{ editId?: string | string[] }>;
}) {
  const params = await searchParams;
  const editId = typeof params.editId === "string" ? params.editId.trim() : undefined;

  return <UserEditor currentUserId={currentUserId} editId={editId || undefined} />;
}

function AdminNewUserPage({ searchParams }: AdminNewUserPageProps) {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => (
        <PageWrapper className="h-auto min-h-dvh">
          <Container withPadding withSpacing="y" width="mobile">
            <AdminNewUserContent currentUserId={session.id} searchParams={searchParams} />
          </Container>
        </PageWrapper>
      )}
    </AuthGuard>
  );
}

export default AdminNewUserPage;
