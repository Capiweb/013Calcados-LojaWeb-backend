"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./useAuth";

// Module-level singleton state so multiple hook instances share the same data
let sharedFavorites: any[] = [];
let sharedLoading = false;
let sharedError: string | null = null;
let sharedInFlight = false;
let sharedLastFetchAt = 0;
const SHARED_MIN_INTERVAL_MS = 1500; // don't fetch more often than this
const subscribers: Set<(
  s: { favorites: any[]; loading: boolean; error: string | null },
) => void> = new Set();

function notifyShared() {
  const snapshot = { favorites: sharedFavorites.slice(), loading: sharedLoading, error: sharedError };
  subscribers.forEach((cb) => {
    try {
      cb(snapshot);
    } catch (e) {
      // ignore subscriber errors
    }
  });
}

async function refreshSharedFavoritesIfNeeded(token?: string) {
  // token optional; if not provided try to read from localStorage
  const authToken = token || (typeof window !== 'undefined' ? localStorage.getItem('authToken') : null);
  if (!authToken) {
    sharedFavorites = [];
    sharedLoading = false;
    sharedError = null;
    notifyShared();
    return;
  }

  const now = Date.now();
  if (sharedInFlight) return; // already fetching
  if (now - sharedLastFetchAt < SHARED_MIN_INTERVAL_MS) return; // throttle frequent calls

  sharedInFlight = true;
  sharedLoading = true;
  sharedError = null;
  notifyShared();

  try {
    const res = await fetch('/api/favorites', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${authToken}`,
        'Cache-Control': 'no-cache',
      },
    });

    if (res.ok) {
      const data = await res.json();
      const rawData = Array.isArray(data) ? data : data.favorites || [];
      sharedFavorites = Array.isArray(rawData) ? rawData : [];
      sharedError = null;
    } else if (res.status === 401) {
      sharedFavorites = [];
      sharedError = null;
    } else {
      const errData = await res.json().catch(() => ({}));
      sharedError = `Erro ${res.status}`;
      console.error('❌ Erro ao buscar favoritos (shared):', errData);
    }
  } catch (err) {
    sharedError = (err as Error).message || String(err);
    console.error('❌ Erro de rede ao buscar favoritos (shared):', err);
  } finally {
    sharedInFlight = false;
    sharedLoading = false;
    sharedLastFetchAt = Date.now();
    notifyShared();
  }
}

export interface FavoriteItem {
  id: string;
  produtoId: string;
  [key: string]: any;
}

export function useFavorites() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [favorites, setFavorites] = useState<any[]>(sharedFavorites);
  const [loading, setLoading] = useState<boolean>(sharedLoading);
  const [error, setError] = useState<string | null>(sharedError);

  useEffect(() => {
    // Subscribe to shared state updates
    const cb = (s: { favorites: any[]; loading: boolean; error: string | null }) => {
      setFavorites(s.favorites);
      setLoading(s.loading);
      setError(s.error);
    };
    subscribers.add(cb);
    // initialize from shared
    cb({ favorites: sharedFavorites.slice(), loading: sharedLoading, error: sharedError });

    return () => {
      subscribers.delete(cb);
    };
  }, []);

  // When authentication changes, trigger shared refresh
  useEffect(() => {
    if (isAuthenticated) {
      // kick off shared refresh (reads token from localStorage)
      refreshSharedFavoritesIfNeeded();
    } else {
      // clear shared and local
      sharedFavorites = [];
      sharedLoading = false;
      sharedError = null;
      notifyShared();
    }
  }, [isAuthenticated]);

  const addFavorite = useCallback(
    async (productId: string) => {
      const token = localStorage.getItem("authToken");
      const idStr = String(productId);

      if (!token || !isAuthenticated) {
        setError("Você precisa estar logado para favoritar produtos.");
        return;
      }

      // Atualização otimista na shared state
      sharedFavorites = sharedFavorites.some((fav) => fav.id === idStr || fav.produtoId === idStr)
        ? sharedFavorites
        : [...sharedFavorites, { id: idStr, produtoId: idStr }];
      notifyShared();

      try {
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ produtoId: idStr }),
        });

        if (res.status === 409) {
          return;
        }

        if (!res.ok) {
          throw new Error(`Erro ${res.status}`);
        }
      } catch (err) {
        console.error("❌ Erro ao salvar favorito no backend:", err);
        // Recarregar shared para sincronizar
        refreshSharedFavoritesIfNeeded();
      }
    },
      [isAuthenticated],
  );

  const removeFavorite = useCallback(
    async (productId: string) => {
      const token = localStorage.getItem("authToken");
      const idStr = String(productId);

      if (!token || !isAuthenticated) return;

      // Atualização otimista na shared state
      sharedFavorites = sharedFavorites.filter(
        (fav) => fav.id !== idStr && fav.produtoId !== idStr,
      );
      notifyShared();

      try {
        const res = await fetch(`/api/favorites/${idStr}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok && res.status !== 404) {
          throw new Error(`Erro ${res.status}`);
        }
      } catch (err) {
        console.error("❌ Erro ao remover favorito no backend:", err);
        // Re-sincronizar shared state
        refreshSharedFavoritesIfNeeded();
      }
    },
      [isAuthenticated],
  );

  const toggleFavorite = useCallback(
    async (productId: string) => {
      if (!isAuthenticated) {
        // Salvar a URL atual para redirect após login
        if (typeof window !== "undefined") {
          localStorage.setItem("redirectAfterLogin", window.location.pathname);
        }
        // Redireciona para o login
        router.push("/login");
        return;
      }
      const idStr = String(productId);
      const isFav = sharedFavorites.some(
        (fav) => fav.id === idStr || fav.produtoId === idStr,
      );
      if (isFav) {
        await removeFavorite(idStr);
      } else {
        await addFavorite(idStr);
      }
    },
      [isAuthenticated, removeFavorite, addFavorite, router],
  );

  const isFavorite = useCallback(
    (productId: string) => {
      if (!isAuthenticated) return false;
      const idStr = String(productId);
      return sharedFavorites.some(
        (fav) => fav.id === idStr || fav.produtoId === idStr,
      );
    },
      [isAuthenticated],
  );

  return useMemo(
    () => ({
      favorites: isAuthenticated ? favorites : [],
      loading,
      error,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      isFavorite,
  refreshFavorites: () => refreshSharedFavoritesIfNeeded(),
    }),
      [
        favorites,
        loading,
        error,
        toggleFavorite,
        isFavorite,
        isAuthenticated,
        addFavorite,
        removeFavorite,
      ],
  );
}
