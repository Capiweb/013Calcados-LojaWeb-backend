/**
 * Componente de Loading para página de Produtos
 * Mostra skeletons de cards similar ao layout final
 */

export function ProductsPageLoading() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header com skeleton */}
      <div className="border-b border-gray-200 mb-6 sm:mb-8">
        <div className="container mx-auto px-4 py-4 sm:py-6">
          <div className="skeleton h-8 sm:h-10 w-40 sm:w-48 mb-2"></div>
          <div className="skeleton h-3 sm:h-4 w-full sm:w-96"></div>
        </div>
      </div>

      {/* Filtros e Grid */}
      <div className="container mx-auto px-4 pb-8 sm:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* Sidebar de filtros */}
          <div className="hidden lg:block space-y-4 lg:space-y-6">
            {/* Filtro skeleton */}
            <div className="space-y-2">
              <div className="skeleton h-5 lg:h-6 w-28 lg:w-32"></div>
              <div className="skeleton h-3 lg:h-4 w-full"></div>
              <div className="skeleton h-3 lg:h-4 w-full"></div>
              <div className="skeleton h-3 lg:h-4 w-4/5"></div>
            </div>

            {/* Outro filtro */}
            <div className="space-y-2">
              <div className="skeleton h-5 lg:h-6 w-28 lg:w-32"></div>
              <div className="skeleton h-3 lg:h-4 w-full"></div>
              <div className="skeleton h-3 lg:h-4 w-full"></div>
            </div>
          </div>

          {/* Grid de produtos */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* Skeleton cards */}
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="space-y-3 sm:space-y-4">
                  {/* Imagem */}
                  <div className="skeleton aspect-square rounded-lg"></div>

                  {/* Título */}
                  <div className="skeleton h-4 sm:h-5 w-full"></div>
                  <div className="skeleton h-3 sm:h-4 w-3/4"></div>

                  {/* Preço */}
                  <div className="flex gap-2">
                    <div className="skeleton h-5 sm:h-6 w-20 sm:w-24"></div>
                    <div className="skeleton h-5 sm:h-6 w-16 sm:w-20"></div>
                  </div>

                  {/* Rating */}
                  <div className="skeleton h-3 sm:h-4 w-32 sm:w-40"></div>

                  {/* Botão */}
                  <div className="skeleton h-9 sm:h-10 w-full"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
