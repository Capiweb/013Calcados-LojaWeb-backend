// app/(auth)/login/page.tsx
import AuthGuard from "../../../components/auth/AuthGuard";
import LoginForm from "../../../components/auth/login/loginForm";

interface PageProps {
  searchParams: Promise<{
    registered?: string;
    reset?: string;
  }>;
}

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const registered = params.registered === "true";
  const reset = params.reset === "true";

  return (
    <AuthGuard requireAuth={false}>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-neutral-950 dark:to-neutral-900 flex items-center justify-center p-4 fixed inset-0 z-[100]">
        <LoginForm registered={registered} reset={reset} />
      </div>
    </AuthGuard>
  );
}
