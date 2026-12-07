"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useAuth } from "../../hooks";

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

export default function AuthGuard({
  children,
  requireAuth = true,
  redirectTo = "/login",
}: AuthGuardProps) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (loading) return;

    if (requireAuth && !isAuthenticated && !redirectedRef.current) {
      redirectedRef.current = true;
      // Salvar a URL atual para redirect após login
      if (typeof window !== "undefined") {
        localStorage.setItem("redirectAfterLogin", window.location.pathname);
      }
      // Usa setTimeout para evitar race condition
      const timer = setTimeout(() => {
        router.push(redirectTo);
      }, 0);
      return () => clearTimeout(timer);
    }

    // NÃO redireciona automaticamente para "/" quando já autenticado em páginas públicas
    // Deixa a página (login/register) gerenciar o redirect após autenticação
    if (!requireAuth && isAuthenticated && !redirectedRef.current) {
      redirectedRef.current = true;
      // Não faz redirect aqui - deixa loginForm/RegisterForm gerenciar o fluxo
    }

    if (
      (requireAuth && isAuthenticated) ||
      (!requireAuth && !isAuthenticated)
    ) {
      redirectedRef.current = false;
    }
  }, [loading, isAuthenticated, requireAuth, redirectTo, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (requireAuth && !isAuthenticated) {
    return null;
  }

  if (!requireAuth && isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
