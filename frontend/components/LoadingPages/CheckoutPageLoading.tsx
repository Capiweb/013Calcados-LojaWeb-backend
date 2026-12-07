/**
 * Componente de Loading para página de Checkout
 */

export function CheckoutPageLoading() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">
      {/* Header Breadcrumb */}
      <div className="sticky top-0 z-50 bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-700">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center gap-2 sm:gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2 sm:gap-4">
                <div className="skeleton w-24 sm:w-32 h-3 sm:h-4"></div>
                {i < 2 && (
                  <div className="skeleton w-4 sm:w-6 h-3 sm:h-4"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <main className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Esquerda - Formulários */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Card de etapa */}
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-gray-200 dark:border-neutral-700"
              >
                <div className="skeleton h-5 sm:h-6 w-40 sm:w-48 mb-4 sm:mb-6"></div>

                {/* Campos do formulário */}
                <div className="space-y-3 sm:space-y-4">
                  <div className="space-y-2">
                    <div className="skeleton h-3 sm:h-4 w-24 sm:w-32"></div>
                    <div className="skeleton h-9 sm:h-10 w-full"></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <div className="skeleton h-3 sm:h-4 w-20 sm:w-24"></div>
                      <div className="skeleton h-9 sm:h-10 w-full"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="skeleton h-3 sm:h-4 w-20 sm:w-24"></div>
                      <div className="skeleton h-9 sm:h-10 w-full"></div>
                    </div>
                  </div>
                </div>

                {/* Botões */}
                <div className="flex gap-2 sm:gap-3 mt-4 sm:mt-6">
                  <div className="skeleton h-9 sm:h-10 flex-1"></div>
                  <div className="skeleton h-9 sm:h-10 w-24 sm:w-32"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Direita - Resumo */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-gray-200 dark:border-neutral-700 sticky top-24">
              <div className="skeleton h-5 sm:h-6 w-32 sm:w-40 mb-4 sm:mb-6"></div>

              {/* Items */}
              {Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={i}
                  className="mb-3 sm:mb-4 pb-3 sm:pb-4 border-b border-gray-200 dark:border-neutral-700 last:border-b-0 last:mb-0 last:pb-0"
                >
                  <div className="skeleton h-3 sm:h-4 w-full mb-2"></div>
                  <div className="skeleton h-3 sm:h-4 w-3/4 mb-2"></div>
                  <div className="skeleton h-3 sm:h-4 w-20 sm:w-24"></div>
                </div>
              ))}

              <div className="divider my-3 sm:my-4"></div>

              {/* Valores */}
              <div className="space-y-2 sm:space-y-3 mb-6">
                <div className="flex justify-between">
                  <div className="skeleton h-3 sm:h-4 w-20 sm:w-24"></div>
                  <div className="skeleton h-3 sm:h-4 w-16 sm:w-20"></div>
                </div>
                <div className="flex justify-between">
                  <div className="skeleton h-3 sm:h-4 w-16 sm:w-20"></div>
                  <div className="skeleton h-3 sm:h-4 w-20 sm:w-24"></div>
                </div>
                <div className="flex justify-between">
                  <div className="skeleton h-4 sm:h-5 w-16 sm:w-20"></div>
                  <div className="skeleton h-4 sm:h-5 w-20 sm:w-24"></div>
                </div>
              </div>

              <div className="skeleton h-10 sm:h-12 w-full rounded"></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
