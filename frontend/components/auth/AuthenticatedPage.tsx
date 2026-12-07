"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface AuthenticatedPageProps {
  children: React.ReactNode;
  redirectTo?: string;
}

/**
 * Componente wrapper para páginas que requerem autenticação
 * Redireciona para login se o usuário não estiver autenticado
 */
export function AuthenticatedPage({
  children,
  redirectTo = "/login",
}: AuthenticatedPageProps) {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, loading, router, redirectTo]);

  // Aguardando verificação de autenticação
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  // Se não autenticado, não renderizar nada (já redireciona no useEffect)
  if (!isAuthenticated) {
    return null;
  }

  // Renderizar conteúdo se autenticado
  return <>{children}</>;
}
