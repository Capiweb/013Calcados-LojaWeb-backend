"use client";

import { useRouter } from "next/navigation";
import ProdutosFilters, { FiltersData } from "./ProdutosFilters";

interface ProdutosFiltersContainerProps {
  initialFilters?: Partial<FiltersData>;
}

export default function ProdutosFiltersContainer({
  initialFilters,
}: ProdutosFiltersContainerProps) {
  const router = useRouter();

  const handleApplyFilters = (filters: FiltersData) => {
    // Construir URL com os parâmetros de filtro
    const params = new URLSearchParams();

    if (filters.q) params.append("q", filters.q);
    if (filters.categoria) params.append("categoria", filters.categoria);
    if (filters.precoMin) params.append("precoMin", filters.precoMin);
    if (filters.precoMax) params.append("precoMax", filters.precoMax);
    if (filters.emPromocao) params.append("emPromocao", "true");
    if (filters.tamanho) params.append("tamanho", filters.tamanho);
    if (filters.emEstoque) params.append("emEstoque", "true");

    // Sempre começar na página 1
    params.append("page", "1");
    params.append("limit", "30");

    // Navegar para a página de produtos com os filtros
    router.push(`/produtos?${params.toString()}`);
  };

  const handleClearFilters = () => {
    router.push("/produtos");
  };

  return (
    <ProdutosFilters
      initialFilters={initialFilters}
      onApplyFilters={handleApplyFilters}
      onClearFilters={handleClearFilters}
    />
  );
}
