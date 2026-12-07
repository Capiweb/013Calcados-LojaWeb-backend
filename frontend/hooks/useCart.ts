/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";

// Interfaces mantidas conforme original
export interface ProdutoVariacao {
  produto: any;
  id: string;
  tipoTamanho: "NUMERICO" | "LETRA";
  tamanho: string;
  estoque: number;
  sku: string;
  preco: number;
  criadoEm: string;
}

export interface CarrinhoItem {
  id: string;
  quantidade: number;
  produtoVariacao: ProdutoVariacao;
  criadoEm: string;
}

export interface Carrinho {
  id: string;
  usuarioId: string;
  itens: CarrinhoItem[];
  criadoEm: string;
  atualizadoEm: string;
}

interface CartProduct {
  id: string;
  href: string;
  images: string[];
  title: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  badgeTop?: string;
  badgeBottom?: string[];
  discountLabel?: string;
}

async function getAuthToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem("authToken");
  } catch (error) {
    console.error("Erro ao obter token:", error);
    return null;
  }
}

async function fetchCart(): Promise<Carrinho | null> {
  try {
    const token = await getAuthToken();
    if (!token) return null;

    const response = await fetch("/api/orders/cart", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401 && typeof window !== "undefined") {
        localStorage.removeItem("authToken");
      }
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("[fetchCart] Erro:", error);
    return null;
  }
}

async function addCartItem(produtoVariacaoId: string, quantidade: number): Promise<boolean> {
  try {
    const token = await getAuthToken();
    if (!token) return false;

    const response = await fetch("/api/orders/cart/items", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ produtoVariacaoId, quantidade }),
    });

    return response.ok;
  } catch (error) {
    console.error("[addCartItem] Erro:", error);
    return false;
  }
}

async function removeCartItem(itemId: string): Promise<boolean> {
  try {
    const token = await getAuthToken();
    if (!token) return false;

    const response = await fetch(`/api/orders/cart/items/${itemId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return response.ok;
  } catch (error) {
    console.error("Erro ao remover item:", error);
    return false;
  }
}

export function useCart() {
  const [cart, setCart] = useState<Carrinho | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Inicia como true para evitar flash de vazio
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  const loadCart = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = await getAuthToken();
      setIsAuthenticated(!!token);
      if (token) {
        const cartData = await fetchCart();
        setCart(cartData);
      } else {
        setCart(null);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = useCallback(async (
    produto: CartProduct | undefined | null,
    quantidade: number = 1,
    produtoVariacaoId?: string,
  ): Promise<boolean> => {
    if (!isAuthenticated) {
      if (typeof window !== "undefined") {
        localStorage.setItem("redirectAfterLogin", window.location.pathname);
      }
      router.push("/login");
      return false;
    }

    if (!produtoVariacaoId) {
      setError("Selecione um tamanho");
      return false;
    }

    const success = await addCartItem(produtoVariacaoId, quantidade);
    if (success) {
      await loadCart();
      setError(null);
    } else {
      setError("Erro ao adicionar ao carrinho");
    }
    return success;
  }, [isAuthenticated, router, loadCart]);

  const removeFromCart = useCallback(async (itemId: string): Promise<boolean> => {
    const success = await removeCartItem(itemId);
    if (success) {
      await loadCart();
      setError(null);
    }
    return success;
  }, [loadCart]);

  // Otimização: Memoização dos cálculos para evitar processamento em cada render
  const cartItemsCount = useMemo(() => {
    if (!cart || !cart.itens) return 0;
    return cart.itens.reduce((count, item) => count + item.quantidade, 0);
  }, [cart]);

  const cartTotal = useMemo(() => {
    if (!cart || !cart.itens) return 0;
    return cart.itens.reduce((total, item) => {
      const preco = item.produtoVariacao?.preco || 0;
      return total + item.quantidade * preco;
    }, 0);
  }, [cart]);

  const clearCart = useCallback(async (): Promise<boolean> => {
    try {
      if (!cart) return false;
      // Otimização: Poderia haver um endpoint de clear no backend para evitar múltiplos requests
      await Promise.all(cart.itens.map(item => removeCartItem(item.id)));
      await loadCart();
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  }, [cart, loadCart]);

  return {
    cart,
    isLoading,
    error,
    isAuthenticated,
    addToCart,
    removeFromCart,
    clearCart,
    getCartItemsCount: () => cartItemsCount, // Mantido como função para compatibilidade, mas retorna valor memoizado
    getCartTotal: () => cartTotal,           // Mantido como função para compatibilidade
    reloadCart: loadCart,
  };
}