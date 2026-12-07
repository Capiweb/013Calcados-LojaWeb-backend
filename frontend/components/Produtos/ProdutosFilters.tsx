"use client";

import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useFilteredProducts } from "../../hooks/useFilteredProducts";
import { useVariacoes } from "../../hooks/useVariacoes";

const CATEGORIAS = [
  { label: "Corrida", slug: "corrida" },
  { label: "Futebol", slug: "futebol" },
  { label: "Academia", slug: "academia" },
  { label: "Casual", slug: "casual" },
  { label: "Skate", slug: "skate" },
  { label: "Trilha", slug: "trilha" },
];

const FAIXAS_PRECO = [
  { label: "R$ 0 - R$ 100", min: 0, max: 100 },
  { label: "R$ 100 - R$ 200", min: 100, max: 200 },
  { label: "R$ 200 - R$ 500", min: 200, max: 500 },
  { label: "R$ 500 - R$ 1000", min: 500, max: 1000 },
  { label: "R$ 1000+", min: 1000, max: 9999 },
];

export interface FiltersData {
  q: string;
  categoria: string;
  precoMin: string;
  precoMax: string;
  emPromocao: boolean;
  tamanho: string;
  emEstoque: boolean;
}

interface ProdutosFiltersProps {
  onApplyFilters?: (filters: FiltersData, data: unknown) => void;
  onError?: (error: string) => void;
  onLoadingChange?: (loading: boolean) => void;
  onFilterChange?: (filters: FiltersData) => void;
  onClearFilters?: () => void;
  initialFilters?: Partial<FiltersData>;
}

/**
 * Componente de Filtros Completo
 *
 * Features:
 * - Busca variações disponíveis via /api/products/variacoes/todas
 * - Extrai tamanhos únicos para mostrar ao usuário
 * - Faz requisição de produtos ao clicar "Aplicar Filtros" via /api/products
 * - Retorna filtros + dados de produtos ao componente pai
 * - Mostra loading/error states
 */
export default function ProdutosFilters({
  onApplyFilters,
  onError,
  onLoadingChange,
  onFilterChange,
  onClearFilters,
  initialFilters,
}: ProdutosFiltersProps) {
  const searchParams = useSearchParams();
  const { tamanhos, loading: varicoesLoading } = useVariacoes();
  const {
    loading: productsLoading,
    fetchProducts,
    error: productsError,
  } = useFilteredProducts();

  // Estados dos filtros
  const [searchQuery, setSearchQuery] = useState(
    initialFilters?.q || searchParams.get("q") || "",
  );
  const [categoria, setCategoria] = useState(
    initialFilters?.categoria || searchParams.get("categoria") || "",
  );
  const [precoMin, setPrecoMin] = useState(
    initialFilters?.precoMin || searchParams.get("precoMin") || "",
  );
  const [precoMax, setPrecoMax] = useState(
    initialFilters?.precoMax || searchParams.get("precoMax") || "",
  );
  const [emPromocao, setEmPromocao] = useState(
    initialFilters?.emPromocao || searchParams.get("emPromocao") === "true",
  );
  const [tamanho, setTamanho] = useState(
    initialFilters?.tamanho || searchParams.get("tamanho") || "",
  );
  const [emEstoque, setEmEstoque] = useState(
    initialFilters?.emEstoque || searchParams.get("emEstoque") === "true",
  );

  // Estados de UI
  const [expandedSections, setExpandedSections] = useState({
    categoria: true,
    preco: true,
    tamanho: true,
    filtros: true,
  });

  const isLoading = varicoesLoading || productsLoading;

  // Notificar estado de loading
  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  // Notificar erros
  useEffect(() => {
    if (productsError) {
      onError?.(productsError);
    }
  }, [productsError, onError]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters();
  };

  const applyFilters = async () => {
    const filters: FiltersData = {
      q: searchQuery,
      categoria,
      precoMin,
      precoMax,
      emPromocao,
      tamanho,
      emEstoque,
    };

    // Chamar callback de mudança de filtro
    onFilterChange?.(filters);

    try {
      // Fazer requisição de produtos com os filtros
      const result = await fetchProducts({
        q: filters.q || undefined,
        categoria: filters.categoria || undefined,
        precoMin: filters.precoMin || undefined,
        precoMax: filters.precoMax || undefined,
        emPromocao: filters.emPromocao || undefined,
        tamanho: filters.tamanho || undefined,
        emEstoque: filters.emEstoque || undefined,
        page: 1,
        limit: 30,
      });

      // Retornar filtros + dados ao componente pai
      if (onApplyFilters) {
        onApplyFilters(filters, result);
      }
    } catch (err) {
      console.error("Erro ao aplicar filtros:", err);
      onError?.("Erro ao aplicar filtros");
    }
  };

  const handleClearFilters = async () => {
    setSearchQuery("");
    setCategoria("");
    setPrecoMin("");
    setPrecoMax("");
    setEmPromocao(false);
    setTamanho("");
    setEmEstoque(false);

    // Chamar callback de limpeza
    onClearFilters?.();

    // Fazer requisição sem filtros
    const result = await fetchProducts({
      page: 1,
      limit: 30,
    });

    if (onApplyFilters) {
      onApplyFilters(
        {
          q: "",
          categoria: "",
          precoMin: "",
          precoMax: "",
          emPromocao: false,
          tamanho: "",
          emEstoque: false,
        },
        result,
      );
    }
  };

  const handlePriceRangeClick = (min: number, max: number) => {
    setPrecoMin(min.toString());
    setPrecoMax(max.toString());
  };

  return (
    <form className="space-y-4" aria-label="Filtros de produtos">
      {/* Busca */}
      <div className="space-y-2">
        <label htmlFor="search-products" className="sr-only">
          Buscar produtos
        </label>
        <div className="relative">
          <Search
            className="absolute left-3 top-2.5 text-gray-400 pointer-events-none"
            size={16}
            aria-hidden="true"
          />
          <input
            id="search-products"
            type="text"
            placeholder="Buscar por nome..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch(e as unknown as React.FormEvent);
              }
            }}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-neutral-700 text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
            aria-label="Campo de busca de produtos"
            disabled={isLoading}
          />
        </div>
        <Button
          type="submit"
          onClick={handleSearch}
          disabled={isLoading}
          className="w-full"
          variant="default"
        >
          {isLoading ? "Buscando..." : "Buscar"}
        </Button>
      </div>

      {/* Categoria */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <Button
          onClick={() => toggleSection("categoria")}
          aria-expanded={expandedSections.categoria ? "true" : "false"}
          aria-controls="categoria-filter"
          className="w-full text-left font-semibold text-white text-sm py-2 flex justify-between items-center hover:text-primary-500 transition focus:outline-none focus:ring-2 focus:ring-primary-500 px-2 -mx-2"
        >
          Categoria
        </Button>
        {expandedSections.categoria && (
          <div id="categoria-filter" className="mt-3 space-y-2">
            {CATEGORIAS.map((cat) => (
              <label
                key={cat.slug}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={categoria === cat.slug}
                  onChange={(e) =>
                    setCategoria(e.target.checked ? cat.slug : "")
                  }
                  disabled={isLoading}
                  className="w-4 h-4 text-primary-500 rounded border-gray-300 focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{cat.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Preço */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <Button
          onClick={() => toggleSection("preco")}
          aria-expanded={expandedSections.preco ? "true" : "false"}
          aria-controls="preco-filter"
          className="w-full text-left font-semibold text-white text-sm py-2 flex justify-between items-center hover:text-primary-500 transition focus:outline-none focus:ring-2 focus:ring-primary-500 px-2 -mx-2"
        >
          Preço
        </Button>
        {expandedSections.preco && (
          <div id="preco-filter" className="mt-3 space-y-2">
            {FAIXAS_PRECO.map((faixa) => (
              <Button
                key={`${faixa.min}-${faixa.max}`}
                type="button"
                onClick={() => handlePriceRangeClick(faixa.min, faixa.max)}
                disabled={isLoading}
                variant="ghost"
                className={`w-full justify-start text-left ${
                  precoMin === faixa.min.toString() &&
                  precoMax === faixa.max.toString()
                    ? "bg-primary-100 text-primary-700 font-medium"
                    : ""
                }`}
              >
                {faixa.label}
              </Button>
            ))}

            {/* Inputs customizados */}
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
              <label
                htmlFor="preco-min"
                className="block text-xs font-medium text-gray-700 dark:text-gray-300"
              >
                Preço mínimo
              </label>
              <input
                id="preco-min"
                type="number"
                placeholder="0"
                value={precoMin}
                onChange={(e) => setPrecoMin(e.target.value)}
                disabled={isLoading}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-neutral-700 text-white"
              />
              <label
                htmlFor="preco-max"
                className="block text-xs font-medium text-gray-700 dark:text-gray-300 mt-2"
              >
                Preço máximo
              </label>
              <input
                id="preco-max"
                type="number"
                placeholder="99999"
                value={precoMax}
                onChange={(e) => setPrecoMax(e.target.value)}
                disabled={isLoading}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-neutral-700 text-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* Tamanho */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <Button
          onClick={() => toggleSection("tamanho")}
          aria-expanded={expandedSections.tamanho ? "true" : "false"}
          aria-controls="tamanho-filter"
          className="w-full text-left font-semibold text-white text-sm py-2 flex justify-between items-center hover:text-primary-500 transition focus:outline-none focus:ring-2 focus:ring-primary-500 px-2 -mx-2"
        >
          Tamanho
        </Button>
        {expandedSections.tamanho && (
          <div id="tamanho-filter" className="mt-3">
            {varicoesLoading ? (
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"
                  />
                ))}
              </div>
            ) : (
              (() => {
                // Tamanhos adultos fixos (34-45)
                const ADULT_SIZES = [
                  "34",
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

                const availableSet = new Set(tamanhos.map((t) => String(t).trim()));

                return (
                  <div className="grid grid-cols-4 gap-2">
                    {ADULT_SIZES.map((sz) => {
                      const disabled = isLoading || !availableSet.has(sz);
                      return (
                        <Button
                          key={sz}
                          type="button"
                          onClick={() => setTamanho(tamanho === sz ? "" : sz)}
                          disabled={disabled}
                          variant={tamanho === sz ? "default" : "secondary"}
                          className={disabled ? "opacity-50 cursor-not-allowed" : ""}
                        >
                          {sz}
                        </Button>
                      );
                    })}
                  </div>
                );
              })()
            )}
          </div>
        )}
      </div>

      {/* Filtros Rápidos */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <Button
          onClick={() => toggleSection("filtros")}
          aria-expanded={expandedSections.filtros ? "true" : "false"}
          aria-controls="quick-filters"
          className="w-full text-left font-semibold text-white text-sm py-2 flex justify-between items-center hover:text-primary-500 transition focus:outline-none focus:ring-2 focus:ring-primary-500 px-2 -mx-2"
        >
          Filtros Rápidos
        </Button>
        {expandedSections.filtros && (
          <div id="quick-filters" className="mt-3 space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={emPromocao}
                onChange={(e) => setEmPromocao(e.target.checked)}
                disabled={isLoading}
                className="w-4 h-4 text-primary-500 rounded border-gray-300 focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Apenas promoções</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={emEstoque}
                onChange={(e) => setEmEstoque(e.target.checked)}
                disabled={isLoading}
                className="w-4 h-4 text-primary-500 rounded border-gray-300 focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Apenas em estoque</span>
            </label>
          </div>
        )}
      </div>

      {/* Botões de Ação */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
        {productsError && (
          <div className="bg-red-50 border border-red-200 rounded p-2">
            <p className="text-xs text-red-700">⚠️ {productsError}</p>
          </div>
        )}
        <Button
          type="button"
          onClick={applyFilters}
          disabled={isLoading}
          className="w-full"
          variant="default"
        >
          {isLoading && (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          )}
          {isLoading ? "Aplicando..." : "Aplicar Filtros"}
        </Button>
        <Button
          type="button"
          onClick={handleClearFilters}
          disabled={isLoading}
          className="w-full"
          variant="secondary"
        >
          Limpar Filtros
        </Button>
      </div>

      {/* Info de Status removed per request */}
    </form>
  );
}
