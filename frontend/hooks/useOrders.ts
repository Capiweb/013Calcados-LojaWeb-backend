/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useState } from "react";

export interface OrderItem {
  id: string;
  image: string;
  nome?: string;
  tamanho?: string;
  cor?: string;
  quantidade?: number;
  preco?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: "entregue" | "em-transporte" | "em-processamento";
  date: string;
  trackingCode: string;
  total: number;
  items: OrderItem[];
  action?: "comprar-novamente" | "rastrear-pedido" | "none";
  endereco?: {
    rua: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
}

// Mapeamento de status do backend
function mapStatusBackend(
  status: string,
): "entregue" | "em-transporte" | "em-processamento" {
  const statusMap: Record<
    string,
    "entregue" | "em-transporte" | "em-processamento"
  > = {
    PENDENTE: "em-processamento",
    ENVIADO: "em-transporte",
    ENTREGUE: "entregue",
  };
  return statusMap[status?.toUpperCase()] || "em-processamento";
}

// Formatar data para pt-BR
function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "Data inválida";
  }
}

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const normalizeOrder = useCallback((rawOrder: any): Order | null => {
    try {
      // Si ya viene en el formato correcto del /api/orders
      if (
        rawOrder.orderNumber &&
        rawOrder.status &&
        typeof rawOrder.status === "string"
      ) {
        return rawOrder as Order;
      }

      // Caso contrario, transforma del formato bruto
      const statusMapeado = mapStatusBackend(rawOrder.status);

      const itemsMapeados = (rawOrder.itens || rawOrder.items || []).map(
        (item: any) => {
          const mappedItem = {
            id: item.id,
            image:
              item.imagem ||
              item.product?.imagemUrl ||
              "https://via.placeholder.com/64?text=Produto",
            nome: item.nome || item.product?.nome || "Produto",
            tamanho: item.tamanho || item.size || "M",
            cor: item.cor || item.color || "Preto",
            quantidade: item.quantidade || item.quantity || 1,
            preco: item.preco || item.price || "0",
          };
          return mappedItem;
        },
      );

      const resultado: Order = {
        id: rawOrder.id,
        orderNumber:
          rawOrder.orderNumber ||
          `#PED-${rawOrder.id?.slice(0, 8).toUpperCase()}`,
        status: statusMapeado,
        date: formatDate(rawOrder.criadoEm || rawOrder.date),
        trackingCode:
          rawOrder.pagamento?.pagamentoId || rawOrder.trackingCode || "",
        total:
          typeof rawOrder.total === "string"
            ? parseFloat(rawOrder.total)
            : rawOrder.total,
        items: itemsMapeados,
        action:
          statusMapeado === "entregue"
            ? "comprar-novamente"
            : statusMapeado === "em-transporte"
              ? "rastrear-pedido"
              : "none",
        endereco: {
          rua: rawOrder.rua || rawOrder.endereco?.rua || "",
          numero: rawOrder.numero || rawOrder.endereco?.numero || "",
          complemento: rawOrder.complemento || rawOrder.endereco?.complemento,
          bairro: rawOrder.bairro || rawOrder.endereco?.bairro || "",
          cidade: rawOrder.cidade || rawOrder.endereco?.cidade || "",
          estado: rawOrder.estado || rawOrder.endereco?.estado || "",
          cep: rawOrder.cep || rawOrder.endereco?.cep || "",
        },
      };

      return resultado;
    } catch (err) {
      console.error("❌ Erro ao normalizar pedido:", err, rawOrder);
      return null;
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    let token =
      typeof window !== "undefined"
        ? localStorage.getItem("authToken") || localStorage.getItem("token")
        : null;

    if (!token) {
      console.warn(
        "⚠️ Token não encontrado em localStorage. Chaves disponíveis:",
        typeof window !== "undefined" ? Object.keys(localStorage) : "N/A",
      );
      setError("Token não encontrado. Faça login novamente.");
      setOrders([]);
      setLoading(false);
      return;
    }

    // Remover "Bearer " se estiver no token
    if (token.startsWith("Bearer ")) {
      token = token.substring(7);
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error("❌ [useOrders] Response body:", errorBody);

        if (response.status === 401) {
          console.error("❌ Token expirado ou inválido");
          setError("Sessão expirada. Faça login novamente.");
          localStorage.removeItem("authToken");
          localStorage.removeItem("token");
          setOrders([]);
          setLoading(false);
          return;
        }
        throw new Error(`Erro ${response.status} ao buscar pedidos`);
      }

      const data = await response.json();

      // Normalizar dados
      const ordersArray = Array.isArray(data) ? data : data ? [data] : [];

      const normalizedOrders = ordersArray
        .map((order, idx) => {
          const result = normalizeOrder(order);
          return result;
        })
        .filter((order): order is Order => order !== null);

      setOrders(normalizedOrders);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao buscar pedidos";
      console.error("❌ Erro ao buscar pedidos:", errorMessage);
      setError(errorMessage);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [normalizeOrder]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return {
    orders,
    loading,
    error,
    refetch: fetchOrders,
  };
};
