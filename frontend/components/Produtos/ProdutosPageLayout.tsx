// Layout alternativo mais sofisticado para a página de produtos
// Coloque este arquivo em: components/Produtos/ProdutosPageLayout.tsx

"use client";

import { ReactNode } from "react";

interface ProdutosPageLayoutProps {
  title?: string;
  subtitle?: string;
  filterPanel: ReactNode;
  productGrid: ReactNode;
  pagination: ReactNode;
  stats?: {
    total: number;
    start: number;
    end: number;
  };
  isLoading?: boolean;
  error?: string | null;
}

export default function ProdutosPageLayout({
  title = "Catálogo de Produtos",
  subtitle = "Explore nossa coleção de produtos de qualidade",
  filterPanel,
  productGrid,
  pagination,
  stats,
  isLoading = false,
  error = null,
}: ProdutosPageLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            {title}
          </h1>
          {subtitle && <p className="text-lg text-gray-600">{subtitle}</p>}
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <div className="text-red-600 font-semibold mt-0.5">⚠️</div>
            <div className="flex-1">
              <p className="text-red-800 font-medium">
                Erro ao carregar produtos
              </p>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Layout: Sidebar + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Filtros */}
          <aside className="lg:col-span-1">
            <div className="sticky top-4">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Filtros
                </h2>
                {filterPanel}
              </div>
            </div>
          </aside>

          {/* Main - Produtos */}
          <main className="lg:col-span-3">
            {/* Stats Bar */}
            {stats && !isLoading && (
              <div className="mb-6 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Mostrando <strong>{stats.start}</strong> -{" "}
                  <strong>{stats.end}</strong> de <strong>{stats.total}</strong>{" "}
                  produtos
                </p>

                {/* Optional: Sort dropdown */}
                <select className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="relevancia">Relevância</option>
                  <option value="preco-asc">Menor Preço</option>
                  <option value="preco-desc">Maior Preço</option>
                  <option value="novo">Mais Novo</option>
                </select>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="flex justify-center items-center min-h-96">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Carregando produtos...</p>
                </div>
              </div>
            )}

            {/* Products Grid */}
            {!isLoading && (
              <>
                {productGrid}

                {/* Pagination */}
                <div className="mt-12">{pagination}</div>
              </>
            )}
          </main>
        </div>
      </div>

      {/* Footer Info */}
      <div className="bg-white border-t border-gray-200 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600 mb-2">📦</div>
              <p className="font-semibold text-gray-900">Entrega Rápida</p>
              <p className="text-sm text-gray-600">
                Seus produtos chegam rapidinho
              </p>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600 mb-2">🔒</div>
              <p className="font-semibold text-gray-900">Compra Segura</p>
              <p className="text-sm text-gray-600">Seus dados protegidos</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600 mb-2">💬</div>
              <p className="font-semibold text-gray-900">Suporte 24/7</p>
              <p className="text-sm text-gray-600">Estamos aqui para ajudar</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
