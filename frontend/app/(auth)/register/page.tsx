import AuthGuard from "../../../components/auth/AuthGuard";
import RegisterForm from "../../../components/auth/register/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthGuard requireAuth={false}>
      <div className="min-h-screen bg-gradient-to-br from-white to-white dark:from-neutral-950 dark:to-neutral-950 flex items-center justify-center p-4">
        <RegisterForm />
      </div>
    </AuthGuard>
  );
}
