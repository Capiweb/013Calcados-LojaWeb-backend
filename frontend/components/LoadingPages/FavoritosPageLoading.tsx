/**
 * Componente de Loading para página de Favoritos
 */

export function FavoritosPageLoading() {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-700">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
            <div className="skeleton w-6 sm:w-8 h-6 sm:h-8 rounded"></div>
            <div className="skeleton h-6 sm:h-8 w-40 sm:w-48"></div>
          </div>
          <div className="skeleton h-3 sm:h-4 w-48 sm:w-64"></div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        {/* Grid de produtos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3 sm:space-y-4">
              {/* Imagem */}
              <div className="skeleton aspect-square rounded-lg"></div>

              {/* Título */}
              <div className="skeleton h-4 sm:h-5 w-full"></div>
              <div className="skeleton h-3 sm:h-4 w-3/4"></div>

              {/* Preço */}
              <div className="flex gap-2 sm:gap-3">
                <div className="skeleton h-5 sm:h-6 w-20 sm:w-24"></div>
                <div className="skeleton h-5 sm:h-6 w-16 sm:w-20"></div>
              </div>

              {/* Rating */}
              <div className="skeleton h-3 sm:h-4 w-32 sm:w-40"></div>

              {/* Botões */}
              <div className="flex gap-2 sm:gap-3">
                <div className="skeleton h-9 sm:h-10 flex-1"></div>
                <div className="skeleton h-9 sm:h-10 w-9 sm:w-10"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
