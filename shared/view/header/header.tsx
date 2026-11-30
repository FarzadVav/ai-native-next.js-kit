import LinkButton from "@/shared/ui/link-button";
import LoginButton from "@/features/user/presentation/widget/login-button";

function Header() {
  return (
    <div className="flex h-20 items-center gap-3 border-b px-6">
      <LinkButton href={"/"}>Home</LinkButton>
      <LoginButton className={"ms-auto"} />
      <LinkButton href={"/user"}>Profile</LinkButton>
      <LinkButton href={"/admin"}>Admin</LinkButton>
    </div>
  );
}

export default Header;
