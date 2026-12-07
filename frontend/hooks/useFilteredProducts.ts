import { useState } from "react";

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

export interface ProdutosResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  produtos: Produto[];
}

export interface UseFilteredProductsProps {
  q?: string;
  categoria?: string;
  page?: number;
  limit?: number;
  precoMin?: string;
  precoMax?: string;
  emPromocao?: boolean;
  tamanho?: string;
  emEstoque?: boolean;
}

/**
 * Hook para buscar produtos filtrados
 * Faz requisição para /api/products com todos os parâmetros
 */
export function useFilteredProducts() {
  const [data, setData] = useState<ProdutosResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async (filters: UseFilteredProductsProps) => {
    try {
      setLoading(true);
      setError(null);

      // Construir os parâmetros da query
      const params = new URLSearchParams();

      if (filters.q) params.append("q", filters.q);
      if (filters.categoria) params.append("categoria", filters.categoria);
      if (filters.precoMin) params.append("precoMin", filters.precoMin);
      if (filters.precoMax) params.append("precoMax", filters.precoMax);
      if (filters.emPromocao) params.append("emPromocao", "true");
      if (filters.tamanho) params.append("tamanho", filters.tamanho);
      if (filters.emEstoque) params.append("emEstoque", "true");

      params.append("page", (filters.page || 1).toString());
      params.append("limit", (filters.limit || 30).toString());

      const url = `/api/products?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Backend retornou ${response.status}: ${errorText}`);
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

      const result: ProdutosResponse = await response.json();
      setData(result);

      return result;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      console.error("❌ Erro ao buscar produtos:", errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    data,
    loading,
    error,
    fetchProducts,
  };
}
