"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isTokenExpired } from "../lib/jwt-utils";

export interface User {
  id: string;
  nome: string;
  email: string;
  papel?: string;
  addresses?: Array<{
    id: string;
    rua: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
    criadoEm: string;
  }>;
  favorites?: string[];
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const initializedRef = useRef(false);

  // 1. Declaramos o logout primeiro usando useCallback para estabilidade
  const logout = useCallback(() => {
    if (typeof window === "undefined") return;

    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userAddresses");
    localStorage.removeItem("favorite_products");

    setUser(null);
    window.dispatchEvent(new Event("storage"));
  }, []);

  // 2. Função de checagem síncrona (apenas lê dados, não altera estado diretamente)
  const checkAuthSync = useCallback(() => {
    if (typeof window === "undefined") {
      return null;
    }

    const authToken = localStorage.getItem("authToken");

    // Validação primária pelo Token
    if (!authToken || isTokenExpired(authToken)) {
      return null;
    }

    const userId = localStorage.getItem("userId");
    const userName = localStorage.getItem("userName");
    const userEmail = localStorage.getItem("userEmail");
    const userRole = localStorage.getItem("userRole");
    const userAddresses = localStorage.getItem("userAddresses");
    const favorites = localStorage.getItem("favorite_products");

    const isValid = (val: string | null) =>
      val !== null && val !== "undefined" && val !== "";

    const userData: User = {
      id: isValid(userId) ? userId! : "unknown",
      nome: isValid(userName) ? userName! : "Usuário",
      email: isValid(userEmail) ? userEmail! : "",
      papel: userRole || "USUARIO",
      addresses: userAddresses ? JSON.parse(userAddresses) : [],
      favorites: favorites ? JSON.parse(favorites) : [],
    };

    return userData;
  }, []);

  // 3. Efeito para inicialização e sincronização
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    // Limpeza inicial: remover chaves sensíveis/obsoletas do localStorage
    // NOTE: do NOT remove `userId` here — that causes logged-in sessions to lose
    // their user id and breaks navigation (users are redirected to /login).
    if (typeof window !== "undefined") {
      try {
        // Remove legacy keys only (capitalized variants), but keep persistent userId
        localStorage.removeItem("UserRole");
        // keep `userRole` in case it's being used; do not remove `userId`
        // localStorage.removeItem("userRole");
        // localStorage.removeItem("UserId");
        localStorage.removeItem("frete_calculo");
        localStorage.removeItem("checkout_frete");
        localStorage.removeItem("checkout_frete_selecionado");
      } catch (e) {
        console.warn("Falha ao limpar localStorage no init:", e);
      }
    }

    const initAuth = () => {
      const authToken =
        typeof window !== "undefined"
          ? localStorage.getItem("authToken")
          : null;

      // Se houver um token expirado, limpamos via logout
      if (authToken && isTokenExpired(authToken)) {
        logout();
        setLoading(false);
        return;
      }

      const userData = checkAuthSync();

      // Usamos queueMicrotask para evitar o erro de renderização em cascata
      queueMicrotask(() => {
        setUser(userData);
        setLoading(false);
      });
    };

    initAuth();

    const handleStorageChange = () => {
      const newUserData = checkAuthSync();
      queueMicrotask(() => {
        setUser(newUserData);
      });
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [checkAuthSync, logout]);

  // 4. Função de Login
  const login = useCallback(
    (token: string, userData?: Partial<User>) => {
      if (!token) {
        console.error("❌ Token não fornecido no login");
        return false;
      }

      localStorage.setItem("authToken", token);

      if (userData) {
        if (userData.id) localStorage.setItem("userId", String(userData.id));
        if (userData.nome) localStorage.setItem("userName", userData.nome);

        if (userData.email) localStorage.setItem("userEmail", userData.email);
        if (userData.papel) localStorage.setItem("userRole", userData.papel);

        if (userData.addresses && Array.isArray(userData.addresses)) {
          localStorage.setItem(
            "userAddresses",
            JSON.stringify(userData.addresses),
          );
        }

        if (userData.favorites && Array.isArray(userData.favorites)) {
          localStorage.setItem(
            "favorite_products",
            JSON.stringify(userData.favorites),
          );
        }
      }

      const completeUserData = checkAuthSync();
      setUser(completeUserData);
      window.dispatchEvent(new Event("storage"));
      return true;
    },
    [checkAuthSync],
  );

  return {
    user,
    loading,
    isAuthenticated:
      !!user &&
      !!(
        typeof window !== "undefined" &&
        localStorage.getItem("authToken") &&
        !isTokenExpired(localStorage.getItem("authToken") || "")
      ),
    login,
    logout,
  };
}
