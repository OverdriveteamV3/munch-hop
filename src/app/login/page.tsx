import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function LoginPage() {
  return (
    <AuthShell
      title="Log in"
      subtitle="Demo authentication — use role switcher after entering the app."
    >
      <AuthForm mode="login" />
    </AuthShell>
  );
}