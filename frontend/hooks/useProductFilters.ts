import { useCallback, useEffect, useState } from "react";

export interface TamanhoFilter {
  id: string;
  tamanho: string;
}

export interface FaixaPrecoFilter {
  label: string;
  min: number;
  max: number;
}

interface ProductFiltersResponse {
  tamanhos: TamanhoFilter[];
  faixasPreco: FaixaPrecoFilter[];
}

export function useProductFilters() {
  const [tamanhos, setTamanhos] = useState<TamanhoFilter[]>([]);
  const [faixasPreco, setFaixasPreco] = useState<FaixaPrecoFilter[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFilters = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/products/filters");

      if (!response.ok) {
        throw new Error(`Erro na requisição: ${response.status}`);
      }

      const result: ProductFiltersResponse = await response.json();
      setTamanhos(result.tamanhos);
      setFaixasPreco(result.faixasPreco);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      console.error("Erro ao buscar filtros de produtos:", err);

      // Se houver erro, pelo menos tentar retornar dados padrão
      setTamanhos([]);
      setFaixasPreco([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  return {
    tamanhos,
    faixasPreco,
    loading,
    error,
    refetch: fetchFilters,
  };
}
