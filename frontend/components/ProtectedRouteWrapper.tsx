"use client";

import { useAuthCheck } from "@/hooks/useAuthCheck";
import { ReactNode } from "react";

interface ProtectedRouteWrapperProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Componente wrapper para proteger rotas
 * Verifica autenticação antes de renderizar o conteúdo
 *
 * Uso:
 * <ProtectedRouteWrapper>
 *   <MinhaPagePrivada />
 * </ProtectedRouteWrapper>
 */
export function ProtectedRouteWrapper({
  children,
  fallback,
}: ProtectedRouteWrapperProps) {
  const { authenticated, loading, error } = useAuthCheck(true);

  if (loading) {
    return (
      fallback || (
        <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Verificando autenticacao...</p>
          </div>
        </div>
      )
    );
  }

  if (error || !authenticated) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            Acesso Negado
          </h1>
          <p className="text-gray-600 mb-6">
            {error ||
              "Voce precisa estar autenticado para acessar esta pagina."}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
