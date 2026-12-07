import { useCallback, useEffect, useState } from "react";

interface Product {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  emPromocao: boolean;
  precoPromocional: number;
  slug: string;
  imagemUrl: string;
  categoria: {
    id: string;
    nome: string;
    slug: string;
  };
  variacoes: Array<{
    id: string;
    tipoTamanho: string;
    tamanho: string;
    estoque: number;
    sku: string;
    cores: string[];
    criadoEm: string;
  }>;
  criadoEm: string;
  atualizadoEm: string;
}

interface ProductsResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  produtos: Product[];
}

interface UseProductsProps {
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

export function useProducts({
  q = "",
  categoria = "",
  page = 1,
  limit = 30,
  precoMin = "",
  precoMax = "",
  emPromocao = false,
  tamanho = "",
  emEstoque = false,
}: UseProductsProps = {}) {
  const [data, setData] = useState<ProductsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Construir os parâmetros da query
      const params = new URLSearchParams();

      if (q) params.append("q", q);
      if (categoria) params.append("categoria", categoria);
      if (precoMin) params.append("precoMin", precoMin);
      if (precoMax) params.append("precoMax", precoMax);
      if (emPromocao) params.append("emPromocao", "true");
      if (tamanho) params.append("tamanho", tamanho);
      if (emEstoque) params.append("emEstoque", "true");

      params.append("page", page.toString());
      params.append("limit", limit.toString());

      const response = await fetch(`/api/products?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`Erro na requisição: ${response.status}`);
      }

      const result: ProductsResponse = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
      console.error("Erro ao buscar produtos:", err);
    } finally {
      setLoading(false);
    }
  }, [
    q,
    categoria,
    page,
    limit,
    precoMin,
    precoMax,
    emPromocao,
    tamanho,
    emEstoque,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    data,
    loading,
    error,
    refetch: fetchProducts,
  };
}
