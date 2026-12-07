"use client";

import { useCallback, useEffect, useState } from "react";

export interface PedidoStatus {
  id: string;
  numero: string;
  status:
    | "pendente"
    | "confirmado"
    | "pago"
    | "enviado"
    | "entregue"
    | "cancelado";
  total: number;
  dataCompra: string;
  dataPrevistEntrega: string;
  numeroRastreamento?: string;
  items?: Array<{
    id: string;
    nome: string;
    preco: number;
    quantidade: number;
    imagem: string;
  }>;
  usuario?: {
    id: string;
    nome?: string;
    telefone?: string;
    phone?: string;
    email?: string;
  };
}

export const usePedido = (pedidoId?: string) => {
  const [pedido, setPedido] = useState<PedidoStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const buscarPedido = useCallback(async (id: string) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/pedidos/${id}`);
      if (!response.ok) {
        throw new Error("Pedido não encontrado");
      }
      const data = await response.json();
      setPedido(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao buscar pedido");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (pedidoId) {
      buscarPedido(pedidoId);

      // Polling para atualizar status a cada 30 segundos
      const interval = setInterval(() => {
        buscarPedido(pedidoId);
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [pedidoId, buscarPedido]);

  return {
    pedido,
    loading,
    error,
    refetch: buscarPedido,
  };
};

/**
 * Hook para listar pedidos do usuário
 */
export const usePedidos = () => {
  const [pedidos, setPedidos] = useState<PedidoStatus[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const buscarPedidos = useCallback(async (userId?: string) => {
    if (!userId) return;

    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/usuarios/${userId}/pedidos`);
      if (!response.ok) {
        throw new Error("Erro ao buscar pedidos");
      }
      const data = await response.json();
      setPedidos(Array.isArray(data) ? data : data.pedidos || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao buscar pedidos");
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePedido = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/pedidos/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Erro ao deletar pedido");
      }
      setPedidos((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao deletar pedido");
    }
  }, []);

  return {
    pedidos,
    loading,
    error,
    refetch: buscarPedidos,
    deletePedido,
  };
};

/**
 * Mapear status para cor e ícone
 */
export const getStatusConfig = (
  status: PedidoStatus["status"],
): {
  label: string;
  color: string;
  bgColor: string;
  iconEmoji: string;
} => {
  const configs: Record<
    PedidoStatus["status"],
    { label: string; color: string; bgColor: string; iconEmoji: string }
  > = {
    pendente: {
      label: "Pendente",
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      iconEmoji: "⏳",
    },
    confirmado: {
      label: "Confirmado",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      iconEmoji: "✅",
    },
    pago: {
      label: "Pago",
      color: "text-green-600",
      bgColor: "bg-green-50",
      iconEmoji: "💳",
    },
    enviado: {
      label: "Enviado",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      iconEmoji: "📦",
    },
    entregue: {
      label: "Entregue",
      color: "text-green-600",
      bgColor: "bg-green-50",
      iconEmoji: "🎉",
    },
    cancelado: {
      label: "Cancelado",
      color: "text-red-600",
      bgColor: "bg-red-50",
      iconEmoji: "❌",
    },
  };

  return configs[status];
};
