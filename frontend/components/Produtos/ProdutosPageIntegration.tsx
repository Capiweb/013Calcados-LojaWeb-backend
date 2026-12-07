"use client";

import { Button } from "@/components/ui/button";
import ProdutosFilters, {
  FiltersData,
} from "@/components/Produtos/ProdutosFilters";
import { Suspense, useState } from "react";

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

interface Produto {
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

interface ProdutosResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  produtos: Produto[];
}

/**
 * Página de Produtos com Sistema Completo de Filtros
 *
 * Este é um exemplo de integração completa do novo sistema de filtros.
 *
 * Features:
 * - Filtros dinâmicos carregados do backend
 * - Requisição de produtos ao clicar "Aplicar Filtros"
 * - Grid responsivo de produtos
 * - Loading/error states
 * - Informações de paginação
 */
function ProdutosContent() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [paginationInfo, setPaginationInfo] = useState({
    page: 1,
    limit: 30,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterError, setFilterError] = useState<string | null>(null);

  /**
   * Callback chamado quando o usuário clica em "Aplicar Filtros"
   *
   * Recebe os filtros e os dados de produtos já filtrados
   */
  const handleApplyFilters = (filters: FiltersData, data: unknown) => {
    const response = data as ProdutosResponse | null;

    if (response && response.produtos) {
      setProdutos(response.produtos);
      setPaginationInfo({
        page: response.page,
        limit: response.limit,
        total: response.total,
        totalPages: response.totalPages,
      });
      setError(null);
    } else {
      setProdutos([]);
      setError("Nenhum produto encontrado com esses filtros");
    }
  };

  /**
   * Callback para erros na filtragem
   */
  const handleFilterError = (errorMsg: string) => {
    console.error("❌ Erro na filtragem:", errorMsg);
    setFilterError(errorMsg);
    setProdutos([]);
  };

  /**
   * Callback para estado de loading dos filtros
   */
  const handleLoadingChange = (isLoading: boolean) => {
    setLoading(isLoading);
    if (!isLoading) {
      setFilterError(null);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Todos os Produtos
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
            {paginationInfo.total} produtos encontrados
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* SIDEBAR - Filtros */}
          <aside className="md:col-span-1">
            <div className="bg-white dark:bg-neutral-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 sticky top-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Filtros</h2>

              <ProdutosFilters
                onApplyFilters={handleApplyFilters}
                onError={handleFilterError}
                onLoadingChange={handleLoadingChange}
              />
            </div>
          </aside>

          {/* MAIN - Resultados */}
          <main className="md:col-span-3">
            {/* Erro de Filtro */}
            {filterError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                ⚠️ {filterError}
              </div>
            )}

            {/* Erro Geral */}
            {error && (
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-lg">
                ℹ️ {error}
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="flex justify-center items-center min-h-96">
                <div className="text-center">
                  <div className="inline-block">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 dark:border-gray-600 border-t-primary-600"></div>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 mt-4">Carregando produtos...</p>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!loading && produtos.length === 0 && !error && (
              <div className="flex justify-center items-center min-h-96">
                <div className="text-center">
                  <p className="text-gray-500 text-lg">
                    Selecione os filtros desejados e clique em Aplicar Filtros
                  </p>
                </div>
              </div>
            )}

            {/* Produtos Grid */}
            {!loading && produtos.length > 0 && (
              <>
                {/* Info Bar */}
                <div className="mb-6 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Mostrando {produtos.length} de {paginationInfo.total}{" "}
                    produtos
                  </p>
                  {paginationInfo.totalPages > 1 && (
                    <p className="text-sm text-gray-600">
                      Página {paginationInfo.page} de{" "}
                      {paginationInfo.totalPages}
                    </p>
                  )}
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {produtos.map((produto) => (
                    <div
                      key={produto.id}
                      className="bg-white dark:bg-neutral-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition"
                    >
                      {/* Image */}
                      <div className="aspect-square bg-gray-100 dark:bg-neutral-700 overflow-hidden relative group">
                        <img
                          src={produto.imagemUrl}
                          alt={produto.nome}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />

                        {/* Badge */}
                        {produto.emPromocao && (
                          <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded text-xs font-bold">
                            -
                            {Math.round(
                              ((produto.preco - produto.precoPromocional) /
                                produto.preco) *
                                100,
                            )}
                            %
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="p-4">
                        {/* Category */}
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                          {produto.categoria.nome}
                        </p>

                        {/* Name */}
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 min-h-[2.5rem]">
                          {produto.nome}
                        </h3>

                        {/* Price */}
                        <div className="flex items-baseline gap-2 mb-3">
                          {produto.emPromocao ? (
                            <>
                              <p className="text-sm text-gray-500 dark:text-gray-400 line-through">
                                R${" "}
                                {typeof produto.preco === "number"
                                  ? (produto.preco || 0).toFixed(2)
                                  : "0.00"}
                              </p>
                              <p className="text-lg font-bold text-red-600">
                                R${" "}
                                {typeof produto.precoPromocional === "number"
                                  ? produto.precoPromocional.toFixed(2)
                                  : "0.00"}
                              </p>
                            </>
                          ) : (
                            <p className="text-lg font-bold text-primary-600">
                              R${" "}
                              {typeof produto.preco === "number"
                                ? (produto.preco || 0).toFixed(2)
                                : "0.00"}
                            </p>
                          )}
                        </div>

                        {/* Tamanhos Disponíveis */}
                        <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                          {produto.variacoes.length} tamanhos disponíveis
                        </div>

                        {/* Button */}
                        <Button className="w-full" variant="default">
                          Ver Detalhes
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function ProdutosPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white dark:bg-neutral-950 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 dark:border-gray-600 border-t-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Carregando...</p>
          </div>
        </div>
      }
    >
      <ProdutosContent />
    </Suspense>
  );
}
