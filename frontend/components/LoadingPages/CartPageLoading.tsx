/**
 * Componente de Loading para página de Carrinho
 */

export function CartPageLoading() {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 pb-8 sm:pb-12">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-neutral-700 mb-6 sm:mb-8">
        <div className="container mx-auto px-4 py-4 sm:py-6">
          <div className="skeleton h-8 sm:h-10 w-40 sm:w-48 mb-2"></div>
          <div className="skeleton h-3 sm:h-4 w-28 sm:w-32"></div>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Items do carrinho */}
          <div className="lg:col-span-2">
            <div className="border border-gray-200 dark:border-neutral-700 rounded-lg overflow-hidden bg-white dark:bg-neutral-800 shadow-sm">
              {/* Itens skeleton */}
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col sm:flex-row gap-3 sm:gap-4 p-4 sm:p-6 border-b border-gray-200 dark:border-neutral-700 last:border-b-0"
                >
                  {/* Imagem */}
                  <div className="skeleton w-full sm:w-20 h-40 sm:h-20 rounded shrink-0"></div>

                  {/* Conteúdo */}
                  <div className="flex-1 space-y-2 sm:space-y-3">
                    <div className="skeleton h-4 sm:h-5 w-full sm:w-48"></div>
                    <div className="skeleton h-3 sm:h-4 w-32"></div>
                    <div className="skeleton h-3 sm:h-4 w-40"></div>
                  </div>

                  {/* Preço */}
                  <div className="skeleton h-5 sm:h-6 w-20 sm:w-24"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Resumo */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg p-4 sm:p-6 sticky top-24">
              <div className="skeleton h-5 sm:h-6 w-28 sm:w-32 mb-4"></div>

              <div className="space-y-2 sm:space-y-3 mb-6">
                <div className="flex justify-between">
                  <div className="skeleton h-3 sm:h-4 w-20 sm:w-24"></div>
                  <div className="skeleton h-3 sm:h-4 w-16 sm:w-20"></div>
                </div>
                <div className="flex justify-between">
                  <div className="skeleton h-3 sm:h-4 w-16 sm:w-20"></div>
                  <div className="skeleton h-3 sm:h-4 w-20 sm:w-24"></div>
                </div>
                <div className="divider my-2"></div>
                <div className="flex justify-between">
                  <div className="skeleton h-4 sm:h-5 w-16 sm:w-20"></div>
                  <div className="skeleton h-4 sm:h-5 w-20 sm:w-24"></div>
                </div>
              </div>

              <div className="skeleton h-10 sm:h-12 w-full rounded mb-3"></div>
              <div className="skeleton h-9 sm:h-10 w-full rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
