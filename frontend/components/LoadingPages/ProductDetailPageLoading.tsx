/**
 * Componente de Loading para página de Detalhe do Produto
 */

export function ProductDetailPageLoading() {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      {/* Breadcrumb */}
      <div className="border-b border-gray-200 mb-6 sm:mb-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="skeleton h-3 sm:h-4 w-14 sm:w-16"></div>
            <div className="skeleton h-3 sm:h-4 w-1 sm:w-2"></div>
            <div className="skeleton h-3 sm:h-4 w-28 sm:w-32"></div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-10 xl:gap-12">
          {/* Imagem */}
          <div className="space-y-3 sm:space-y-4">
            <div className="skeleton aspect-square rounded-lg"></div>
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton aspect-square rounded"></div>
              ))}
            </div>
          </div>

          {/* Detalhes */}
          <div className="space-y-4 sm:space-y-5 lg:space-y-6">
            {/* Título e preço */}
            <div>
              <div className="skeleton h-6 sm:h-8 w-full mb-2 sm:mb-3"></div>
              <div className="skeleton h-3 sm:h-4 w-3/4 mb-3 sm:mb-4"></div>
              <div className="flex gap-3 sm:gap-4">
                <div className="skeleton h-6 sm:h-8 w-28 sm:w-32"></div>
                <div className="skeleton h-6 sm:h-8 w-20 sm:w-24"></div>
              </div>
            </div>

            {/* Rating */}
            <div>
              <div className="skeleton h-3 sm:h-4 w-40 sm:w-48 mb-2"></div>
              <div className="skeleton h-3 sm:h-4 w-28 sm:w-32"></div>
            </div>

            {/* Descrição */}
            <div className="space-y-2 sm:space-y-3">
              <div className="skeleton h-3 sm:h-4 w-full"></div>
              <div className="skeleton h-3 sm:h-4 w-full"></div>
              <div className="skeleton h-3 sm:h-4 w-3/4"></div>
            </div>

            {/* Variações */}
            <div className="space-y-4 sm:space-y-5">
              {/* Tamanhos */}
              <div>
                <div className="skeleton h-4 sm:h-5 w-16 sm:w-20 mb-2 sm:mb-3"></div>
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="skeleton h-9 sm:h-10 rounded"></div>
                  ))}
                </div>
              </div>

              {/* Cores */}
              <div>
                <div className="skeleton h-4 sm:h-5 w-16 sm:w-20 mb-2 sm:mb-3"></div>
                <div className="flex gap-2 sm:gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="skeleton w-7 sm:w-8 h-7 sm:h-8 rounded-full"
                    ></div>
                  ))}
                </div>
              </div>
            </div>

            {/* Estoque e botões */}
            <div>
              <div className="skeleton h-3 sm:h-4 w-28 sm:w-32 mb-3 sm:mb-4"></div>
              <div className="flex gap-2 sm:gap-3">
                <div className="skeleton h-10 sm:h-12 flex-1"></div>
                <div className="skeleton h-10 sm:h-12 w-10 sm:w-12"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
