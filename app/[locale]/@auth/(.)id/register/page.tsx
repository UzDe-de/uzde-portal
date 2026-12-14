import AuthModal from "@/components/auth/AuthModal";
import AuthPage from "../../../id/register/page";

export default function Page(props: Parameters<typeof AuthPage>[0]) {
  return <AuthModal><AuthPage {...props} /></AuthModal>;
}
