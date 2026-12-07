"use client";

import { useState } from "react";
import ProdutosFilters, { FiltersData } from "./ProdutosFilters";

interface Produto {
  id: string;
  nome: string;
  preco: number;
  imagemUrl: string;
}

interface ProdutosResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  produtos: Produto[];
}

/**
 * Componente wrapper que usa ProdutosFilters e exibe os resultados
 *
 * Exemplo de uso completo do sistema de filtros
 */
export default function ProdutosFiltersExample() {
  const [filteredProducts, setFilteredProducts] =
    useState<ProdutosResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApplyFilters = (filters: FiltersData, data: unknown) => {
    const response = data as ProdutosResponse | null;
    setFilteredProducts(response);
  };

  const handleError = (errorMsg: string) => {
    console.error("❌ Erro:", errorMsg);
    setError(errorMsg);
  };

  const handleLoadingChange = (isLoading: boolean) => {
    setLoading(isLoading);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      {/* SIDEBAR - Filtros */}
      <aside className="md:col-span-1">
        <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-4">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Filtros</h2>
          <ProdutosFilters
            onApplyFilters={handleApplyFilters}
            onError={handleError}
            onLoadingChange={handleLoadingChange}
          />
        </div>
      </aside>

      {/* MAIN - Resultados */}
      <main className="md:col-span-3">
        {/* Status */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            ⚠️ {error}
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center min-h-96">
            <div className="text-center">
              <div className="inline-block">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-primary-600"></div>
              </div>
              <p className="text-gray-600 mt-4">Carregando produtos...</p>
            </div>
          </div>
        )}

        {/* Resultado vazio */}
        {!loading && !filteredProducts?.produtos.length && filteredProducts && (
          <div className="flex justify-center items-center min-h-96">
            <div className="text-center">
              <p className="text-gray-500 text-lg">Nenhum produto encontrado</p>
              <p className="text-gray-400 text-sm mt-2">
                Tente ajustar os filtros
              </p>
            </div>
          </div>
        )}

        {/* Grid de produtos */}
        {!loading &&
          filteredProducts?.produtos &&
          filteredProducts.produtos.length > 0 && (
            <>
              <div className="mb-6">
                <p className="text-sm text-gray-600">
                  {filteredProducts.total} produtos encontrados
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.produtos.map((produto) => (
                  <div
                    key={produto.id}
                    className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition"
                  >
                    <div className="aspect-square bg-gray-100 overflow-hidden">
                      <img
                        src={produto.imagemUrl}
                        alt={produto.nome}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {produto.nome}
                      </h3>
                      <p className="text-lg font-bold text-primary-600">
                        R${" "}
                        {typeof produto.preco === "number"
                          ? produto.preco.toFixed(2)
                          : "0.00"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Paginação */}
              {filteredProducts.totalPages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  <p className="text-sm text-gray-600">
                    Página {filteredProducts.page} de{" "}
                    {filteredProducts.totalPages}
                  </p>
                </div>
              )}
            </>
          )}
      </main>
    </div>
  );
}
