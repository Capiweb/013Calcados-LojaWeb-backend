/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useState } from "react";

export interface EnderecoAPI {
  id?: string;
  cep: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
}

export function useEnderecos() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // GET /api/enderecos
  const buscarEnderecos = useCallback(async (): Promise<EnderecoAPI[]> => {
    setLoading(true);
    setError("");

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token") || localStorage.getItem("authToken")
          : null;

      if (!token) {
        throw new Error("Token não encontrado. Faça login novamente.");
      }

      const response = await fetch("/api/enderecos", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Erro ao buscar endereços");
      }

      const data = await response.json();
      return data.enderecos || data || [];
    } catch (err: any) {
      const mensagem = err.message || "Erro ao buscar endereços";
      setError(mensagem);
      console.error("Erro em buscarEnderecos:", mensagem);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // POST /api/enderecos
  const salvarEndereco = useCallback(
    async (endereco: EnderecoAPI): Promise<EnderecoAPI | null> => {
      setLoading(true);
      setError("");

      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("token") || localStorage.getItem("authToken")
            : null;

        if (!token) {
          throw new Error("Token não encontrado. Faça login novamente.");
        }

        const response = await fetch("/api/enderecos", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            cep: endereco.cep.replace(/\D/g, ""),
            rua: endereco.rua,
            numero: endereco.numero,
            complemento: endereco.complemento || "",
            bairro: endereco.bairro,
            cidade: endereco.cidade,
            estado: endereco.estado.toUpperCase(),
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || "Erro ao salvar endereço");
        }

        const data = await response.json();
        return data.endereco || data;
      } catch (err: any) {
        const mensagem = err.message || "Erro ao salvar endereço";
        setError(mensagem);
        console.error("Erro em salvarEndereco:", mensagem);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    error,
    buscarEnderecos,
    salvarEndereco,
  };
}
