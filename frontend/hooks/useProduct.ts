import { useCallback, useEffect, useState } from "react";

interface Categoria {
  id: string;
  nome: string;
  slug: string;
}

interface Variacao {
  id: string;
  tipoTamanho: string;
  tamanho: string;
  estoque: number;
  sku: string;
  cores: string[];
  criadoEm: string;
}

export interface Produto {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  emPromocao: boolean;
  precoPromocional: number;
  slug: string;
  imagemUrl: string;
  categoria: Categoria;
  variacoes: Variacao[];
  criadoEm: string;
  atualizadoEm: string;
}

interface UseProductProps {
  id?: string;
  enabled?: boolean;
}

export function useProduct({ id, enabled = true }: UseProductProps = {}) {
  const [data, setData] = useState<Produto | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProduct = useCallback(async () => {
    if (!id) {
      setData(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/products/${id}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Produto não encontrado");
        }
        throw new Error(`Erro na requisição: ${response.status}`);
      }

      const result: Produto = await response.json();

      // Garantir que preco e precoPromocional sejam números
      const transformedResult: Produto = {
        ...result,
        preco: typeof result.preco === "number" ? result.preco : 0,
        precoPromocional:
          typeof result.precoPromocional === "number"
            ? result.precoPromocional
            : 0,
      };

      setData(transformedResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
      console.error("Erro ao buscar produto:", err);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (enabled && id) {
      fetchProduct();
    }
  }, [id, enabled, fetchProduct]);

  return {
    data,
    loading,
    error,
    refetch: fetchProduct,
  };
}
