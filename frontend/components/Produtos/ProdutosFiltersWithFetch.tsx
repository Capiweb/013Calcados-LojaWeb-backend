"use client";

import { useState } from "react";
import ProdutosFilters, { FiltersData } from "./ProdutosFilters";

interface ProdutosFiltersWithFetchProps {
  onProductsFound?: (count: number) => void;
}

export default function ProdutosFiltersWithFetch({
  onProductsFound,
}: ProdutosFiltersWithFetchProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApplyFilters = async (filters: FiltersData) => {
    try {
      setLoading(true);
      setError(null);

      // Construir parâmetros
      const params = new URLSearchParams();

      if (filters.q) params.append("q", filters.q);
      if (filters.categoria) params.append("categoria", filters.categoria);
      if (filters.precoMin) params.append("precoMin", filters.precoMin);
      if (filters.precoMax) params.append("precoMax", filters.precoMax);
      if (filters.emPromocao) params.append("emPromocao", "true");
      if (filters.tamanho) params.append("tamanho", filters.tamanho);
      if (filters.emEstoque) params.append("emEstoque", "true");

      params.append("page", "1");
      params.append("limit", "30");

      // Fazer requisição
      const response = await fetch(`/api/products?${params.toString()}`);

      if (!response.ok) {
        throw new Error("Erro ao buscar produtos");
      }

      const data = await response.json();

      if (onProductsFound) {
        onProductsFound(data.total);
      }

      // Aqui você pode atualizar o estado com os produtos ou fazer outra ação
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro desconhecido";
      setError(message);
      console.error("Erro ao aplicar filtros:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setError(null);
    if (onProductsFound) {
      onProductsFound(0);
    }
  };

  return (
    <div>
      <ProdutosFilters
        onApplyFilters={handleApplyFilters}
        onClearFilters={handleClearFilters}
      />
      {loading && (
        <div className="mt-4 p-4 bg-blue-50 rounded border border-blue-200">
          <p className="text-sm text-blue-700">Buscando produtos...</p>
        </div>
      )}
      {error && (
        <div className="mt-4 p-4 bg-red-50 rounded border border-red-200">
          <p className="text-sm text-red-700">Erro: {error}</p>
        </div>
      )}
    </div>
  );
}
