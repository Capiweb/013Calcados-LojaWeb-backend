/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useState } from "react";

export function useFretePedido() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // PUT /api/orders/:id/freight
  const atualizarFrete = useCallback(
    async (pedidoId: string, preco: number): Promise<any | null> => {
      // Deprecated: this function intentionally no-ops to avoid any DELETE/PUT calls to /api/orders/:id/freight
      console.warn(
        "atualizarFrete is deprecated and has been disabled. No request will be sent.",
        { pedidoId, preco },
      );
      return null;
    },
    [],
  );

  return {
    loading,
    error,
    atualizarFrete,
  };
}
