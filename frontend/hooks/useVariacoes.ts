import { useCallback, useEffect, useState } from "react";

export interface Variacao {
  id: string;
  tipoTamanho: string;
  tamanho: string;
  estoque: number;
  sku: string;
  cores: string[];
  criadoEm: string;
}

export interface UseVariacoesResponse {
  variacoes: Variacao[];
  tamanhos: string[];
  cores: string[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Hook para buscar todas as variações de produtos e extrair dados únicos
 * Busca em: /api/products/variacoes/todas
 */
export function useVariacoes(): UseVariacoesResponse {
  const [variacoes, setVariacoes] = useState<Variacao[]>([]);
  const [tamanhos, setTamanhos] = useState<string[]>([]);
  const [cores, setCores] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;

  const fetchVariacoes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/products/variacoes/todas");

      if (!response.ok) {
        throw new Error(`Erro na requisição: ${response.status}`);
      }

      const rawData = await response.json();

      // Tratar diferentes formatos de resposta
      let data: Variacao[];

      if (Array.isArray(rawData)) {
        data = rawData;
      } else if (rawData && Array.isArray(rawData.variacoes)) {
        data = rawData.variacoes;
      } else if (rawData && Array.isArray(rawData.data)) {
        data = rawData.data;
      } else {
        throw new Error("Resposta inválida: esperado array de variações");
      }

      setVariacoes(data);

      // Extrair tamanhos únicos
      const uniqueTamanhos = Array.from(
        new Set(data.map((v) => v.tamanho)),
      ).sort((a, b) => {
        // Ordenar numericamente se forem números
        const aNum = parseInt(a);
        const bNum = parseInt(b);
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return aNum - bNum;
        }
        return a.localeCompare(b);
      });

      // Extrair cores únicas
      const uniqueCores = Array.from(
        new Set(data.flatMap((v) => v.cores || [])),
      ).sort();

      setTamanhos(uniqueTamanhos);
      setCores(uniqueCores);

      setRetryCount(0); // Reset retry count on success
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      console.error("❌ Erro ao buscar variações:", errorMessage);
      console.error("Stack trace:", err);

      // Retry automático
      if (retryCount < maxRetries) {
        setTimeout(() => {
          setRetryCount((prev) => prev + 1);
        }, 2000);
      } else {
        setError(errorMessage);
        // Se falhar todas as tentativas, usar dados padrão
        const tamanhosPadrao = [
          "35",
          "36",
          "37",
          "38",
          "39",
          "40",
          "41",
          "42",
          "43",
          "44",
          "45",
        ];
        setTamanhos(tamanhosPadrao);
        setCores([]);
      }
    } finally {
      setLoading(false);
    }
  }, [retryCount]);

  useEffect(() => {
    fetchVariacoes();
  }, [fetchVariacoes]);

  return {
    variacoes,
    tamanhos,
    cores,
    loading,
    error,
    refetch: () => {
      setRetryCount(0);
      fetchVariacoes();
    },
  };
}
