import LogoutButton from "@/features/user/presentation/widget/logout-button";

function AdminPage() {
  return (
    <div className="p-6">
      <h1 className="font-heading text-3xl">Hello Dear Admin</h1>
      <LogoutButton className={"mt-6"} />
    </div>
  );
}

export default AdminPage;
