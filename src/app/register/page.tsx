import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function RegisterPage() {
  return (
    <AuthShell title="Create account" subtitle="No real accounts are created in Phase 01.">
      <AuthForm mode="register" />
    </AuthShell>
  );
}