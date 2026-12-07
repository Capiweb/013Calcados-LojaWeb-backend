"use client";

import { useCallback, useEffect, useState } from "react";

export interface Cupom {
  id: string;
  codigo: string;
  desconto: number; // 0.10 = 10%
  tipo: "PRIMEIRA_COMPRA" | "AVALIACAO_PRODUTO";
  usado: boolean;
  criadoEm: string;
  expiraEm?: string | null;
}

interface ValidacaoCupom {
  valido: boolean;
  cupom?: Cupom;
  desconto?: number;
  error?: string;
}

const getToken = () =>
  typeof window !== "undefined"
    ? localStorage.getItem("authToken") || localStorage.getItem("token")
    : null;

export const useCupons = () => {
  const [cupons, setCupons] = useState<Cupom[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCupons = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/cupons/meus", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Erro ao buscar cupons");
      }

      const data = await response.json();
      setCupons(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao buscar cupons");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCupons();
  }, [fetchCupons]);

  const validarCupom = useCallback(
    async (codigo: string): Promise<ValidacaoCupom> => {
      const token = getToken();
      if (!token) return { valido: false, error: "Não autenticado" };

      try {
        const response = await fetch("/api/cupons/validar", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ codigo }),
        });

        const data = await response.json();

        if (!response.ok) {
          return { valido: false, error: data.error || "Cupom inválido" };
        }

        return { valido: true, cupom: data.cupom, desconto: data.desconto };
      } catch {
        return { valido: false, error: "Erro ao validar cupom" };
      }
    },
    [],
  );

  const cuponsDisponiveis = cupons.filter((c) => !c.usado);
  const cuponsUsados = cupons.filter((c) => c.usado);

  return {
    cupons,
    cuponsDisponiveis,
    cuponsUsados,
    loading,
    error,
    fetchCupons,
    validarCupom,
  };
};
