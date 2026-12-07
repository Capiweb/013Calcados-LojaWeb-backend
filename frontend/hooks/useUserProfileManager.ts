/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useFavorites } from "./useFavorites";

export interface UserProfile {
  id: string;
  nome: string;
  email: string;
  papel?: string;
  criadoEm?: string;
  atualizadoEm?: string;
  enderecos?: Array<{
    id?: string;
    rua: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
    criadoEm?: string;
  }>;
  pedidos?: Array<{
    id: string;
    status: "PENDENTE" | "ENVIADO" | "ENTREGUE";
    criadoEm: string;
    atualizadoEm?: string;
  }>;
  carrinho?: {
    id: string;
    criadoEm?: string;
    atualizadoEm?: string;
  };
  favorites?: any[];
}

interface UseUserProfileManagerReturn {
  profile: UserProfile | null;
  loading: boolean;
  isLoggingOut: boolean;
  error: string | null;
  isAdmin: boolean;
  activeTab:
    | "info"
    | "order"
    | "addresses"
    | "orders"
    | "admin"
    | "favorite"
    | "settings"
    | "cupons";
  sidebarOpen: boolean;
  setActiveTab: (
    tab: "info" | "order" | "addresses" | "orders" | "favorite" | "settings" | "admin" | "cupons",
  ) => void;
  setSidebarOpen: (open: boolean) => void;
  handleLogout: () => Promise<void>;
  handleGoBack: () => void;
}

export function useUserProfileManager(): UseUserProfileManagerReturn {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "info" | "order" | "addresses" | "orders" | "admin" | "favorite" | "settings" | "cupons"
  >("order");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const initializedRef = useRef(false);
  // Read centralized favorites so we don't fetch /api/favorites here
  const { favorites: sharedFavoritesFromHook } = useFavorites();

  // ✅ Ler tab da query parameter ao montar
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "order" || tabParam === "orders") {
      setActiveTab("order");
    }
  }, [searchParams]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const fetchUserProfile = async () => {
      try {
        let userId = localStorage.getItem("userId");
        const authToken = localStorage.getItem("authToken");

          // debug info omitted

        const isEmail = userId?.includes("@");

        if (
          !userId ||
          userId.trim() === "" ||
          userId === "undefined" ||
          userId === "null" ||
          isEmail
        ) {
            // attempting to recover userId from token if needed
          if (authToken) {
            const { extractUserIdFromToken } = await import("@/lib/jwt-utils");
            const idFromToken = extractUserIdFromToken(authToken);
            if (idFromToken) {
                // recovered userId from token
              // Não persistir userId no localStorage localmente
              // localStorage.setItem("userId", idFromToken);
              userId = idFromToken;
            } else if (isEmail) {
              setError("ID de usuário inválido (email detectado)");
              setLoading(false);
              router.push("/login");
              return;
            }
          } else {
            setError("Sessão expirada ou inválida");
            setLoading(false);
            router.push("/login");
            return;
          }
        }

        if (!authToken || authToken.trim() === "") {
            // authToken invalid
          setError("Credenciais não encontradas - authToken vazio");
          setLoading(false);
          router.push("/login");
          return;
        }

        if (!userId) {
          setError("ID de usuário não disponível");
          setLoading(false);
          router.push("/login");
          return;
        }

        const userIdTrimmed = userId.trim();
        const response = await fetch(`/api/users/${userIdTrimmed}/profile`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error("❌ API Error Response:", {
            status: response.status,
            errorData,
            fullError: JSON.stringify(errorData, null, 2),
          });

          if (response.status === 401) {
              // token expired, clearing localStorage
            localStorage.removeItem("userId");
            localStorage.removeItem("authToken");
            localStorage.removeItem("userName");
            localStorage.removeItem("userEmail");
            setLoading(false);
            router.push("/login");
            return;
          }

          if (response.status === 404) {
            throw new Error(`Usuário não encontrado (ID: ${userIdTrimmed})`);
          }

          throw new Error(
            errorData.message ||
              errorData.error ||
              `Erro ${response.status}: ${response.statusText}`,
          );
        }

        const userProfileRaw = await response.json();
        // Normalizar para garantir que pedidos exista
        const userProfile: UserProfile = {
          ...userProfileRaw,
          pedidos: Array.isArray((userProfileRaw as any).pedidos)
            ? (userProfileRaw as any).pedidos
            : [],
        };

        // Use centralized favorites hook/state instead of fetching here to avoid
        // duplicate /api/favorites requests. The `useFavorites` hook will
        // populate and refresh the shared favorites state (reads token from
        // localStorage). We'll assign the current shared favorites to the
        // profile and keep it in sync via an effect below.
        try {
          // assign an initial value; the shared favorites may still be loading
          userProfile.favorites = sharedFavoritesFromHook || [];
        } catch (e) {
          userProfile.favorites = [];
        }

        setProfile(userProfile);
        setError(null);
        // After profile is set, also check backend flag for admin for extra safety
        try {
          const token = localStorage.getItem("authToken");
          if (token) {
              const resp = await fetch(`/api/auth/isAdmin`, {
              headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
            });
            if (resp.ok) {
              const j = await resp.json().catch(() => ({}));
              setIsAdmin(!!j?.isAdmin || userProfile.papel === "ADMIN");
            } else {
              setIsAdmin(userProfile.papel === "ADMIN");
            }
          } else {
            setIsAdmin(userProfile.papel === "ADMIN");
          }
        } catch (e) {
          setIsAdmin(userProfile.papel === "ADMIN");
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Erro desconhecido";
          console.error("💥 Erro ao carregar perfil:", errorMessage);
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  // Keep profile.favorites in sync when the centralized favorites state updates
  useEffect(() => {
    if (!profile) return;
    setProfile((prev) => (prev ? { ...prev, favorites: sharedFavoritesFromHook || [] } : prev));
  }, [sharedFavoritesFromHook]);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    localStorage.removeItem("userId");
    localStorage.removeItem("authToken");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userAddresses");
    localStorage.removeItem("userOrders");

    router.push("/");
    router.refresh();
  };

  const handleGoBack = () => {
    router.back();
  };

  return {
    profile,
    loading,
    isLoggingOut,
    error,
    isAdmin,
    activeTab,
    sidebarOpen,
    setActiveTab,
    setSidebarOpen,
    handleLogout,
    handleGoBack,
  };
}
