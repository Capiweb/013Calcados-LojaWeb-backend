import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isTokenExpired } from "../lib/jwt-utils";

interface User {
  id: string;
  nome: string;
  email: string;
  papel?: string;
}

interface UseAuthCheckReturn {
  authenticated: boolean;
  user: User | null;
  loading: boolean;
  error: string | null;
}

/**
 * Hook para verificar se o usuário está autenticado
 * Chama GET /api/auth/check e redireciona se não estiver autenticado
 *
 * NOTA: redirectToLogin é FALSE por padrão - use AuthGuard para proteção de rotas
 * Esse hook é apenas para verificação de status
 */
export function useAuthCheck(redirectToLogin = false): UseAuthCheckReturn {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const redirectedRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      if (typeof window === "undefined") return null;
      try {
        const authToken = localStorage.getItem("authToken");
        if (!authToken || isTokenExpired(authToken)) {
          console.warn(
            !authToken
              ? "Sem token - redirecionando para login"
              : "Token expirado - limpando localStorage",
          );
          if (authToken) {
            localStorage.removeItem("authToken");
            localStorage.removeItem("userId");
            localStorage.removeItem("userName");
            localStorage.removeItem("userEmail");
            localStorage.removeItem("userRole");
          }

          if (!isMounted) return;

          setAuthenticated(false);
          setError(!authToken ? "Não autenticado" : "Sessão expirada");
          setLoading(false);

          if (redirectToLogin && !redirectedRef.current) {
            redirectedRef.current = true;
            router.push("/login");
          }
          return;
        }

        const response = await fetch("/api/auth/check", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
        });

        if (!isMounted) return;

        if (!response.ok) {
          if (response.status === 401) {
            console.warn("Token inválido - limpando localStorage");
            localStorage.removeItem("authToken");
            localStorage.removeItem("userId");
            setAuthenticated(false);
            setError("Token expirado");
            setLoading(false);

            if (redirectToLogin && !redirectedRef.current) {
              redirectedRef.current = true;
              router.push("/login");
            }
            return;
          }

          throw new Error("Erro ao verificar autenticacao");
        }

        const data = await response.json();

        if (!isMounted) return;

        if (data.authenticated) {
          setAuthenticated(true);
          setUser(data.user);
          setError(null);
          redirectedRef.current = false;
        } else {
          setAuthenticated(false);
          setError("Não autenticado");

          if (redirectToLogin && !redirectedRef.current) {
            redirectedRef.current = true;
            router.push("/login");
          }
        }
      } catch (err) {
        if (!isMounted) return;

        const errorMessage =
          err instanceof Error ? err.message : "Erro desconhecido";
        console.error("Erro ao verificar autenticacao:", errorMessage);
        setError(errorMessage);
        setAuthenticated(false);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, [redirectToLogin, router]);

  return {
    authenticated,
    user,
    loading,
    error,
  };
}
